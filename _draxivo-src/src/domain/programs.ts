// Planes de entrenamiento: activar (crea rutinas y las reparte en la planificación semanal),
// quitar (se archivan, nada se borra), retomar y progreso. También guarda las sesiones guiadas.
import type { CircuitConfig, Exercise, PlannedSet, Routine, RoutineExercise, Workout } from '../db/types';
import { deletePlanEntry, emptyRoutine, getMeta, listExercises, listPlan, listRoutines, listWorkouts, newPlannedSet, newWorkoutSet, saveFolder, savePlanEntry, saveRoutine, saveWorkout, setMeta, setRoutineArchived, workoutExerciseFrom } from '../db/repo';
import { PROGRAMS, type Program, type ProgramDay, type ProgramItem } from '../data/programs';
import { addDays, dateKey, diffDays, today, weekStart } from '../lib/dates';
import { uid } from '../lib/id';

export interface ActiveProgram {
  programId: string;
  folderId: string;
  routineIds: string[];
  planEntryIds: string[];
  /** Lunes de la primera semana. */
  startWeek: string;
  weekdays: number[];
  active: boolean;
  startedAt: number;
}

const META_KEY = 'program';

export const programById = (id: string) => PROGRAMS.find((p) => p.id === id);

/** Días recomendados (0 = lunes) para un número de sesiones semanales. */
export function defaultWeekdays(n: number, preferred: number[] = []): number[] {
  if (preferred.length >= n) return [...preferred].sort().slice(0, n);
  const table: Record<number, number[]> = { 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
  return table[Math.min(6, Math.max(1, n))];
}

function plannedSetsFor(item: ProgramItem, timed: boolean): PlannedSet[] {
  const [, sets, reps] = item;
  const seconds = /^(\d+)s$/.exec(reps);
  const range = /^(\d+)(?:-(\d+))?$/.exec(reps);
  return Array.from({ length: sets }, () => {
    if (seconds || timed) return newPlannedSet({ repsMin: null, repsMax: null, durationSec: seconds ? Number(seconds[1]) : 30 });
    const min = range ? Number(range[1]) : null;
    const max = range ? Number(range[2] ?? range[1]) : null;
    return newPlannedSet({ repsMin: min, repsMax: max });
  });
}

/** Rutina a partir de un día del plan (sin guardar). */
export function routineFromDay(p: Program, day: ProgramDay, exercises: Exercise[], folderId: string | null = null): Routine {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const items: RoutineExercise[] = day.items
    .filter(([id]) => byId.has(`ex-${id}`))
    .map((it) => {
      const ex = byId.get(`ex-${it[0]}`)!;
      const timed = ex.tracking === 'duration';
      return { id: uid(), exerciseId: ex.id, sets: plannedSetsFor(it, timed), restSec: it[3] || null, notes: '', supersetId: null, effort: 'none', block: it[4] ?? 'main' };
    });
  return emptyRoutine({
    name: day.name,
    description: `${p.name} · ${day.focus}`,
    category: p.place === 'casa' ? 'En casa' : 'Gimnasio',
    goal: p.kind === 'fuerza' ? 'Fuerza' : p.kind === 'circuito' ? 'Resistencia' : p.kind === 'hipertrofia' ? 'Hipertrofia' : '',
    folderId,
    exercises: items,
    circuit: p.circuit ?? null,
  });
}

export async function getActiveProgram(): Promise<ActiveProgram | null> {
  return (await getMeta<ActiveProgram>(META_KEY)) ?? null;
}

/** Fechas de las sesiones del plan: [fecha, índice del día del plan]. */
export function scheduleDates(p: Program, startWeek: string, weekdays: number[]): [string, number][] {
  const days = [...weekdays].sort();
  const out: [string, number][] = [];
  let n = 0;
  for (let w = 0; w < p.weeks; w++) for (const d of days) out.push([addDays(startWeek, w * 7 + d), n++ % p.days.length]);
  return out;
}

/** Activa un plan: crea su carpeta y rutinas y las reparte en la planificación desde hoy. */
export async function activateProgram(p: Program, weekdays: number[], start = today()): Promise<ActiveProgram> {
  const current = await getActiveProgram();
  if (current?.active) await deactivateProgram();
  const exercises = await listExercises(true);
  const folder = await saveFolder({ name: `Plan · ${p.name}` });
  const routines: Routine[] = [];
  for (const day of p.days) routines.push(await saveRoutine(routineFromDay(p, day, exercises, folder.id)));
  const startWeek = weekStart(start);
  const t = today();
  const planEntryIds: string[] = [];
  for (const [date, i] of scheduleDates(p, startWeek, weekdays)) {
    if (date < t) continue;
    const e = await savePlanEntry({ date, kind: 'routine', routineId: routines[i].id, note: `Plan: ${p.name}` });
    planEntryIds.push(e.id);
  }
  const ap: ActiveProgram = { programId: p.id, folderId: folder.id, routineIds: routines.map((r) => r.id), planEntryIds, startWeek, weekdays: [...weekdays].sort(), active: true, startedAt: Date.now() };
  await setMeta(META_KEY, ap);
  return ap;
}

/** Quita el plan: borra sólo las sesiones futuras de la planificación y archiva sus rutinas. */
export async function deactivateProgram() {
  const ap = await getActiveProgram();
  if (!ap) return;
  const t = today();
  const plan = await listPlan();
  const ids = new Set(ap.planEntryIds);
  for (const e of plan) if (ids.has(e.id) && e.date >= t) await deletePlanEntry(e.id);
  const routines = await listRoutines();
  for (const r of routines) if (ap.routineIds.includes(r.id) && !r.archived) await setRoutineArchived(r.id, true);
  await setMeta(META_KEY, { ...ap, active: false });
}

/** Retoma el último plan quitado: recupera sus rutinas y vuelve a planificar lo que queda. */
export async function resumeProgram(weekdays?: number[]) {
  const ap = await getActiveProgram();
  if (!ap || ap.active) return ap;
  const p = programById(ap.programId);
  if (!p) return ap;
  const routines = await listRoutines();
  const mine = ap.routineIds.map((id) => routines.find((r) => r.id === id)).filter((r): r is Routine => !!r);
  if (mine.length !== p.days.length) return activateProgram(p, weekdays ?? ap.weekdays);
  for (const r of mine) if (r.archived) await setRoutineArchived(r.id, false);
  const days = weekdays ?? ap.weekdays;
  const t = today();
  const done = (await programProgress(ap)).done;
  const planEntryIds = [...ap.planEntryIds];
  let i = done;
  let w = 0;
  while (i < p.weeks * days.length && w < p.weeks + 8) {
    for (const d of [...days].sort()) {
      const date = addDays(weekStart(t), w * 7 + d);
      if (date < t || i >= p.weeks * days.length) continue;
      const e = await savePlanEntry({ date, kind: 'routine', routineId: mine[i % p.days.length].id, note: `Plan: ${p.name}` });
      planEntryIds.push(e.id);
      i++;
    }
    w++;
  }
  const next = { ...ap, planEntryIds, weekdays: [...days].sort(), active: true };
  await setMeta(META_KEY, next);
  return next;
}

/** Progreso: sesiones hechas, total, semana actual y siguiente sesión planificada. */
export async function programProgress(ap: ActiveProgram, workouts?: Workout[]) {
  const p = programById(ap.programId);
  const total = p ? p.weeks * ap.weekdays.length : 0;
  const ws = workouts ?? (await listWorkouts());
  const done = ws.filter((w) => w.status === 'completed' && w.routineId && ap.routineIds.includes(w.routineId) && w.startedAt >= ap.startedAt - 86400000).length;
  const plan = await listPlan();
  const t = today();
  const next = plan.find((e) => e.date >= t && e.routineId && ap.routineIds.includes(e.routineId) && !ws.some((w) => w.date === e.date && w.routineId === e.routineId));
  const week = Math.min(p?.weeks ?? 1, Math.max(1, Math.floor(diffDays(weekStart(t), ap.startWeek) / 7) + 1));
  return { total, done: Math.min(done, total), week, next };
}

// ---------- Sesiones guiadas (circuito y movilidad) ----------
export interface GuidedStep {
  exerciseId: string;
  round: number;
  workSec: number;
  /** Repeticiones objetivo si el ejercicio se cuenta por repeticiones. */
  reps: number | null;
}

/** Pasos de una sesión guiada a partir de ejercicios y de la configuración de circuito. */
export function guidedSteps(items: { exerciseId: string; seconds?: number; reps?: number | null }[], c: CircuitConfig): GuidedStep[] {
  const out: GuidedStep[] = [];
  for (let r = 1; r <= c.rounds; r++) for (const it of items) out.push({ exerciseId: it.exerciseId, round: r, workSec: it.seconds ?? c.workSec, reps: it.reps ?? null });
  return out;
}

/** Guarda como entrenamiento completado los pasos que se hicieron de una sesión guiada. */
export async function recordGuidedWorkout(opts: { name: string; routineId: string | null; startedAt: number; done: GuidedStep[]; exercises: Exercise[] }): Promise<Workout | null> {
  if (!opts.done.length) return null;
  const byId = new Map(opts.exercises.map((e) => [e.id, e]));
  const groups = new Map<string, GuidedStep[]>();
  for (const s of opts.done) groups.set(s.exerciseId, [...(groups.get(s.exerciseId) ?? []), s]);
  const now = Date.now();
  const exercises = [...groups.entries()]
    .filter(([id]) => byId.has(id))
    .map(([id, steps]) => {
      const ex = byId.get(id)!;
      const timed = ex.tracking === 'duration' || ex.tracking === 'distance_duration';
      return workoutExerciseFrom(ex, {
        sets: steps.map((s) =>
          newWorkoutSet({
            durationSec: timed ? s.workSec : null,
            reps: !timed && ex.tracking !== 'weight_reps' ? s.reps : null,
            completed: true,
            completedAt: now,
          }),
        ),
      });
    });
  const w: Workout = {
    id: uid(),
    routineId: opts.routineId,
    routineName: opts.routineId ? opts.name : null,
    name: opts.name,
    status: 'completed',
    startedAt: opts.startedAt,
    endedAt: now,
    pausedAt: null,
    pausedTotalMs: 0,
    date: dateKey(opts.startedAt),
    exercises,
    notes: '',
    rest: null,
    planEntryId: null,
    createdAt: now,
    updatedAt: now,
  };
  await saveWorkout(w);
  return w;
}

