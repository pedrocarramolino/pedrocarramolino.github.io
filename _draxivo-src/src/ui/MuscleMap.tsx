// Mapa muscular: silueta de frente y de espalda con los músculos coloreados según las series.
import type { Exercise, MuscleGroup, Routine, Workout } from '../db/types';
import { MUSCLES } from '../lib/labels';

export type MuscleLoad = Partial<Record<MuscleGroup, number>>;

const BODY: MuscleGroup[] = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'antebrazos', 'abdominales', 'cuadriceps', 'isquios', 'gluteos', 'gemelos'];
const FULL_SPLIT: MuscleGroup[] = ['cuadriceps', 'gluteos', 'espalda', 'hombros', 'abdominales'];

function add(load: MuscleLoad, m: MuscleGroup, v: number) {
  if (m === 'cuerpo_completo') for (const x of FULL_SPLIT) load[x] = (load[x] ?? 0) + v * 0.5;
  else if (BODY.includes(m)) load[m] = (load[m] ?? 0) + v;
}

/** Series efectivas por músculo: 1 por serie al principal y 0,5 a cada secundario. */
export function loadFromWorkouts(workouts: Workout[], exMap: Map<string, Exercise>): MuscleLoad {
  const load: MuscleLoad = {};
  for (const w of workouts)
    for (const e of w.exercises) {
      const n = e.sets.filter((s) => s.completed && s.type !== 'warmup').length;
      if (!n) continue;
      add(load, e.primaryMuscle, n);
      for (const m of exMap.get(e.exerciseId)?.secondaryMuscles ?? []) add(load, m, n * 0.5);
    }
  return load;
}

export function loadFromRoutine(r: Routine, exMap: Map<string, Exercise>): MuscleLoad {
  const load: MuscleLoad = {};
  for (const e of r.exercises) {
    if (e.block && e.block !== 'main') continue;
    const ex = exMap.get(e.exerciseId);
    if (!ex) continue;
    const n = e.sets.filter((s) => s.type !== 'warmup').length * (r.circuit?.rounds ?? 1);
    add(load, ex.primaryMuscle, n);
    for (const m of ex.secondaryMuscles) add(load, m, n * 0.5);
  }
  return load;
}

/** Nivel de 0 a 4 según las series (escala fija para poder comparar semanas). */
export function level(sets: number | undefined, scale = 1): number {
  const s = (sets ?? 0) / scale;
  if (s <= 0) return 0;
  if (s < 3) return 1;
  if (s < 6) return 2;
  if (s < 10) return 3;
  return 4;
}

type Part = { m: MuscleGroup; d: string };
const el = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
const pair = (m: MuscleGroup, cx: number, cy: number, rx: number, ry: number): Part[] => [
  { m, d: el(50 - cx, cy, rx, ry) },
  { m, d: el(50 + cx, cy, rx, ry) },
];

const FRONT: Part[] = [
  ...pair('hombros', 19, 43, 7.5, 6.5),
  ...pair('pecho', 8.5, 50, 8.5, 6.5),
  { m: 'abdominales', d: 'M42 58h16a3 3 0 0 1 3 3v24a6 6 0 0 1-6 6h-10a6 6 0 0 1-6-6v-24a3 3 0 0 1 3-3z' },
  ...pair('biceps', 24.5, 61, 4.8, 9.5),
  ...pair('antebrazos', 28.5, 83, 4.3, 10.5),
  ...pair('cuadriceps', 8, 118, 8, 19),
  ...pair('gemelos', 8, 160, 4.8, 14),
];
const BACK: Part[] = [
  { m: 'espalda', d: 'M36 37h28l3 15-8 28h-18l-8-28z' },
  ...pair('hombros', 19, 43, 7.5, 6.5),
  ...pair('triceps', 24.5, 61, 4.8, 9.5),
  ...pair('antebrazos', 28.5, 83, 4.3, 10.5),
  ...pair('gluteos', 7.5, 96, 8, 8),
  ...pair('isquios', 8, 125, 7.5, 17),
  ...pair('gemelos', 8, 159, 6, 13),
];

function Silhouette({ parts, load, scale, title }: { parts: Part[]; load: MuscleLoad; scale: number; title: string }) {
  return (
    <figure className="mm-fig">
      <svg viewBox="0 0 100 200" role="img" aria-label={title}>
        <g className="mm-body">
          <circle cx="50" cy="15" r="10" />
          <rect x="45" y="24" width="10" height="9" rx="3" />
          <path d="M33 34h34l4 20-4 34-4 12h-24l-4-12-4-34z" />
          <path d="M37 98h26l3 8-2 68h-10l-4-60-4 60h-10l-2-68z" />
          <path d="M27 36l-9 6-2 46-4 18h8l6-20 3-30zM73 36l9 6 2 46 4 18h-8l-6-20-3-30z" />
        </g>
        {parts.map((p, i) => (
          <path key={i} d={p.d} className={`mm-m mm-l${level(load[p.m], scale)}`}>
            <title>{`${MUSCLES[p.m]}: ${Math.round((load[p.m] ?? 0) * 10) / 10} series`}</title>
          </path>
        ))}
      </svg>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

/** Mapa de frente y espalda con leyenda y lista de los músculos más trabajados. */
export function MuscleMap({ load, scale = 1, showList = true }: { load: MuscleLoad; scale?: number; showList?: boolean }) {
  const top = BODY.filter((m) => (load[m] ?? 0) > 0).sort((a, b) => (load[b] ?? 0) - (load[a] ?? 0));
  const untouched = BODY.filter((m) => !(load[m] ?? 0));
  return (
    <div className="mm">
      <div className="mm-figs">
        <Silhouette parts={FRONT} load={load} scale={scale} title="De frente" />
        <Silhouette parts={BACK} load={load} scale={scale} title="De espalda" />
      </div>
      <div className="mm-legend" aria-hidden>
        <span>Menos</span>
        {[1, 2, 3, 4].map((l) => (
          <i key={l} className={`mm-l${l}`} />
        ))}
        <span>Más</span>
      </div>
      {showList && (
        <>
          {top.length > 0 && (
            <ul className="mm-list">
              {top.map((m) => (
                <li key={m}>
                  <i className={`mm-l${level(load[m], scale)}`} />
                  <span>{MUSCLES[m]}</span>
                  <strong>{Math.round((load[m] ?? 0) * 10) / 10} series</strong>
                </li>
              ))}
            </ul>
          )}
          {untouched.length > 0 && top.length > 0 && <p className="small muted mt">Sin trabajar: {untouched.map((m) => MUSCLES[m].toLowerCase()).join(', ')}.</p>}
        </>
      )}
    </div>
  );
}
