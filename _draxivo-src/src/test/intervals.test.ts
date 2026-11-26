import { beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { resetDBConnection } from '../db/database';
import * as repo from '../db/repo';
import { applyImport, exportBackup, planImport } from '../db/backup';
import { exerciseBest } from '../domain/metrics';
import { decodeRoutine, encodeRoutine, routineFromShared } from '../domain/share';
import { fmtInterval, intervalSeconds, usesIntervals, usesReps } from '../lib/labels';
import { seedExercises } from '../db/seedExercises';

beforeEach(async () => {
  await resetDBConnection();
  globalThis.indexedDB = new IDBFactory();
});

describe('caminar en cinta por intervalos', () => {
  it('es un ejercicio de intervalos: minutos, inclinación y km/h, sin repeticiones', async () => {
    const ex = (await repo.getExercise('ex-caminar-cinta'))!;
    expect(ex.name).toBe('Caminar en cinta');
    expect(usesIntervals(ex.tracking)).toBe(true);
    expect(usesReps(ex.tracking)).toBe(false);
    expect(fmtInterval({ fromMin: 1, toMin: 5, incline: 6, speedKmh: 5.5 })).toBe('Min 1–5 · 6 % · 5,5 km/h');
    expect(intervalSeconds({ fromMin: 1, toMin: 5 })).toBe(240);
    expect(intervalSeconds({ fromMin: 5, toMin: 1 })).toBeNull();
  });

  it('la rutina no tiene descanso y el entrenamiento llega con los intervalos rellenos', async () => {
    const ex = (await repo.getExercise('ex-caminar-cinta'))!;
    const re = repo.newRoutineExercise(ex);
    expect(re.restSec).toBe(0);
    expect(re.sets.map((s) => [s.fromMin, s.toMin])).toEqual([
      [0, 5],
      [5, 20],
      [20, 25],
    ]);
    re.sets[1] = { ...re.sets[1], incline: 12, speedKmh: 4.8 };
    const r = await repo.saveRoutine(repo.emptyRoutine({ name: 'Cinta', exercises: [re] }));
    const w = await repo.startWorkout({ routineId: r.id });
    const sets = w.exercises[0].sets;
    expect(sets[1]).toMatchObject({ fromMin: 5, toMin: 20, incline: 12, speedKmh: 4.8, reps: null, completed: false });
    // Marcar como hecho y guardar: cuenta los minutos totales.
    w.exercises[0].sets = sets.map((s) => ({ ...s, completed: true, durationSec: intervalSeconds(s) }));
    const done = await repo.finishWorkout(w);
    expect(exerciseBest(done.exercises[0]).maxDuration).toBe(25 * 60);
    expect(repo.estimateRoutineMinutes(r, 90)).toBe(25);
  });

  it('los intervalos se conservan en la copia de seguridad y al compartir', async () => {
    const ex = (await repo.getExercise('ex-caminar-cinta'))!;
    const r = await repo.saveRoutine(repo.emptyRoutine({ name: 'Cinta', exercises: [repo.newRoutineExercise(ex)] }));
    const text = JSON.stringify(await exportBackup({ includePhotos: false }));
    await resetDBConnection();
    globalThis.indexedDB = new IDBFactory();
    const p = await planImport(text, { includeSettings: false });
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    await applyImport(p.plan, { includeSettings: false });
    const restored = (await repo.listRoutines())[0];
    expect(restored.exercises[0].sets[1]).toMatchObject({ fromMin: 5, toMin: 20, incline: 8, speedKmh: 5 });
    const all = seedExercises();
    const back = decodeRoutine(encodeRoutine(r, new Map(all.map((e) => [e.id, e]))));
    const { routine } = await routineFromShared(back, all, async () => ex);
    expect(routine.exercises[0].sets[1]).toMatchObject({ fromMin: 5, toMin: 20, incline: 8, speedKmh: 5 });
  });
});
