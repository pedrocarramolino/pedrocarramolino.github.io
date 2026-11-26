// Compartir rutinas por enlace. La rutina viaja codificada en la parte «#» del enlace,
// que el navegador no envía a ningún servidor: quien lo abre la añade con un toque.
import type { CircuitConfig, Exercise, MovementType, MuscleGroup, Equipment, PlannedSet, Routine, RoutineBlock, SetType, TrackingType } from '../db/types';
import { emptyRoutine, newPlannedSet } from '../db/repo';
import { uid } from '../lib/id';
import { EQUIPMENT, MOVEMENTS, MUSCLES, SET_TYPES, TRACKING } from '../lib/labels';

type SetData = [type: SetType, repsMin: number | null, repsMax: number | null, weight: number | null, durationSec: number | null, distanceM: number | null, fromMin?: number | null, toMin?: number | null, incline?: number | null, speedKmh?: number | null];
interface CustomDef {
  n: string;
  m: MuscleGroup;
  q: Equipment;
  v: MovementType;
  t: TrackingType;
}
interface ExData {
  i: string;
  r: number | null;
  b?: RoutineBlock;
  s: SetData[];
  x?: CustomDef;
  ss?: string | null;
}
export interface SharedRoutine {
  v: 1;
  n: string;
  d: string;
  c?: CircuitConfig | null;
  e: ExData[];
}

const MAX_LEN = 12000;

function b64urlEncode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(s: string): string {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeRoutine(r: Routine, exMap: Map<string, Exercise>): string {
  const data: SharedRoutine = {
    v: 1,
    n: r.name.slice(0, 120),
    d: r.description.slice(0, 300),
    c: r.circuit ?? null,
    e: r.exercises.map((e) => {
      const ex = exMap.get(e.exerciseId);
      const out: ExData = { i: e.exerciseId.replace(/^ex-/, ''), r: e.restSec, s: e.sets.map((s): SetData => (s.fromMin != null || s.toMin != null || s.incline != null || s.speedKmh != null ? [s.type, s.repsMin, s.repsMax, s.weight, s.durationSec, s.distanceM, s.fromMin ?? null, s.toMin ?? null, s.incline ?? null, s.speedKmh ?? null] : [s.type, s.repsMin, s.repsMax, s.weight, s.durationSec, s.distanceM])) };
      if (e.block && e.block !== 'main') out.b = e.block;
      if (e.supersetId) out.ss = e.supersetId.slice(0, 8);
      if (ex?.custom) out.x = { n: ex.name.slice(0, 80), m: ex.primaryMuscle, q: ex.equipment, v: ex.movement, t: ex.tracking };
      return out;
    }),
  };
  return b64urlEncode(JSON.stringify(data));
}

export function shareUrl(code: string): string {
  const base = typeof location !== 'undefined' ? `${location.origin}${location.pathname}` : 'https://draxivo-neon.vercel.app/';
  return `${base}#/share?r=${code}`;
}

const num = (v: unknown, max = 100000) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : null);
const oneOf = <T extends string>(v: unknown, keys: Record<T, unknown>): T | null => (typeof v === 'string' && v in keys ? (v as T) : null);

