import type { Equipment, MeasurementType, MovementType, MuscleGroup, SetType, TrackingType } from '../db/types';

export const MUSCLES: Record<MuscleGroup, string> = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombros: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebrazos: 'Antebrazos',
  cuadriceps: 'Cuádriceps',
  isquios: 'Isquiotibiales',
  gluteos: 'Glúteos',
  gemelos: 'Gemelos',
  abdominales: 'Abdominales',
  cuerpo_completo: 'Cuerpo completo',
  cardio: 'Cardio',
  movilidad: 'Movilidad',
};

export const EQUIPMENT: Record<Equipment, string> = {
  barra: 'Barra',
  mancuernas: 'Mancuernas',
  maquina: 'Máquinas',
  polea: 'Poleas',
  peso_corporal: 'Peso corporal',
  banda: 'Bandas elásticas',
  kettlebell: 'Kettlebell',
  otros: 'Otros',
};

export const MOVEMENTS: Record<MovementType, string> = {
  compuesto: 'Compuesto',
  aislamiento: 'Aislamiento',
  cardio: 'Cardio',
  movilidad: 'Movilidad',
};

export const TRACKING: Record<TrackingType, string> = {
  weight_reps: 'Peso y repeticiones',
  weighted_bodyweight: 'Peso corporal + lastre',
  assisted_bodyweight: 'Peso corporal asistido',
  bodyweight_reps: 'Sólo repeticiones',
  duration: 'Duración',
  distance_duration: 'Distancia y duración',
  intervals: 'Intervalos (min, inclinación y km/h)',
};

export const SET_TYPES: Record<SetType, { label: string; short: string }> = {
  normal: { label: 'Normal', short: '' },
  warmup: { label: 'Calentamiento', short: 'C' },
  drop: { label: 'Descendente', short: 'D' },
  failure: { label: 'Al fallo', short: 'F' },
};

export const MEASUREMENTS: Record<MeasurementType, string> = {
  cintura: 'Cintura',
  cadera: 'Cadera',
  pecho: 'Pecho',
  brazo: 'Brazo',
  antebrazo: 'Antebrazo',
  muslo: 'Muslo',
  gemelo: 'Gemelo',
  cuello: 'Cuello',
  grasa: 'Grasa corporal',
};

export const GOALS = ['Fuerza', 'Hipertrofia', 'Pérdida de grasa', 'Salud general', 'Rendimiento', 'Resistencia'];
export const CATEGORIES = ['Fuerza', 'Hipertrofia', 'Cuerpo completo', 'Torso', 'Pierna', 'Empuje', 'Tirón', 'Cardio', 'Movilidad', 'Otra'];

export function usesWeight(t: TrackingType) {
  return t === 'weight_reps' || t === 'weighted_bodyweight' || t === 'assisted_bodyweight';
}
export function usesReps(t: TrackingType) {
  return t !== 'duration' && t !== 'distance_duration' && t !== 'intervals';
}
/** Cinta por intervalos: minutos de–a, inclinación y km/h; se marca como hecho, sin cronómetro ni descanso. */
export function usesIntervals(t: TrackingType) {
  return t === 'intervals';
}

/** «Min 0–5 · 6 % · 5,5 km/h» */
export function fmtInterval(s: { fromMin?: number | null; toMin?: number | null; incline?: number | null; speedKmh?: number | null }): string {
  const n = (v: number) => v.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const parts = [`Min ${s.fromMin != null ? n(s.fromMin) : '?'}–${s.toMin != null ? n(s.toMin) : '?'}`];
  if (s.incline != null) parts.push(`${n(s.incline)} %`);
  if (s.speedKmh != null) parts.push(`${n(s.speedKmh)} km/h`);
  return parts.join(' · ');
}

/** Duración en segundos de un intervalo. */
export function intervalSeconds(s: { fromMin?: number | null; toMin?: number | null }): number | null {
  return s.fromMin != null && s.toMin != null && s.toMin > s.fromMin ? Math.round((s.toMin - s.fromMin) * 60) : null;
}
export function usesDuration(t: TrackingType) {
  return t === 'duration' || t === 'distance_duration';
}
export function usesDistance(t: TrackingType) {
  return t === 'distance_duration';
}
/** Sólo los ejercicios con carga externa admiten volumen (kg) y estimación de 1RM. */
export function supportsLoadMetrics(t: TrackingType) {
  return t === 'weight_reps' || t === 'weighted_bodyweight';
}
export function weightColumnLabel(t: TrackingType) {
  if (t === 'weighted_bodyweight') return '+ Lastre';
  if (t === 'assisted_bodyweight') return '− Asist.';
  return 'Peso';
}
