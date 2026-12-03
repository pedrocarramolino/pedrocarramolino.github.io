// Cuerpo humano para las ilustraciones: extremidades con volumen, tronco con pecho, espalda
// y glúteos, piel, camiseta, pantalón corto, zapatillas, pelo y cara. El músculo principal se
// marca en azul y los secundarios en azul claro, sobre la parte del cuerpo correspondiente.
import type { ReactNode } from 'react';
import type { MuscleGroup } from '../../db/types';
import { add, angleOf, dir, type Joints, type V } from './rig';

const f = (n: number) => Math.round(n * 10) / 10;
const pt = (p: V) => `${f(p[0])},${f(p[1])}`;
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const norm = (v: V): V => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];

/** Segmento con volumen: radio ra en a y rb en b, con extremos redondeados. */
function capsule(a: V, b: V, ra: number, rb: number): string {
  const u = norm(sub(b, a));
  const n: V = [-u[1], u[0]];
  const k = 1.33;
  const a1 = add(a, n, ra);
  const a2 = add(a, n, -ra);
  const b1 = add(b, n, rb);
  const b2 = add(b, n, -rb);
  return [
    `M${pt(a1)}`,
    `L${pt(b1)}`,
    `C${pt(add(b1, u, rb * k))} ${pt(add(b2, u, rb * k))} ${pt(b2)}`,
    `L${pt(a2)}`,
    `C${pt(add(a2, u, -ra * k))} ${pt(add(a1, u, -ra * k))} ${pt(a1)}`,
    'Z',
  ].join(' ');
}

