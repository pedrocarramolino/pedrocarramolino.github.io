// Planes de entrenamiento incluidos (gimnasio y casa, de enfoque y de circuito) y sesiones
// guiadas de movilidad para los días de descanso. Sólo datos: la lógica está en domain/programs.
import type { CircuitConfig, RoutineBlock } from '../db/types';
import type { Level } from './catalog';

/** [ejercicio, series, repeticiones «8-12» o tiempo «30s», descanso en s, bloque] */
export type ProgramItem = [id: string, sets: number, reps: string, rest: number, block?: RoutineBlock];

export interface ProgramDay {
  name: string;
  focus: string;
  items: ProgramItem[];
}

export type ProgramKind = 'fuerza' | 'hipertrofia' | 'enfoque' | 'circuito' | 'iniciacion';
export type Place = 'gimnasio' | 'casa';

export interface Program {
  id: string;
  name: string;
  summary: string;
  description: string;
  place: Place;
  kind: ProgramKind;
  level: Level;
  weeks: number;
  /** Días por semana recomendados; los días de la lista se reparten en orden. */
  daysPerWeek: number;
  days: ProgramDay[];
  circuit?: CircuitConfig;
  /** Material necesario, en texto. */
  equipment: string;
}

export const PROGRAM_KIND: Record<ProgramKind, string> = {
  iniciacion: 'Iniciación',
  fuerza: 'Fuerza',
  hipertrofia: 'Hipertrofia',
  enfoque: 'Enfoque',
  circuito: 'Circuito',
};

// Calentamiento y vuelta a la calma reutilizables.
const WARM_UPPER: ProgramItem[] = [
  ['circulos-brazos', 1, '30s', 0, 'warmup'],
  ['deslizamientos-pared', 1, '10', 0, 'warmup'],
];
const WARM_LOWER: ProgramItem[] = [
  ['balanceo-piernas', 1, '10', 0, 'warmup'],
  ['sentadilla-peso-corporal', 1, '10', 0, 'warmup'],
];
const WARM_FULL: ProgramItem[] = [
  ['gusano', 1, '5', 0, 'warmup'],
  ['circulos-brazos', 1, '30s', 0, 'warmup'],
];
const COOL_UPPER: ProgramItem[] = [
  ['estiramiento-pecho-pared', 1, '30s', 0, 'cooldown'],
  ['estiramiento-hombro-cruzado', 1, '30s', 0, 'cooldown'],
];
const COOL_LOWER: ProgramItem[] = [
  ['estiramiento-cuadriceps', 1, '30s', 0, 'cooldown'],
  ['estiramiento-figura-4', 1, '30s', 0, 'cooldown'],
];
const COOL_FULL: ProgramItem[] = [
  ['postura-nino', 1, '45s', 0, 'cooldown'],
  ['estiramiento-flexor-cadera', 1, '30s', 0, 'cooldown'],
];

