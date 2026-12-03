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
/** Mancuerna en tres cuartos: mango y dos cabezas, para que se reconozca en cualquier postura. */
export function dumbbell(c: V, r = 4.4): ReactNode {
  const ang = -14;
  const L = r * 1.05;
  const hw = r * 0.62;
  const hh = r * 0.95;
  const head = (x: number) => <rect x={f(x - hw / 2)} y={f(-hh)} width={f(hw)} height={f(hh * 2)} rx={f(hw * 0.35)} className="a-dark" />;
  return (
    <g transform={`translate(${f(c[0])} ${f(c[1])}) rotate(${ang})`}>
      <rect x={f(-L)} y={-0.9} width={f(L * 2)} height={1.8} rx={0.9} className="a-metal" />
      {head(-L)}
      {head(L)}
      <rect x={f(-L - hw / 2 + 0.6)} y={f(-hh + 0.8)} width={0.9} height={f(hh * 2 - 1.6)} rx={0.4} className="a-shine" />
      <rect x={f(L - hw / 2 + 0.6)} y={f(-hh + 0.8)} width={0.9} height={f(hh * 2 - 1.6)} rx={0.4} className="a-shine" />
    </g>
  );
}
/** Mancuerna vista de frente, horizontal o vertical. */
export function dumbbellFront(c: V, vertical = false): ReactNode {
  const [x, y] = c;
  return (
    <g transform={`translate(${f(x)} ${f(y)})${vertical ? ' rotate(90)' : ''}`}>
      <rect x={-5.6} y={-0.9} width={11.2} height={1.8} rx={0.9} className="a-metal" />
      <rect x={-8.2} y={-3.8} width={3.4} height={7.6} rx={1.2} className="a-dark" />
      <rect x={4.8} y={-3.8} width={3.4} height={7.6} rx={1.2} className="a-dark" />
      <rect x={-7.5} y={-2.9} width={0.9} height={5.8} rx={0.4} className="a-shine" />
      <rect x={5.5} y={-2.9} width={0.9} height={5.8} rx={0.4} className="a-shine" />
    </g>
  );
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
  return <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className={cls} strokeWidth={w} strokeLinecap="round" />;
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
      <circle cx={x} cy={py} r="2.8" className="a-dark" />
    </g>
  );
}
export function stack(x: number, y: number, h = 40, w = 12): ReactNode {
  const rows = Math.floor(h / 5);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" className="a-light" />
      {Array.from({ length: rows }, (_, i) => (
        <rect key={i} x={x + 2} y={y + 2 + i * 5} width={w - 4} height="3" rx="0.8" className="a-mid" />
      ))}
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