/** Decodifica y valida un enlace compartido. Lanza un error legible si no es válido. */
export function decodeRoutine(code: string): SharedRoutine {
  if (!code || code.length > MAX_LEN) throw new Error('El enlace no es válido o es demasiado largo.');
  let raw: unknown;
  try {
    raw = JSON.parse(b64urlDecode(code));
  } catch {
    throw new Error('El enlace está incompleto o dañado.');
  }
  const d = raw as Partial<SharedRoutine>;
  if (!d || d.v !== 1 || typeof d.n !== 'string' || !Array.isArray(d.e) || d.e.length > 60) throw new Error('El enlace no contiene una rutina de DRAXIVO.');
  const e: ExData[] = d.e.map((x) => {
    if (!x || typeof x.i !== 'string' || !/^[a-z0-9-]{1,80}$/i.test(x.i) || !Array.isArray(x.s) || x.s.length > 30) throw new Error('La rutina compartida tiene datos no válidos.');
    const custom = x.x && typeof x.x.n === 'string' ? x.x : undefined;
    return {
      i: x.i,
      r: num(x.r, 3600),
      b: oneOf(x.b, { warmup: 1, main: 1, cooldown: 1 }) ?? undefined,
      ss: typeof x.ss === 'string' ? x.ss.slice(0, 8) : null,
      s: x.s.map((s) => [oneOf(s?.[0], SET_TYPES) ?? 'normal', num(s?.[1], 1000), num(s?.[2], 1000), num(s?.[3], 2000), num(s?.[4], 86400), num(s?.[5], 1000000), num(s?.[6], 600), num(s?.[7], 600), num(s?.[8], 40), num(s?.[9], 30)] as SetData),
      x: custom
        ? { n: custom.n.slice(0, 80).trim() || 'Ejercicio compartido', m: oneOf(custom.m, MUSCLES) ?? 'cuerpo_completo', q: oneOf(custom.q, EQUIPMENT) ?? 'otros', v: oneOf(custom.v, MOVEMENTS) ?? 'compuesto', t: oneOf(custom.t, TRACKING) ?? 'weight_reps' }
        : undefined,
    };
  });
  const c = d.c && typeof d.c === 'object' ? { rounds: num(d.c.rounds, 20) ?? 1, workSec: num(d.c.workSec, 600) ?? 40, restSec: num(d.c.restSec, 600) ?? 20, roundRestSec: num(d.c.roundRestSec, 900) ?? 0 } : null;
  return { v: 1, n: d.n.slice(0, 120).trim() || 'Rutina compartida', d: typeof d.d === 'string' ? d.d.slice(0, 300) : '', c, e };
}

/**
 * Convierte la rutina compartida en una rutina propia. Los ejercicios personalizados que no
 * existan se crean con `createCustom` (se reutiliza uno con el mismo nombre si ya lo tienes).
 */
export async function routineFromShared(s: SharedRoutine, exercises: Exercise[], createCustom: (def: CustomDef) => Promise<Exercise>): Promise<{ routine: Routine; missing: number }> {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const byName = new Map(exercises.filter((e) => e.custom).map((e) => [e.name.toLocaleLowerCase('es'), e]));
  const ssMap = new Map<string, string>();
  let missing = 0;
  const items = [];
  for (const x of s.e) {
    let ex = byId.get(`ex-${x.i}`) ?? (x.x ? byName.get(x.x.n.toLocaleLowerCase('es')) : undefined);
    if (!ex && x.x) {
      ex = await createCustom(x.x);
      byName.set(ex.name.toLocaleLowerCase('es'), ex);
    }
    if (!ex) {
      missing++;
      continue;
    }
    let ss = x.ss ?? null;
    if (ss) {
      if (!ssMap.has(ss)) ssMap.set(ss, uid());
      ss = ssMap.get(ss)!;
    }
    items.push({
      id: uid(),
      exerciseId: ex.id,
      restSec: x.r,
      notes: '',
      supersetId: ss,
      effort: 'none' as const,
      block: x.b ?? 'main',
      sets: x.s.map(([type, repsMin, repsMax, weight, durationSec, distanceM, fromMin, toMin, incline, speedKmh]): PlannedSet =>
        newPlannedSet({ type, repsMin, repsMax, weight, durationSec, distanceM, ...(fromMin != null || toMin != null || incline != null || speedKmh != null ? { fromMin, toMin, incline, speedKmh } : {}) }),
      ),
    });
  }
  return { routine: emptyRoutine({ name: s.n, description: s.d, exercises: items, circuit: s.c ?? null }), missing };
}

export type { CustomDef };
