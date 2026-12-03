// Dibujo del material y re-exportación de la figura humana (body.tsx). Todo en SVG con clases
// del tema (claro/oscuro).
import type { ReactNode } from 'react';
import { add, angleOf, dir, type V } from './rig';
export { Figure, type FigureOpts } from './body';

const f = (n: number) => Math.round(n * 10) / 10;
const pt = (p: V) => `${f(p[0])},${f(p[1])}`;

function along(a: V, b: V, t: number): V {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

// ---------- Material ----------
export const floorLine = <line x1="4" y1="85.5" x2="116" y2="85.5" className="a-floor" strokeWidth="1.2" />;

/** Disco de barra visto de lado (la barra es perpendicular al plano). */
export function plate(c: V, r = 9): ReactNode {
  return (
    <g>
      <circle cx={f(c[0])} cy={f(c[1])} r={r} className="a-dark" />
      <circle cx={f(c[0])} cy={f(c[1])} r={r * 0.62} className="a-plate-inner" />
      <circle cx={f(c[0])} cy={f(c[1])} r={1.6} className="a-metal" />
    </g>
  );
}
export interface DumbbellOpts {
  /** Codo del brazo que la sujeta: el mango queda atravesado en la mano (perpendicular al antebrazo). */
  from?: V;
  /** Ángulo fijo del mango en grados (si no hay codo). */
  axis?: number;
  /** Dibuja el puño encima del mango: brazo cercano o del fondo. */
  grip?: 'near' | 'far';
}

/** Formas de la mancuerna centradas en el origen, con el mango en horizontal. */
function dumbbellShapes(r: number, cls: { head: string; handle: string; shine?: string }) {
  const L = r * 1.2;
  const hw = r * 0.85;
  const hh = r * 1.15;
  const head = (x: number, k: number) => (
    <rect x={f(x - (hw * k) / 2)} y={f(-hh * k)} width={f(hw * k)} height={f(hh * 2 * k)} rx={f(hw * 0.3)} className={cls.head} />
  );
  return (
    <>
      <rect x={f(-L)} y={-1} width={f(L * 2)} height={2} rx={1} className={cls.handle} />
      {/* La cabeza del fondo un poco menor: da sensación de profundidad. */}
      {head(-L, 0.88)}
      {head(L, 1)}
      {cls.shine && <rect x={f(L - hw / 2 + 0.7)} y={f(-hh + 1)} width={1} height={f(hh * 2 - 2)} rx={0.5} className={cls.shine} />}
    </>
  );
}

/**
 * Mancuerna bien visible: cabezas grandes en gris medio con borde, un contorno claro que la
 * separa del cuerpo y, si se indica, el puño que la sujeta dibujado encima del mango.
 */
export function dumbbell(c: V, r = 4.4, o: DumbbellOpts = {}): ReactNode {
  const ang = o.from ? (Math.atan2(c[1] - o.from[1], c[0] - o.from[0]) * 180) / Math.PI + 90 : (o.axis ?? -14);
  return (
    <g className="a-db">
      <g transform={`translate(${f(c[0])} ${f(c[1])}) rotate(${f(ang)})`}>
        <g className="a-halo">{dumbbellShapes(r, { head: 'a-halo-shape', handle: 'a-halo-shape' })}</g>
        {dumbbellShapes(r, { head: 'a-db-head', handle: 'a-metal', shine: 'a-shine' })}
      </g>
      {o.grip && <circle cx={f(c[0])} cy={f(c[1])} r={2.3} className={o.grip === 'far' ? 'b-skin-far a-grip' : 'b-skin a-grip'} />}
    </g>
  );
}
/** Mancuerna vista de frente, horizontal o vertical, con el puño encima. */
export function dumbbellFront(c: V, vertical = false, grip: 'near' | 'far' | false = 'near'): ReactNode {
  return dumbbell(c, 4, { axis: vertical ? 90 : 0, grip: grip || undefined });
}
/** Barra vista de frente entre dos puntos, con discos. */
export function barFront(y: number, x1 = 14, x2 = 106, plates = true): ReactNode {
  return (
    <g>
      <rect x={x1} y={f(y - 1.2)} width={x2 - x1} height="2.4" rx="1" className="a-metal" />
      {plates && (
        <>
          <rect x={x1 + 2} y={f(y - 10)} width="5" height="20" rx="1.5" className="a-dark" />
          <rect x={x2 - 7} y={f(y - 10)} width="5" height="20" rx="1.5" className="a-dark" />
        </>
      )}
    </g>
  );
}
export function kettlebell(c: V, r = 6): ReactNode {
  return (
    <g>
      <path d={`M${f(c[0] - r * 0.6)} ${f(c[1] - r * 0.6)} a${r * 0.6} ${r * 0.75} 0 0 1 ${r * 1.2} 0`} className="a-dark-stroke" strokeWidth="2.2" fill="none" />
      <circle cx={f(c[0])} cy={f(c[1] + r * 0.35)} r={r} className="a-dark" />
    </g>
  );
}
export function line(a: V, b: V, cls = 'a-cable-line', w = 1.3): ReactNode {
  const l = <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className={cls} strokeWidth={w} strokeLinecap="round" />;
  // La estructura de las máquinas lleva un borde oscuro para destacar sobre el fondo.
  if (cls === 'a-frame-line' || cls === 'a-lever')
    return (
      <g>
        <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className="a-edge-line" strokeWidth={w + 1.4} strokeLinecap="round" />
        {l}
      </g>
    );
  return l;
}

// ---------- Partes móviles de máquinas y poleas (en naranja: lo que mueve la persona) ----------
export type HandleKind = 'd' | 'bar' | 'rope' | 'strap' | 'none';

/** Asa en el extremo del cable: D (una mano), barra recta, cuerda o tobillera. */
export function handle(at: V, kind: HandleKind, from?: V): ReactNode {
  if (kind === 'none') return null;
  const ang = from ? angleOf(from, at) : 0;
  const u = dir(ang);
  const n: V = [u[1], -u[0]];
  if (kind === 'rope') {
    const l1 = add(add(at, u, 5), n, 2.2);
    const l2 = add(add(at, u, 5), n, -2.2);
    return (
      <g className="a-handle">
        <path d={`M${pt(at)} L${pt(l1)} M${pt(at)} L${pt(l2)}`} className="a-move-edge" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d={`M${pt(at)} L${pt(l1)} M${pt(at)} L${pt(l2)}`} className="a-move-line" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (kind === 'strap') return <circle cx={f(at[0])} cy={f(at[1])} r="3" className="a-move" />;
  const half = kind === 'bar' ? 7.5 : 3.6;
  // La barra recta se ve horizontal; la D, atravesada respecto al cable.
  const d: V = kind === 'bar' ? [1, 0] : n;
  const p1 = add(at, d, -half);
  const p2 = add(at, d, half);
  return (
    <g className="a-handle">
      <line x1={f(p1[0])} y1={f(p1[1])} x2={f(p2[0])} y2={f(p2[1])} className="a-move-edge" strokeWidth="4" strokeLinecap="round" />
      <line x1={f(p1[0])} y1={f(p1[1])} x2={f(p2[0])} y2={f(p2[1])} className="a-move-line" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

/** Cable desde la polea hasta el agarre, con el asa. Va detrás del cuerpo: la mano la sujeta. */
export function cable(from: V, to: V, kind: HandleKind = 'd'): ReactNode {
  return (
    <g>
      <line x1={f(from[0])} y1={f(from[1])} x2={f(to[0])} y2={f(to[1])} className="a-cable-line" strokeWidth="1.2" strokeLinecap="round" />
      {handle(to, kind, from)}
    </g>
  );
}

/** Brazo de palanca de una máquina: gira en el eje (pivot) y la persona empuja o tira del extremo. */
export function lever(pivot: V, end: V, w = 3.2, grip: HandleKind | 'pad' = 'd'): ReactNode {
  return (
    <g>
      <line x1={f(pivot[0])} y1={f(pivot[1])} x2={f(end[0])} y2={f(end[1])} className="a-move-edge" strokeWidth={w + 1.6} strokeLinecap="round" />
      <line x1={f(pivot[0])} y1={f(pivot[1])} x2={f(end[0])} y2={f(end[1])} className="a-move-line" strokeWidth={w} strokeLinecap="round" />
      <circle cx={f(pivot[0])} cy={f(pivot[1])} r="2.3" className="a-axis" />
      {grip === 'pad' ? roller(end) : handle(end, grip, pivot)}
    </g>
  );
}

/** Rodillo acolchado que se mueve con la pierna o el brazo. */
export function roller(c: V, r = 3.4): ReactNode {
  return <circle cx={f(c[0])} cy={f(c[1])} r={r} className="a-move" />;
}

/** Almohadilla móvil (la que empuja el cuerpo). */
export function movePad(a: V, b: V, w = 5): ReactNode {
  return (
    <g>
      <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className="a-move-edge" strokeWidth={w + 1.4} strokeLinecap="round" />
      <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className="a-move-line" strokeWidth={w} strokeLinecap="round" />
    </g>
  );
}

/** Guía vertical de la máquina multipower: la barra sube y baja por ella. */
export function smithRail(x: number): ReactNode {
  return (
    <g>
      <rect x={f(x - 1.4)} y="3" width="2.8" height="82" rx="1" className="a-frame" />
      <rect x={f(x - 4)} y="2" width="8" height="3" rx="1" className="a-frame" />
    </g>
  );
}
export function pad(a: V, b: V, w = 6.5): ReactNode {
  return <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className="a-pad-stroke" strokeWidth={w} strokeLinecap="round" />;
}
export function post(x: number, y1: number, y2 = 85, w = 3.4): ReactNode {
  return <rect x={f(x - w / 2)} y={f(y1)} width={w} height={f(y2 - y1)} rx="1" className="a-frame" />;
}
/** Banco plano: tablero y patas. */
export function bench(x1: number, x2: number, y: number): ReactNode {
  return (
    <g>
      {post(x1 + 7, y, 85, 3)}
      {post(x2 - 7, y, 85, 3)}
      {pad([x1 + 3, y + 2], [x2 - 3, y + 2], 6)}
    </g>
  );
}
/** Columna de poleas con polea en (x, y). */
export function pulleyTower(x: number, py: number, top = 4): ReactNode {
  return (
    <g>
      {post(x, top, 85, 4)}
      <circle cx={x} cy={py} r="3.6" className="a-pulley" />
      <circle cx={x} cy={py} r="1.1" className="a-axis" />
    </g>
  );
}
export function stack(x: number, y: number, h = 40, w = 12): ReactNode {
  const rows = Math.floor(h / 5);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" className="a-stack-frame" />
      {Array.from({ length: rows }, (_, i) => (
        <rect key={i} x={x + 2} y={y + 2 + i * 5} width={w - 4} height="3.6" rx="0.8" className="a-stack-plate" />
      ))}
      <rect x={x + w / 2 - 0.7} y={y - 6} width="1.4" height={h + 6} className="a-axis" />
    </g>
  );
}
export function band(a: V, b: V, mid?: V): ReactNode {
  const m = mid ?? along(a, b, 0.5);
  return <path d={`M${pt(a)} Q${pt(m)} ${pt(b)}`} className="a-band-line" strokeWidth="2" fill="none" strokeLinecap="round" />;
}
export function box(x: number, y: number, w: number, h: number): ReactNode {
  return <rect x={x} y={y} width={w} height={h} rx="2" className="a-light-frame" />;
}
export function mat(x1: number, x2: number): ReactNode {
  return <rect x={x1} y={84} width={x2 - x1} height="3" rx="1.5" className="a-mat" />;
}
export function wall(x: number): ReactNode {
  return <rect x={x - 2} y={2} width="4" height="84" className="a-light-frame" />;
}

/** Flecha de trayectoria (curva) entre dos puntos. */
export function arrow(a: V, b: V, bulge = 0.18, sw = 1.8): ReactNode {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (d < 6) return null;
  const mid = along(a, b, 0.5);
  const n = dir(angleOf(a, b) + 90);
  const c = add(mid, n, d * bulge);
  // Acorta los extremos para no tapar la mano o el pie.
  const a2 = along(a, c, 0.18);
  const b2 = along(b, c, 0.18);
  const ang = angleOf(c, b2);
  const h1 = add(b2, dir(ang + 155), 4.2);
  const h2 = add(b2, dir(ang - 155), 4.2);
  return (
    <g className="a-arrow">
      <path d={`M${pt(a2)} Q${pt(c)} ${pt(b2)}`} fill="none" strokeWidth={sw} strokeLinecap="round" strokeDasharray="0.1 3.6" />
      <path d={`M${pt(h1)} L${pt(b2)} L${pt(h2)}`} fill="none" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