export const PROGRAMS: Program[] = [
  {
    id: 'inicio-gimnasio',
    name: 'Primeros pasos en el gimnasio',
    summary: 'Máquinas y básicos para aprender la técnica',
    description: 'Dos sesiones de cuerpo completo que se alternan. Ejercicios guiados y sencillos para ganar confianza y fuerza sin complicarte.',
    place: 'gimnasio',
    kind: 'iniciacion',
    level: 'principiante',
    weeks: 6,
    daysPerWeek: 3,
    equipment: 'Máquinas, poleas y mancuernas',
    days: [
      {
        name: 'Cuerpo completo A',
        focus: 'Pierna, empuje y tirón',
        items: [...WARM_FULL, ['prensa', 3, '10-12', 90], ['press-pecho-maquina', 3, '10-12', 90], ['jalon-pecho', 3, '10-12', 90], ['press-hombro-maquina', 2, '10-12', 75], ['plancha', 2, '30s', 45], ...COOL_FULL],
      },
      {
        name: 'Cuerpo completo B',
        focus: 'Sentadilla, remo y core',
        items: [...WARM_FULL, ['sentadilla-goblet', 3, '10-12', 90], ['remo-maquina', 3, '10-12', 90], ['press-banca-mancuernas', 3, '10-12', 90], ['curl-femoral-tumbado', 2, '12', 60], ['elevaciones-laterales', 2, '12-15', 60], ['dead-bug', 2, '8', 45], ...COOL_FULL],
      },
    ],
  },
  {
    id: 'fuerza-basica',
    name: 'Fuerza básica',
    summary: 'Los grandes básicos con barra, pocas repeticiones',
    description: 'Dos sesiones alternas centradas en sentadilla, press de banca, remo, press militar y peso muerto. Sube un poco el peso cuando completes todas las series.',
    place: 'gimnasio',
    kind: 'fuerza',
    level: 'intermedio',
    weeks: 8,
    daysPerWeek: 3,
    equipment: 'Barra, discos y banco',
    days: [
      { name: 'Fuerza A', focus: 'Sentadilla, banca y remo', items: [...WARM_LOWER, ['sentadilla', 5, '5', 180], ['press-banca', 5, '5', 180], ['remo-barra', 5, '5', 150], ['plancha', 2, '45s', 60], ...COOL_LOWER] },
      { name: 'Fuerza B', focus: 'Sentadilla, press militar y peso muerto', items: [...WARM_LOWER, ['sentadilla', 5, '5', 180], ['press-militar', 5, '5', 150], ['peso-muerto', 3, '5', 180], ['dominadas-asistidas', 3, '6-8', 120], ...COOL_FULL] },
    ],
  },
  {
    id: 'torso-pierna',
    name: 'Torso y pierna',
    summary: 'Cuatro días para ganar músculo',
    description: 'Dos días de torso y dos de pierna con un día de fuerza y otro de volumen para cada uno. Cada músculo se trabaja dos veces por semana.',
    place: 'gimnasio',
    kind: 'hipertrofia',
    level: 'intermedio',
    weeks: 8,
    daysPerWeek: 4,
    equipment: 'Gimnasio completo',
    days: [
      { name: 'Torso A', focus: 'Fuerza en pecho y espalda', items: [...WARM_UPPER, ['press-banca', 4, '6-8', 150], ['remo-barra', 4, '6-8', 150], ['press-hombro-mancuernas', 3, '8-10', 90], ['jalon-pecho', 3, '8-10', 90], ['curl-barra-z', 2, '10-12', 60], ['extension-cuerda', 2, '10-12', 60], ...COOL_UPPER] },
      { name: 'Pierna A', focus: 'Sentadilla y bisagra', items: [...WARM_LOWER, ['sentadilla', 4, '6-8', 180], ['peso-muerto-rumano', 3, '8-10', 120], ['prensa', 3, '10-12', 120], ['curl-femoral-sentado', 3, '10-12', 75], ['gemelo-de-pie', 3, '10-15', 60], ...COOL_LOWER] },
      { name: 'Torso B', focus: 'Volumen y hombro', items: [...WARM_UPPER, ['press-inclinado-mancuernas', 3, '8-12', 120], ['remo-polea-baja', 3, '10-12', 90], ['cruce-poleas', 3, '12-15', 60], ['elevaciones-laterales', 4, '12-15', 60], ['face-pull', 3, '12-15', 60], ['curl-martillo', 2, '10-12', 60], ...COOL_UPPER] },
      { name: 'Pierna B', focus: 'Glúteo y cuádriceps', items: [...WARM_LOWER, ['hip-thrust', 4, '8-12', 120], ['bulgara', 3, '8-10', 90], ['extension-cuadriceps', 3, '12-15', 60], ['curl-femoral-tumbado', 3, '10-12', 60], ['gemelo-sentado', 3, '12-15', 60], ['rueda-abdominal', 3, '8-10', 60], ...COOL_LOWER] },
    ],
  },
  {
    id: 'empuje-tiron-pierna',
    name: 'Empuje, tirón y pierna',
    summary: 'Tres días clásicos por patrones de movimiento',
    description: 'Un día de empuje (pecho, hombro y tríceps), uno de tirón (espalda y bíceps) y uno de pierna. Puedes repetir el ciclo dos veces por semana si tienes tiempo.',
    place: 'gimnasio',
    kind: 'hipertrofia',
    level: 'intermedio',
    weeks: 8,
    daysPerWeek: 3,
    equipment: 'Gimnasio completo',
    days: [
      { name: 'Empuje', focus: 'Pecho, hombro y tríceps', items: [...WARM_UPPER, ['press-banca', 4, '6-10', 150], ['press-militar', 3, '8-10', 120], ['press-inclinado-mancuernas', 3, '10-12', 90], ['elevaciones-laterales', 3, '12-15', 60], ['extension-polea', 3, '10-12', 60], ['extension-sobre-cabeza-polea', 2, '12-15', 60], ...COOL_UPPER] },
      { name: 'Tirón', focus: 'Espalda y bíceps', items: [...WARM_UPPER, ['dominadas', 4, '5-10', 150], ['remo-barra', 3, '8-10', 120], ['remo-polea-unilateral', 3, '10-12', 75], ['face-pull', 3, '12-15', 60], ['curl-barra', 3, '8-12', 60], ['curl-martillo', 2, '10-12', 60], ...COOL_UPPER] },
      { name: 'Pierna', focus: 'Cuádriceps, isquios y glúteos', items: [...WARM_LOWER, ['sentadilla', 4, '6-10', 180], ['peso-muerto-rumano', 3, '8-10', 120], ['prensa', 3, '10-12', 120], ['curl-femoral-sentado', 3, '10-12', 75], ['gemelo-de-pie', 4, '10-15', 60], ['plancha-lateral', 2, '30s', 45], ...COOL_LOWER] },
    ],
  },
  {
    id: 'enfoque-gluteo',
    name: 'Enfoque glúteo',
    summary: 'Tres días con prioridad en glúteos y piernas',
    description: 'Hip thrust, bisagras y trabajo unilateral con un día de tren superior para mantener el equilibrio.',
    place: 'gimnasio',
    kind: 'enfoque',
    level: 'intermedio',
    weeks: 6,
    daysPerWeek: 3,
    equipment: 'Gimnasio completo',
    days: [
      { name: 'Glúteo fuerza', focus: 'Hip thrust y bisagra', items: [...WARM_LOWER, ['hip-thrust', 4, '6-10', 120], ['peso-muerto-rumano', 3, '8-10', 120], ['bulgara', 3, '8-10', 90], ['abduccion-maquina', 3, '15-20', 60], ['frog-pump', 2, '20', 45], ...COOL_LOWER] },
      { name: 'Tren superior', focus: 'Espalda, hombro y core', items: [...WARM_UPPER, ['jalon-pecho', 3, '10-12', 90], ['press-hombro-mancuernas', 3, '10-12', 90], ['remo-pecho-apoyado', 3, '10-12', 75], ['press-banca-mancuernas', 3, '10-12', 75], ['pallof', 3, '10', 45], ...COOL_UPPER] },
      { name: 'Glúteo volumen', focus: 'Unilateral y abducción', items: [...WARM_LOWER, ['sentadilla-sumo-kettlebell', 3, '10-12', 90], ['pull-through', 3, '12-15', 75], ['zancadas-caminando', 3, '10', 75], ['patada-gluteo-polea', 3, '12-15', 45], ['monster-walk', 3, '15', 45], ...COOL_LOWER] },
    ],
  },
  {
    id: 'enfoque-tren-superior',
    name: 'Enfoque hombros y brazos',
    summary: 'Dos días extra para hombros, bíceps y tríceps',
    description: 'Complemento de dos sesiones para dar prioridad a hombros y brazos sin descuidar la espalda.',
    place: 'gimnasio',
    kind: 'enfoque',
    level: 'intermedio',
    weeks: 6,
    daysPerWeek: 2,
    equipment: 'Mancuernas, poleas y máquinas',
    days: [
      { name: 'Hombros y tríceps', focus: 'Deltoides y tríceps', items: [...WARM_UPPER, ['press-hombro-mancuernas', 4, '8-10', 120], ['elevaciones-laterales', 4, '12-15', 60], ['pajaros', 3, '12-15', 60], ['press-cerrado', 3, '8-10', 90], ['extension-cuerda', 3, '12-15', 60], ...COOL_UPPER] },
      { name: 'Espalda y bíceps', focus: 'Tirón y bíceps', items: [...WARM_UPPER, ['jalon-supino', 3, '8-12', 90], ['remo-mancuerna', 3, '10-12', 75], ['curl-inclinado', 3, '10-12', 60], ['curl-bayesiano', 3, '12-15', 60], ['curl-martillo-cruzado', 2, '12', 60], ['face-pull', 3, '15', 45], ...COOL_UPPER] },
    ],
  },
  {
    id: 'casa-sin-material',
    name: 'En casa sin material',
    summary: 'Sólo con tu peso corporal',
    description: 'Tres sesiones de cuerpo completo sin material. Cuando te resulte fácil, sube las repeticiones o pasa a la variante más difícil.',
    place: 'casa',
    kind: 'iniciacion',
    level: 'principiante',
    weeks: 4,
    daysPerWeek: 3,
    equipment: 'Ninguno (una silla y una esterilla ayudan)',
    days: [
      { name: 'Casa A', focus: 'Pierna y empuje', items: [...WARM_FULL, ['sentadilla-peso-corporal', 3, '15', 60], ['flexiones-inclinadas', 3, '8-12', 60], ['zancada-atras', 3, '10', 60], ['puente-gluteo', 3, '15', 45], ['plancha', 3, '30s', 45], ...COOL_FULL] },
      { name: 'Casa B', focus: 'Glúteo, espalda y core', items: [...WARM_FULL, ['bulgara-peso-corporal', 3, '8-10', 60], ['superman', 3, '12', 45], ['flexiones-rodillas', 3, '10-12', 60], ['hip-thrust-una-pierna', 3, '10', 45], ['dead-bug', 3, '10', 45], ...COOL_FULL] },
      { name: 'Casa C', focus: 'Cuerpo completo dinámico', items: [...WARM_FULL, ['sentadilla-salto', 3, '10', 60], ['flexiones', 3, '6-10', 60], ['zancada-lateral', 3, '10', 45], ['mountain-climbers', 3, '30s', 45], ['plancha-lateral', 2, '25s', 30], ...COOL_FULL] },
    ],
  },
  {
    id: 'casa-mancuernas',
    name: 'En casa con mancuernas',
    summary: 'Un par de mancuernas y una silla',
    description: 'Tres días de cuerpo completo para progresar en casa con mancuernas ajustables.',
    place: 'casa',
    kind: 'hipertrofia',
    level: 'principiante',
    weeks: 6,
    daysPerWeek: 3,
    equipment: 'Mancuernas y una silla o banco',
    days: [
      { name: 'Mancuernas A', focus: 'Pierna y pecho', items: [...WARM_FULL, ['sentadilla-goblet', 4, '10-12', 90], ['press-suelo-mancuernas', 4, '8-12', 90], ['remo-mancuerna', 3, '10-12', 60], ['peso-muerto-rumano-mancuernas', 3, '10-12', 75], ['plancha', 2, '40s', 45], ...COOL_FULL] },
      { name: 'Mancuernas B', focus: 'Glúteo y hombro', items: [...WARM_FULL, ['bulgara', 3, '8-10', 75], ['press-hombro-mancuernas', 3, '8-12', 75], ['hip-thrust-mancuerna', 3, '10-12', 75], ['elevaciones-laterales', 3, '12-15', 45], ['curl-martillo', 2, '10-12', 45], ...COOL_FULL] },
      { name: 'Mancuernas C', focus: 'Espalda, brazos y core', items: [...WARM_FULL, ['zancadas', 3, '10', 75], ['remo-renegado', 3, '8', 75], ['pullover-mancuerna', 3, '10-12', 60], ['curl-mancuernas', 3, '10-12', 45], ['extension-sobre-cabeza', 3, '10-12', 45], ['russian-twist', 2, '20', 30], ...COOL_FULL] },
    ],
  },
  {
    id: 'kettlebell-total',
    name: 'Kettlebell total',
    summary: 'Fuerza y resistencia con una kettlebell',
    description: 'Swing, goblet, press y remo: todo el cuerpo con una o dos kettlebells.',
    place: 'casa',
    kind: 'fuerza',
    level: 'intermedio',
    weeks: 6,
    daysPerWeek: 3,
    equipment: 'Una o dos kettlebells',
    days: [
      { name: 'Kettlebell A', focus: 'Bisagra y empuje', items: [...WARM_FULL, ['kettlebell-swing', 5, '15', 60], ['sentadilla-goblet-kettlebell', 4, '8-10', 75], ['press-kettlebell', 4, '6-8', 75], ['peso-muerto-rumano-kettlebell', 3, '10', 60], ...COOL_FULL] },
      { name: 'Kettlebell B', focus: 'Tirón y unilateral', items: [...WARM_FULL, ['remo-kettlebell', 4, '8-10', 60], ['zancada-kettlebell', 3, '8', 60], ['swing-una-mano', 4, '10', 60], ['paseo-maleta', 3, '30s', 45], ...COOL_FULL] },
      { name: 'Kettlebell C', focus: 'Potencia y core', items: [...WARM_FULL, ['cargada-press-kettlebell', 4, '5', 75], ['sentadilla-sumo-kettlebell', 3, '12', 60], ['turkish-getup', 3, '2', 90], ['russian-twist', 3, '20', 30], ...COOL_FULL] },
    ],
  },
  {
    id: 'circuito-casa',
    name: 'Circuito en casa',
    summary: '40 s de trabajo y 20 s de descanso, guiado',
    description: 'Circuitos cortos e intensos sin material. La app marca el tiempo de cada ejercicio, el descanso y las vueltas.',
    place: 'casa',
    kind: 'circuito',
    level: 'principiante',
    weeks: 4,
    daysPerWeek: 3,
    equipment: 'Ninguno',
    circuit: { rounds: 3, workSec: 40, restSec: 20, roundRestSec: 60 },
    days: [
      { name: 'Circuito A', focus: 'Cuerpo completo', items: [['saltos-tijera', 1, '40s', 0], ['sentadilla-peso-corporal', 1, '40s', 0], ['flexiones-inclinadas', 1, '40s', 0], ['zancada-atras', 1, '40s', 0], ['mountain-climbers', 1, '40s', 0], ['puente-gluteo', 1, '40s', 0]] },
      { name: 'Circuito B', focus: 'Pierna y core', items: [['skipping', 1, '40s', 0], ['sentadilla-salto', 1, '40s', 0], ['plancha', 1, '40s', 0], ['zancada-lateral', 1, '40s', 0], ['crunch-bicicleta', 1, '40s', 0], ['sentadilla-pared', 1, '40s', 0]] },
      { name: 'Circuito C', focus: 'Tren superior y cardio', items: [['burpees', 1, '40s', 0], ['flexiones-rodillas', 1, '40s', 0], ['superman', 1, '40s', 0], ['escaladores-cruzados', 1, '40s', 0], ['bird-dog', 1, '40s', 0], ['saltos-tijera', 1, '40s', 0]] },
    ],
  },
  {
    id: 'circuito-gimnasio',
    name: 'Circuito metabólico',
    summary: '45 s de trabajo y 15 s de descanso en el gimnasio',
    description: 'Circuitos con mancuernas, kettlebell y máquinas de cardio para mejorar la condición física.',
    place: 'gimnasio',
    kind: 'circuito',
    level: 'intermedio',
    weeks: 4,
    daysPerWeek: 2,
    equipment: 'Mancuernas, kettlebell, balón medicinal y bicicleta',
    circuit: { rounds: 4, workSec: 45, restSec: 15, roundRestSec: 90 },
    days: [
      { name: 'Metabólico A', focus: 'Potencia y cardio', items: [['kettlebell-swing', 1, '45s', 0], ['thruster-mancuernas', 1, '45s', 0], ['remo-renegado', 1, '45s', 0], ['lanzamiento-balon', 1, '45s', 0], ['bicicleta-asalto', 1, '45s', 0]] },
      { name: 'Metabólico B', focus: 'Pierna y core', items: [['sentadilla-goblet', 1, '45s', 0], ['saltos-tijera', 1, '45s', 0], ['zancadas', 1, '45s', 0], ['plancha-toque-hombro', 1, '45s', 0], ['remo-ergometro', 1, '45s', 0]] },
    ],
  },
];

