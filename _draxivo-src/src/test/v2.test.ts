import { beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { resetDBConnection } from '../db/database';
import * as repo from '../db/repo';
import { CATALOG, catalogEntry, guideFor } from '../data/catalog';
import { MOBILITY_SESSIONS, PROGRAMS, sessionMinutes } from '../data/programs';
import { activateProgram, deactivateProgram, getActiveProgram, guidedSteps, programProgress, recordGuidedWorkout, resumeProgram, routineFromDay, scheduleDates } from '../domain/programs';
import { decodeRoutine, encodeRoutine, routineFromShared } from '../domain/share';
import { level, loadFromRoutine, loadFromWorkouts } from '../ui/MuscleMap';
import { seedExercises } from '../db/seedExercises';
import { addDays, today, weekStart } from '../lib/dates';

beforeEach(async () => {
  await resetDBConnection();
  globalThis.indexedDB = new IDBFactory();
});

const exercises = seedExercises();
const exMap = new Map(exercises.map((e) => [e.id, e]));

describe('biblioteca 2.0', () => {
  it('tiene más de 300 ejercicios, con estiramientos, movilidad y ejercicios por lado', () => {
    expect(CATALOG.length).toBeGreaterThanOrEqual(300);
    expect(CATALOG.filter((e) => e.primary === 'movilidad').length).toBeGreaterThanOrEqual(25);
    expect(CATALOG.filter((e) => e.perSide).length).toBeGreaterThanOrEqual(40);
    expect(catalogEntry('bulgara')!.perSide).toBe(true);
    expect(guideFor({ id: 'ex-bulgara' })!.tips[0]).toMatch(/por cada lado/);
  });
});

describe('planes de entrenamiento', () => {
  it('cada plan usa ejercicios existentes y genera rutinas válidas', () => {
    for (const p of PROGRAMS) {
      expect(p.days.length, p.id).toBeGreaterThan(0);
      for (const d of p.days) {
        for (const [id] of d.items) expect(catalogEntry(id), `${p.id}: ${id}`).not.toBeNull();
        const r = routineFromDay(p, d, exercises);
        expect(r.exercises.length).toBe(d.items.length);
        expect(r.circuit ?? null).toEqual(p.circuit ?? null);
        for (const e of r.exercises) {
          const ex = exMap.get(e.exerciseId)!;
          if (ex.tracking === 'duration') expect(e.sets.every((s) => s.durationSec && s.repsMin == null)).toBe(true);
        }
      }
    }
    expect(PROGRAMS.some((p) => p.place === 'casa') && PROGRAMS.some((p) => p.place === 'gimnasio')).toBe(true);
    expect(PROGRAMS.some((p) => p.kind === 'enfoque') && PROGRAMS.some((p) => p.kind === 'circuito')).toBe(true);
  });

  it('reparte las sesiones en los días elegidos alternando los días del plan', () => {
    const p = PROGRAMS.find((x) => x.id === 'inicio-gimnasio')!;
    const dates = scheduleDates(p, '2026-11-16', [0, 2, 4]);
    expect(dates).toHaveLength(p.weeks * 3);
    expect(dates.slice(0, 4)).toEqual([
      ['2026-11-16', 0],
      ['2026-11-18', 1],
      ['2026-11-20', 0],
      ['2026-11-23', 1],
    ]);
  });

  it('activar, quitar y retomar un plan conserva rutinas e historial', async () => {
    const p = PROGRAMS.find((x) => x.id === 'torso-pierna')!;
    const allDays = [0, 1, 2, 3, 4, 5, 6];
    const ap = await activateProgram(p, allDays.slice(0, 4));
    expect(ap.routineIds).toHaveLength(4);
    const plan = await repo.listPlan();
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.every((e) => e.date >= today())).toBe(true);
    // Hacer una sesión del plan.
    const w = await repo.startWorkout({ routineId: ap.routineIds[0] });
    w.exercises.find((e) => !e.block)!.sets[0] = { ...w.exercises.find((e) => !e.block)!.sets[0], weight: 60, reps: 8, completed: true };
    await repo.finishWorkout(w);
    expect((await programProgress(ap)).done).toBe(1);
    // Quitar: las rutinas se archivan y la planificación futura se limpia, el historial queda.
    await deactivateProgram();
    const routines = await repo.listRoutines();
    expect(routines.filter((r) => ap.routineIds.includes(r.id)).every((r) => r.archived)).toBe(true);
    expect((await repo.listPlan()).filter((e) => e.date >= today())).toHaveLength(0);
    expect(await repo.listWorkouts()).toHaveLength(1);
    expect((await getActiveProgram())!.active).toBe(false);
    // Retomar: vuelven las rutinas y las sesiones que faltan.
    const back = await resumeProgram();
    expect(back!.active).toBe(true);
    expect((await repo.listRoutines()).filter((r) => ap.routineIds.includes(r.id)).every((r) => !r.archived)).toBe(true);
    expect((await repo.listPlan()).length).toBeGreaterThan(0);
  });
});

