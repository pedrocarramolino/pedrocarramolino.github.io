// Señales de técnica que se marcan sobre la ilustración (número en la articulación) y se
// explican debajo. Por patrón de movimiento; por defecto en el fotograma 2 (a mitad del recorrido).
import type { Cue } from '../../ui/ExerciseArt';
import type { Pattern } from './types';

export const PATTERN_CUES: Record<Pattern, Cue[]> = {
  'press-h': [
    { at: 'ha', text: 'Muñecas rectas y agarre firme', frame: 1 },
    { at: 'el', text: 'Codos a unos 45° del cuerpo' },
    { at: 'hip', text: 'Glúteos y espalda apoyados', frame: 3 },
  ],
  pushup: [
    { at: 'hip', text: 'Cuerpo recto: aprieta glúteos y abdomen', frame: 1 },
    { at: 'el', text: 'Codos a 45°, no en cruz' },
    { at: 'neck', text: 'Baja el pecho, no sólo la cabeza', frame: 3 },
  ],
  fly: [
    { at: 'el', text: 'Codos algo flexionados y fijos', frame: 1 },
    { at: 'ha', text: 'Abre en arco hasta notar estiramiento' },
  ],
  dip: [
    { at: 'shL', text: 'Hombros lejos de las orejas', frame: 1 },
    { at: 'el', text: 'Baja hasta que el codo forme 90°' },
  ],
  pullover: [
    { at: 'ha', text: 'Brazos casi rectos todo el recorrido' },
    { at: 'hip', text: 'Costillas abajo, sin arquear' },
  ],
  'pull-v': [
    { at: 'ha', text: 'Agarre firme con los brazos estirados', frame: 1 },
    { at: 'shL', text: 'Baja los hombros antes de tirar' },
    { at: 'el', text: 'Lleva los codos hacia las costillas', frame: 3 },
  ],
  row: [
    { at: 'hip', text: 'Espalda recta y abdomen firme', frame: 1 },
    { at: 'el', text: 'Codo hacia atrás, junta las escápulas', frame: 3 },
  ],
  hinge: [
    { at: 'hip', text: 'Mueve la cadera hacia atrás' },
    { at: 'shL', text: 'Espalda neutra, pecho arriba' },
    { at: 'ha', text: 'Carga pegada a las piernas' },
  ],
  'back-ext': [
    { at: 'hip', text: 'El movimiento sale de la cadera' },
    { at: 'head', text: 'Cuello alineado con la espalda' },
  ],
  shrug: [
    { at: 'shL', text: 'Sube los hombros en vertical', frame: 3 },
    { at: 'el', text: 'Brazos relajados y estirados' },
  ],
  'press-v': [
    { at: 'hip', text: 'Glúteos y abdomen apretados', frame: 1 },
    { at: 'el', text: 'Codos bajo las muñecas' },
    { at: 'ha', text: 'Empuja en línea recta sobre la cabeza', frame: 3 },
  ],
  lateral: [
    { at: 'el', text: 'Codo ligeramente flexionado' },
    { at: 'ha', text: 'Sube sólo hasta la altura del hombro', frame: 3 },
  ],
  'front-raise': [
    { at: 'ha', text: 'Sube hasta la altura de los ojos', frame: 3 },
    { at: 'hip', text: 'Tronco quieto, sin balanceo' },
  ],
  rear: [
    { at: 'hip', text: 'Tronco inclinado y quieto' },
    { at: 'ha', text: 'Lleva las manos hacia fuera', frame: 3 },
  ],
  curl: [
    { at: 'el', text: 'Codo pegado al cuerpo y quieto' },
    { at: 'hip', text: 'Sin balancear el tronco', frame: 1 },
  ],
  'tri-ext': [
    { at: 'el', text: 'El codo no se mueve' },
    { at: 'ha', text: 'Sólo se mueve el antebrazo' },
  ],
  wrist: [{ at: 'ha', text: 'Sólo se mueve la muñeca' }],
  carry: [
    { at: 'head', text: 'Erguido, mirada al frente' },
    { at: 'shL', text: 'Hombros abajo y atrás' },
  ],
  hang: [
    { at: 'ha', text: 'Agarra la barra con toda la mano', frame: 1 },
    { at: 'shL', text: 'Hombros activos, no hundidos', frame: 1 },
  ],
  squat: [
    { at: 'hip', text: 'Cadera atrás y abajo' },
    { at: 'kn', text: 'Rodilla en la línea de la punta del pie' },
    { at: 'an', text: 'Talones siempre apoyados' },
    { at: 'shL', text: 'Pecho arriba, espalda neutra' },
  ],
  lunge: [
    { at: 'kn', text: 'Rodilla delantera sobre el pie' },
    { at: 'hip', text: 'Baja en vertical con el tronco estable' },
  ],
  'leg-machine': [
    { at: 'kn', text: 'Rodilla alineada con el eje' },
    { at: 'hip', text: 'Espalda y cadera pegadas al respaldo' },
  ],
  'leg-curl': [
    { at: 'an', text: 'Lleva el talón hacia el glúteo', frame: 3 },
    { at: 'hip', text: 'Cadera apoyada, sin levantarla' },
  ],
  thrust: [
    { at: 'hip', text: 'Sube la cadera apretando los glúteos', frame: 3 },
    { at: 'an', text: 'Empuja con los talones', frame: 3 },
    { at: 'head', text: 'Barbilla recogida', frame: 3 },
  ],
  abduct: [
    { at: 'hip', text: 'Pelvis quieta' },
    { at: 'kn', text: 'Separa contra la resistencia', frame: 3 },
  ],
  calf: [
    { at: 'an', text: 'Sube al máximo y baja despacio', frame: 3 },
    { at: 'kn', text: 'Rodillas estables' },
  ],
  'core-stab': [
    { at: 'hip', text: 'Cadera alineada, sin hundirla' },
    { at: 'shL', text: 'Hombros sobre los apoyos' },
  ],
  'core-flex': [
    { at: 'neck', text: 'No tires del cuello' },
    { at: 'hip', text: 'Movimiento lento, sin impulso' },
  ],
  'core-rot': [
    { at: 'shL', text: 'Gira desde el tronco' },
    { at: 'hip', text: 'Cadera estable' },
  ],
  power: [
    { at: 'hip', text: 'La fuerza sale de la cadera' },
    { at: 'ha', text: 'Los brazos guían, no tiran' },
  ],
  plyo: [
    { at: 'kn', text: 'Aterriza suave con las rodillas flexionadas', frame: 1 },
    { at: 'ha', text: 'Usa los brazos para impulsarte' },
  ],
  cardio: [{ at: 'head', text: 'Erguido, mirada al frente' }],
  mobility: [{ at: 'hip', text: 'Muévete despacio, sin rebotes' }],
};