/** Contorno suave que pasa por los puntos (Catmull-Rom → Bézier), cerrado. */
function smoothClosed(ps: V[]): string {
  const n = ps.length;
  let d = `M${pt(ps[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = ps[(i - 1 + n) % n];
    const p1 = ps[i];
    const p2 = ps[(i + 1) % n];
    const p3 = ps[(i + 2) % n];
    const c1: V = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: V = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return `${d} Z`;
}

// Proporciones (unidades del lienzo de 120 × 90).
const R = {
  thigh: [4.4, 3.1],
  shin: [3.0, 1.9],
  upper: [2.9, 2.2],
  fore: [2.2, 1.6],
  hand: 2.1,
  neck: 1.9,
  head: 5.4,
};

type Tone = 'near' | 'far' | 'ghost';

/** Articulación visible (hombro, codo, muñeca, cadera, rodilla, tobillo): disco claro con aro oscuro. */
function Jt({ p, r, tone }: { p: V; r: number; tone: Tone }) {
  if (tone === 'ghost') return null;
  return <circle cx={f(p[0])} cy={f(p[1])} r={r} className={tone === 'far' ? 'b-jt b-jt-far' : 'b-jt'} />;
}
/** Radios de las articulaciones. */
const J = { sh: 1.9, el: 1.6, wr: 1.1, hip: 2.1, kn: 1.8, an: 1.25 };
const C = (part: 'skin' | 'shirt' | 'shorts' | 'shoe' | 'hair', tone: Tone) => (tone === 'ghost' ? 'b-ghost' : `b-${part}${tone === 'far' ? '-far' : ''}`);

// ---------- Vista lateral ----------
interface SideFrame {
  up: V;
  front: V;
  /** Punto del eje del tronco (t = 0 cadera, 1 cuello) con la curvatura de la espalda. */
  at: (t: number) => V;
}

function sideFrame(j: Joints, arch: number): SideFrame {
  const ang = angleOf(j.hip, j.neck);
  const up = dir(ang);
  const front = dir(ang - 90);
  return { up, front, at: (t) => add(lerp(j.hip, j.neck, t), front, arch * 2 * t * (1 - t)) };
}

/** Silueta del tronco de perfil: glúteo, cintura, pecho y espalda. */
function sideTorso(F: SideFrame, from = -0.14, to = 1): string {
  const fr: [number, number][] = [
    [-0.14, 3.2],
    [0.05, 4.2],
    [0.3, 3.7],
    [0.55, 4.2],
    [0.74, 5.4],
    [0.9, 4.4],
    [1, 2.6],
  ];
  const bk: [number, number][] = [
    [1, 2.8],
    [0.9, 4.8],
    [0.7, 4.6],
    [0.45, 3.9],
    [0.22, 4.3],
    [0.04, 5.6],
    [-0.12, 4.6],
  ];
  const clip = (list: [number, number][]) => list.filter(([t]) => t >= from - 1e-6 && t <= to + 1e-6);
  const front = clip(fr).map(([t, w]) => add(F.at(t), F.front, w));
  const back = clip(bk).map(([t, w]) => add(F.at(t), F.front, -w));
  return smoothClosed([...front, ...back]);
}

function SideBody({ j, arch, tone, muscle, secondary }: { j: Joints; arch: number; tone: Tone; muscle?: MuscleGroup; secondary: MuscleGroup[] }) {
  const F = sideFrame(j, arch);
  const sh = F.at((27 - 3) / 27);
  const farTone: Tone = tone === 'ghost' ? 'ghost' : 'far';
  const show = tone !== 'ghost';
  const hl = (m: MuscleGroup) => (m === muscle ? 'b-hl' : secondary.includes(m) ? 'b-hl2' : null);
  return (
    <g className="b-body">
      {/* Brazo y pierna del fondo */}
      <Leg hip={j.hip} kn={j.kn2} an={j.an2} to={j.to2} tone={farTone} hl={show ? hl : () => null} />
      <Arm sh={sh} el={j.el2} ha={j.ha2} tone={farTone} hl={show ? hl : () => null} facing={F.front} />
      {/* Tronco */}
      <path d={sideTorso(F)} className={C('shirt', tone)} />
      <path d={sideTorso(F, -0.14, 0.2)} className={C('shorts', tone)} />
      {show && <TorsoMuscles F={F} hl={hl} />}
      {/* Cuello y cabeza */}
      <path d={capsule(F.at(0.94), j.head, R.neck, R.neck)} className={C('skin', tone)} />
      <Head j={j} tone={tone} />
      {/* Pierna y brazo cercanos */}
      <Leg hip={j.hip} kn={j.kn} an={j.an} to={j.to} tone={tone} hl={show ? hl : () => null} />
      <Arm sh={sh} el={j.el} ha={j.ha} tone={tone} hl={show ? hl : () => null} facing={F.front} />
    </g>
  );
}

function TorsoMuscles({ F, hl }: { F: SideFrame; hl: (m: MuscleGroup) => string | null }) {
  const parts: ReactNode[] = [];
  const blob = (key: string, cls: string, t: number, side: 1 | -1, off: number, rx: number, ry: number) => {
    const c = add(F.at(t), F.front, off * side);
    const ang = angleOf([0, 0], F.up);
    parts.push(<ellipse key={key} cx={f(c[0])} cy={f(c[1])} rx={rx} ry={ry} transform={`rotate(${f(-ang + 180)} ${f(c[0])} ${f(c[1])})`} className={cls} />);
  };
  const pecho = hl('pecho');
  if (pecho) blob('pecho', pecho, 0.74, 1, 3.4, 2.4, 4.2);
  const abs = hl('abdominales');
  if (abs) blob('abs', abs, 0.38, 1, 2.7, 1.9, 5.2);
  const esp = hl('espalda');
  if (esp) blob('esp', esp, 0.68, -1, 3.2, 2.3, 7);
  const glu = hl('gluteos');
  if (glu) blob('glu', glu, 0.02, -1, 3.6, 2.8, 3.8);
  return <g className="b-muscles">{parts}</g>;
}

function Leg({ hip, kn, an, to, tone, hl }: { hip: V; kn: V; an: V; to: V; tone: Tone; hl: (m: MuscleGroup) => string | null }) {
  const footDir = norm(sub(to, an));
  // Lado del isquio: hacia donde queda el tobillo respecto al muslo (si la rodilla está doblada).
  const u = norm(sub(kn, hip));
  const n: V = [-u[1], u[0]];
  const bendSide = dot(sub(an, kn), n);
  const hamSide: 1 | -1 = Math.abs(bendSide) > 1 ? (bendSide > 0 ? 1 : -1) : dot(footDir, n) > 0 ? -1 : 1;
  const ham = hl('isquios');
  const quad = hl('cuadriceps');
  const calf = hl('gemelos');
  const su = norm(sub(an, kn));
  const sn: V = [-su[1], su[0]];
  const calfSide: 1 | -1 = dot(footDir, sn) > 0 ? -1 : 1;
  const heel = add(an, footDir, -1.2);
  return (
    <g>
      <path d={capsule(hip, kn, R.thigh[0], R.thigh[1])} className={C('skin', tone)} />
      <path d={capsule(kn, an, R.shin[0], R.shin[1])} className={C('skin', tone)} />
      {quad && <path d={capsule(add(lerp(hip, kn, 0.18), n, -hamSide * 1.6), add(lerp(hip, kn, 0.88), n, -hamSide * 1.2), 2.2, 1.6)} className={quad} />}
      {ham && <path d={capsule(add(lerp(hip, kn, 0.18), n, hamSide * 1.6), add(lerp(hip, kn, 0.85), n, hamSide * 1.2), 2.2, 1.5)} className={ham} />}
      {calf && <path d={capsule(add(lerp(kn, an, 0.12), sn, calfSide * 1.3), add(lerp(kn, an, 0.6), sn, calfSide * 0.9), 2.1, 1.3)} className={calf} />}
      {/* Pantalón corto hasta medio muslo */}
      <path d={capsule(hip, lerp(hip, kn, 0.4), R.thigh[0] + 0.35, R.thigh[0])} className={C('shorts', tone)} />
      {/* Zapatilla */}
      <path d={capsule(heel, add(to, footDir, 0.4), 2.1, 1.7)} className={C('shoe', tone)} />
      <Jt p={hip} r={J.hip} tone={tone} />
      <Jt p={kn} r={J.kn} tone={tone} />
      <Jt p={an} r={J.an} tone={tone} />
    </g>
  );
}

function Arm({ sh, el, ha, tone, hl, facing }: { sh: V; el: V; ha: V; tone: Tone; hl: (m: MuscleGroup) => string | null; facing: V }) {
  const u = norm(sub(el, sh));
  const n: V = [-u[1], u[0]];
  const bend = dot(sub(ha, el), n);
  // El bíceps queda del lado hacia el que se dobla el antebrazo; si el brazo está recto, al frente.
  const biSide: 1 | -1 = Math.abs(bend) > 1.2 ? (bend > 0 ? 1 : -1) : dot(facing, n) >= 0 ? 1 : -1;
  const bi = hl('biceps');
  const tri = hl('triceps');
  const fore = hl('antebrazos');
  const delt = hl('hombros');
  return (
    <g>
      <path d={capsule(sh, el, R.upper[0], R.upper[1])} className={C('skin', tone)} />
      <path d={capsule(el, ha, R.fore[0], R.fore[1])} className={C('skin', tone)} />
      {bi && <path d={capsule(add(lerp(sh, el, 0.3), n, biSide * 1.1), add(lerp(sh, el, 0.85), n, biSide * 0.9), 1.6, 1.3)} className={bi} />}
      {tri && <path d={capsule(add(lerp(sh, el, 0.25), n, -biSide * 1.1), add(lerp(sh, el, 0.85), n, -biSide * 0.9), 1.6, 1.3)} className={tri} />}
      {fore && <path d={capsule(lerp(el, ha, 0.1), lerp(el, ha, 0.75), 1.8, 1.3)} className={fore} />}
      {/* Manga corta */}
      <path d={capsule(sh, lerp(sh, el, 0.38), R.upper[0] + 0.7, R.upper[0] + 0.3)} className={C('shirt', tone)} />
      {delt && <circle cx={f(sh[0])} cy={f(sh[1])} r={3.1} className={delt} />}
      <circle cx={f(ha[0])} cy={f(ha[1])} r={R.hand} className={C('skin', tone)} />
      <Jt p={sh} r={J.sh} tone={tone} />
      <Jt p={el} r={J.el} tone={tone} />
      <Jt p={lerp(el, ha, 0.9)} r={J.wr} tone={tone} />
    </g>
  );
}

function Head({ j, tone }: { j: Joints; tone: Tone }) {
  const hd = angleOf(j.neck, j.head);
  const up = dir(hd);
  const front = dir(hd - 90);
  const c = j.head;
  const r = R.head;
  if (tone === 'ghost') return <circle cx={f(c[0])} cy={f(c[1])} r={r} className="b-ghost" />;
  // Pelo: casquete por arriba y por detrás.
  // Ángulo 0 = coronilla; +90 = nuca (detrás); −90 = cara (delante).
  const p = (a: number, rr = r) => add(c, dir(hd + a), rr);
  const outer: V[] = [];
  for (let a = -40; a <= 125; a += 15) outer.push(p(a, r + 0.45));
  const inner = [p(115, r * 0.55), p(60, r * 0.5), p(0, r * 0.62), p(-35, r * 0.85)];
  const hair = `M${outer.map(pt).join(' L')} L${inner.map(pt).join(' L')} Z`;
  const nose = add(add(c, front, r - 0.2), up, -0.6);
  const eye = add(add(c, front, r * 0.5), up, 0.6);
  const ear = add(c, front, -0.6);
  return (
    <g>
      <circle cx={f(c[0])} cy={f(c[1])} r={r} className={C('skin', tone)} />
      <path d={hair} className={C('hair', tone)} />
      <circle cx={f(nose[0])} cy={f(nose[1])} r={1.2} className={C('skin', tone)} />
      <circle cx={f(ear[0])} cy={f(ear[1])} r={1.1} className="b-ear" />
      <circle cx={f(eye[0])} cy={f(eye[1])} r={0.75} className="b-eye" />
    </g>
  );
}

// ---------- Vista frontal ----------
function FrontBody({ j, tone, muscle, secondary }: { j: Joints; tone: Tone; muscle?: MuscleGroup; secondary: MuscleGroup[] }) {
  const show = tone !== 'ghost';
  const hl = (m: MuscleGroup) => (!show ? null : m === muscle ? 'b-hl' : secondary.includes(m) ? 'b-hl2' : null);
  const up = norm(sub(j.neck, j.hip));
  const side = norm(sub(j.shR, j.shL));
  const waistL = add(lerp(j.hipL, j.shL, 0.4), side, 1.4);
  const waistR = add(lerp(j.hipR, j.shR, 0.4), side, -1.4);
  const torso = smoothClosed([
    add(add(j.shL, side, -2.2), up, -0.6),
    add(j.shL, up, 1.6),
    add(lerp(j.shL, j.shR, 0.5), up, 2.4),
    add(j.shR, up, 1.6),
    add(add(j.shR, side, 2.2), up, -0.6),
    waistR,
    add(add(j.hipR, side, 1.4), up, -1),
    add(lerp(j.hipL, j.hipR, 0.5), up, -3.2),
    add(add(j.hipL, side, -1.4), up, -1),
    waistL,
  ]);
  const shorts = smoothClosed([
    add(waistL, up, -2.6),
    add(waistR, up, -2.6),
    add(add(j.hipR, side, 1.3), up, -1.8),
    add(lerp(j.hipL, j.hipR, 0.5), up, -3),
    add(add(j.hipL, side, -1.3), up, -1.8),
  ]);
  const legPair = (hip: V, kn: V, an: V, to: V) => (
    <g>
      <path d={capsule(hip, kn, R.thigh[0], R.thigh[1])} className={C('skin', tone)} />
      <path d={capsule(kn, an, R.shin[0], R.shin[1])} className={C('skin', tone)} />
      {hl('cuadriceps') && <path d={capsule(lerp(hip, kn, 0.15), lerp(hip, kn, 0.85), 2.6, 1.8)} className={hl('cuadriceps')!} />}
      {hl('gemelos') && <path d={capsule(lerp(kn, an, 0.12), lerp(kn, an, 0.55), 2.1, 1.4)} className={hl('gemelos')!} />}
      <path d={capsule(hip, lerp(hip, kn, 0.36), R.thigh[0] + 0.25, R.thigh[0] - 0.1)} className={C('shorts', tone)} />
      <path d={capsule(an, add(to, norm(sub(to, an)), 0.3), 2, 1.8)} className={C('shoe', tone)} />
      <Jt p={hip} r={J.hip} tone={tone} />
      <Jt p={kn} r={J.kn} tone={tone} />
      <Jt p={an} r={J.an} tone={tone} />
    </g>
  );
  const armPair = (sh: V, el: V, ha: V) => (
    <g>
      <path d={capsule(sh, el, R.upper[0], R.upper[1])} className={C('skin', tone)} />
      <path d={capsule(el, ha, R.fore[0], R.fore[1])} className={C('skin', tone)} />
      {(hl('biceps') || hl('triceps')) && <path d={capsule(lerp(sh, el, 0.3), lerp(sh, el, 0.85), 1.7, 1.3)} className={(hl('biceps') || hl('triceps'))!} />}
      {hl('antebrazos') && <path d={capsule(lerp(el, ha, 0.1), lerp(el, ha, 0.75), 1.7, 1.2)} className={hl('antebrazos')!} />}
      <path d={capsule(sh, lerp(sh, el, 0.38), R.upper[0] + 0.7, R.upper[0] + 0.3)} className={C('shirt', tone)} />
      {hl('hombros') && <circle cx={f(sh[0])} cy={f(sh[1])} r={3.2} className={hl('hombros')!} />}
      <circle cx={f(ha[0])} cy={f(ha[1])} r={R.hand} className={C('skin', tone)} />
      <Jt p={sh} r={J.sh} tone={tone} />
      <Jt p={el} r={J.el} tone={tone} />
      <Jt p={lerp(el, ha, 0.9)} r={J.wr} tone={tone} />
    </g>
  );
  const mid = lerp(j.hip, j.neck, 0.5);
  const c = j.head;
  return (
    <g className="b-body">
      {legPair(j.hipL, j.kn, j.an, j.to)}
      {legPair(j.hipR, j.kn2, j.an2, j.to2)}
      <path d={torso} className={C('shirt', tone)} />
      <path d={shorts} className={C('shorts', tone)} />
      {hl('pecho') && (
        <>
          <ellipse cx={f(lerp(j.shL, j.hipL, 0.22)[0] + 3.2)} cy={f(lerp(j.shL, j.hipL, 0.22)[1])} rx={3.6} ry={2.4} className={hl('pecho')!} />
          <ellipse cx={f(lerp(j.shR, j.hipR, 0.22)[0] - 3.2)} cy={f(lerp(j.shR, j.hipR, 0.22)[1])} rx={3.6} ry={2.4} className={hl('pecho')!} />
        </>
      )}
      {hl('abdominales') && <path d={capsule(add(mid, up, 2), add(j.hip, up, 3), 2.8, 2.6)} className={hl('abdominales')!} />}
      {hl('espalda') && (
        <>
          <path d={capsule(lerp(j.shL, j.hipL, 0.25), lerp(j.shL, j.hipL, 0.7), 2, 1.3)} className={hl('espalda')!} />
          <path d={capsule(lerp(j.shR, j.hipR, 0.25), lerp(j.shR, j.hipR, 0.7), 2, 1.3)} className={hl('espalda')!} />
        </>
      )}
      {hl('gluteos') && <ellipse cx={f(j.hip[0])} cy={f(j.hip[1] - 1)} rx={5.2} ry={2.8} className={hl('gluteos')!} />}
      <path d={capsule(j.neck, j.head, R.neck, R.neck)} className={C('skin', tone)} />
      <circle cx={f(c[0])} cy={f(c[1])} r={R.head} className={C('skin', tone)} />
      {tone !== 'ghost' && (
        <>
          <path d={`M${f(c[0] - R.head - 0.3)} ${f(c[1] + 0.2)} A${R.head + 0.3} ${R.head + 0.3} 0 0 1 ${f(c[0] + R.head + 0.3)} ${f(c[1] + 0.2)} Q${f(c[0])} ${f(c[1] - 2.8)} ${f(c[0] - R.head - 0.3)} ${f(c[1] + 0.2)} Z`} className={C('hair', tone)} />
          <circle cx={f(c[0] - 1.9)} cy={f(c[1] + 0.8)} r={0.75} className="b-eye" />
          <circle cx={f(c[0] + 1.9)} cy={f(c[1] + 0.8)} r={0.75} className="b-eye" />
        </>
      )}
      {armPair(j.shL, j.el, j.ha)}
      {armPair(j.shR, j.el2, j.ha2)}
    </g>
  );
}

export interface FigureOpts {
  muscle?: MuscleGroup;
  /** Músculos secundarios: se resaltan en un azul más claro. */
  secondary?: MuscleGroup[];
  arch?: number;
  ghost?: boolean;
}

/** Figura humana a partir de las articulaciones. */
export function Figure({ j, muscle, secondary = [], arch = 0, ghost }: { j: Joints } & FigureOpts) {
  const tone: Tone = ghost ? 'ghost' : 'near';
  // «cuerpo completo» no se colorea entero: se marcan los grandes grupos como secundarios.
  const sec = muscle === 'cuerpo_completo' ? (['cuadriceps', 'gluteos', 'espalda', 'hombros'] as MuscleGroup[]) : secondary;
  return j.front ? <FrontBody j={j} tone={tone} muscle={muscle} secondary={sec} /> : <SideBody j={j} arch={arch} tone={tone} muscle={muscle} secondary={sec} />;
}