/** Sesiones guiadas de movilidad y estiramientos para los días de descanso. */
export interface GuidedSession {
  id: string;
  name: string;
  summary: string;
  items: { id: string; seconds: number }[];
  config: CircuitConfig;
}

const hold = (ids: string[], seconds = 40) => ids.map((id) => ({ id, seconds }));

export const MOBILITY_SESSIONS: GuidedSession[] = [
  {
    id: 'movilidad-cadera-piernas',
    name: 'Cadera y piernas',
    summary: 'Para soltar la cadera después de días de pierna',
    items: hold(['balanceo-piernas', 'cadera-circulos', 'sentadilla-profunda', 'estiramiento-flexor-cadera', 'movilidad-cadera', 'mariposa', 'estiramiento-figura-4', 'estiramiento-isquios-tumbado']),
    config: { rounds: 1, workSec: 40, restSec: 10, roundRestSec: 0 },
  },
  {
    id: 'movilidad-hombros-espalda',
    name: 'Hombros y espalda',
    summary: 'Para la postura y los días de mucho sentado',
    items: hold(['circulos-brazos', 'deslizamientos-pared', 'gato-camello', 'rotacion-toracica', 'estiramiento-pecho-pared', 'estiramiento-hombro-cruzado', 'estiramiento-triceps', 'postura-nino']),
    config: { rounds: 1, workSec: 40, restSec: 10, roundRestSec: 0 },
  },
  {
    id: 'movilidad-total',
    name: 'Movilidad completa',
    summary: 'Recorrido suave de pies a cabeza',
    items: hold(['gusano', 'mejor-estiramiento', 'sentadilla-profunda', 'gato-camello', 'perro-boca-abajo', 'cobra', 'torsion-sentado', 'tobillo-pared', 'estiramiento-lateral', 'postura-nino']),
    config: { rounds: 1, workSec: 45, restSec: 10, roundRestSec: 0 },
  },
  {
    id: 'estiramientos-post',
    name: 'Estiramientos después de entrenar',
    summary: 'Vuelta a la calma en pocos minutos',
    items: hold(['estiramiento-cuadriceps', 'estiramiento-isquios', 'estiramiento-gemelo-pared', 'estiramiento-figura-4', 'estiramiento-pecho-pared', 'estiramiento-triceps', 'rodillas-pecho'], 30),
    config: { rounds: 1, workSec: 30, restSec: 5, roundRestSec: 0 },
  },
];

export function sessionMinutes(s: { items: unknown[]; config: CircuitConfig }): number {
  const { rounds, workSec, restSec, roundRestSec } = s.config;
  const per = s.items.length * (workSec + restSec);
  return Math.max(1, Math.round((rounds * per + (rounds - 1) * roundRestSec) / 60));
}