describe('sesiones guiadas', () => {
  it('las sesiones de movilidad usan ejercicios existentes y duran lo indicado', () => {
    for (const s of MOBILITY_SESSIONS) {
      for (const it of s.items) expect(catalogEntry(it.id), it.id).not.toBeNull();
      expect(sessionMinutes(s)).toBeGreaterThanOrEqual(3);
    }
  });

  it('un circuito se convierte en pasos por vueltas y se guarda en el historial', async () => {
    const c = { rounds: 3, workSec: 40, restSec: 20, roundRestSec: 60 };
    const steps = guidedSteps([{ exerciseId: 'ex-sentadilla-peso-corporal' }, { exerciseId: 'ex-plancha' }], c);
    expect(steps).toHaveLength(6);
    expect(steps.map((s) => s.round)).toEqual([1, 1, 2, 2, 3, 3]);
    const w = await recordGuidedWorkout({ name: 'Circuito', routineId: null, startedAt: Date.now() - 300000, done: steps.slice(0, 4), exercises });
    expect(w!.status).toBe('completed');
    const saved = await repo.listWorkouts();
    expect(saved).toHaveLength(1);
    const plank = saved[0].exercises.find((e) => e.exerciseId === 'ex-plancha')!;
    expect(plank.sets).toHaveLength(2);
    expect(plank.sets.every((s) => s.completed && s.durationSec === 40)).toBe(true);
  });
});

describe('compartir rutinas', () => {
  it('codifica y decodifica una rutina con bloques, circuito y un ejercicio personalizado', async () => {
    const custom = { ...exercises[0], id: 'mi-ejercicio-1', name: 'Mi ejercicio raro', custom: true };
    const map = new Map([...exMap, [custom.id, custom]]);
    const r = repo.emptyRoutine({
      name: 'Pierna en casa',
      description: 'Para compartir',
      circuit: { rounds: 2, workSec: 30, restSec: 15, roundRestSec: 45 },
      exercises: [
        { ...repo.newRoutineExercise(exMap.get('ex-balanceo-piernas')!, 1), block: 'warmup' },
        repo.newRoutineExercise(exMap.get('ex-bulgara')!, 3),
        repo.newRoutineExercise(custom, 2),
      ],
    });
    const code = encodeRoutine(r, map);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    const back = decodeRoutine(code);
    expect(back.n).toBe('Pierna en casa');
    expect(back.c).toEqual(r.circuit);
    let created = 0;
    const { routine, missing } = await routineFromShared(back, exercises, async (d) => {
      created++;
      return { ...custom, id: 'nuevo', name: d.n };
    });
    expect(missing).toBe(0);
    expect(created).toBe(1);
    expect(routine.exercises.map((e) => e.exerciseId)).toEqual(['ex-balanceo-piernas', 'ex-bulgara', 'nuevo']);
    expect(routine.exercises[0].block).toBe('warmup');
    expect(routine.exercises[1].sets).toHaveLength(3);
    expect(routine.id).not.toBe(r.id);
  });

  it('rechaza enlaces dañados o con datos no válidos', () => {
    expect(() => decodeRoutine('')).toThrow();
    expect(() => decodeRoutine('no-es-una-rutina')).toThrow();
    const bad = btoa(JSON.stringify({ v: 1, n: 'x', e: [{ i: '<script>', s: [] }] })).replace(/=+$/, '');
    expect(() => decodeRoutine(bad)).toThrow();
  });
});

describe('mapa muscular', () => {
  it('cuenta series del músculo principal y la mitad de los secundarios', () => {
    const bench = exMap.get('ex-press-banca')!;
    const w = { exercises: [{ exerciseId: bench.id, primaryMuscle: 'pecho', sets: [{ completed: true, type: 'normal' }, { completed: true, type: 'normal' }, { completed: true, type: 'warmup' }, { completed: false, type: 'normal' }] }] } as never;
    const load = loadFromWorkouts([w], exMap);
    expect(load.pecho).toBe(2);
    expect(load.triceps).toBe(1);
    expect(level(load.pecho)).toBe(1);
    expect(level(12)).toBe(4);
    expect(level(0)).toBe(0);
  });

  it('una rutina de estiramientos no suma al bloque principal', () => {
    const r = repo.emptyRoutine({ name: 'x', exercises: [{ ...repo.newRoutineExercise(exMap.get('ex-estiramiento-cuadriceps')!, 1), block: 'cooldown' }, repo.newRoutineExercise(exMap.get('ex-sentadilla')!, 3)] });
    const load = loadFromRoutine(r, exMap);
    expect(load.cuadriceps).toBe(3);
  });
});

describe('fechas de planes', () => {
  it('la semana de inicio es lunes', () => {
    expect(weekStart('2026-11-19')).toBe('2026-11-16');
    expect(addDays('2026-11-16', 7)).toBe('2026-11-23');
  });
});
