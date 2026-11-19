// Sesión guiada por tiempo: circuitos (rutinas con formato circuito) y sesiones de movilidad.
// La app marca el trabajo, el descanso y las vueltas, y al terminar guarda lo hecho en el historial.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import type { CircuitConfig, Exercise } from '../db/types';
import { useMediaQuery, useQuery, useTick } from '../app/hooks';
import { goBack, navigate } from '../app/router';
import { useSettings, useToast } from '../app/context';
import { beep, unlockAudio, vibrate } from '../app/sound';
import { getActiveWorkout, getRoutine } from '../db/repo';
import { MOBILITY_SESSIONS, sessionMinutes } from '../data/programs';
import { catalogEntry } from '../data/catalog';
import { guidedSteps, recordGuidedWorkout, type GuidedStep } from '../domain/programs';
import { fmtSeconds } from '../lib/dates';
import { MUSCLES } from '../lib/labels';
import { ExerciseArt } from '../ui/ExerciseArt';
import { Button, Empty, IconButton, Loading, Page, useConfirm } from '../ui/kit';
import { useExerciseMap } from './shared';

type Phase = 'ready' | 'work' | 'rest' | 'roundRest' | 'done';

interface Spec {
  name: string;
  routineId: string | null;
  config: CircuitConfig;
  steps: GuidedStep[];
}

const READY_SEC = 5;

export function GuidedScreen({ kind, id }: { kind: string; id: string }) {
  const exMap = useExerciseMap();
  const routine = useQuery(() => (kind === 'routine' ? getRoutine(id) : Promise.resolve(null)), ['routines'], [kind, id]);
  const spec = useMemo<Spec | null | undefined>(() => {
    if (kind === 'mobility') {
      const s = MOBILITY_SESSIONS.find((x) => x.id === id);
      if (!s) return null;
      return { name: `Movilidad: ${s.name}`, routineId: null, config: s.config, steps: guidedSteps(s.items.map((i) => ({ exerciseId: `ex-${i.id}`, seconds: i.seconds })), s.config) };
    }
    if (routine === undefined) return undefined;
    if (!routine) return null;
    const config = routine.circuit ?? { rounds: 1, workSec: 40, restSec: 20, roundRestSec: 0 };
    const items = routine.exercises.map((e) => {
      const first = e.sets.find((s) => s.type !== 'warmup') ?? e.sets[0];
      return { exerciseId: e.exerciseId, seconds: first?.durationSec ?? undefined, reps: first?.repsMax ?? first?.repsMin ?? null };
    });
    return { name: routine.name, routineId: routine.id, config, steps: guidedSteps(routine.circuit ? items.map((i) => ({ ...i, seconds: undefined })) : items, config) };
  }, [kind, id, routine]);

  if (spec === undefined || !exMap.size) return <Loading />;
  if (!spec || !spec.steps.length)
    return (
      <Page title="Sesión guiada" back="/train" backLabel="Entrenar">
        <Empty title="Sesión no encontrada" />
      </Page>
    );
  return <Player spec={spec} exMap={exMap} />;
}

function Player({ spec, exMap }: { spec: Spec; exMap: Map<string, Exercise> }) {
  const { settings } = useSettings();
  const toast = useToast();
  const confirm = useConfirm();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [phase, setPhase] = useState<Phase>('ready');
  const [idx, setIdx] = useState(0);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [pausedLeft, setPausedLeft] = useState<number | null>(null);
  const [done, setDone] = useState<GuidedStep[]>([]);
  const [saved, setSaved] = useState<string | null>(null);
  const startedAt = useRef(Date.now());
  const { steps, config } = spec;
  const step = steps[Math.min(idx, steps.length - 1)];
  const ex = exMap.get(step.exerciseId);
  const nextStep = phase === 'work' || phase === 'ready' ? steps[idx + 1] : step;
  const next = nextStep ? exMap.get(nextStep.exerciseId) : undefined;
  const running = phase !== 'done' && pausedLeft == null;
  useTick(200, running);
  const now = Date.now();
  const left = pausedLeft ?? (endsAt ? Math.max(0, endsAt - now) : 0);
  const phaseLen = (phase === 'ready' ? READY_SEC : phase === 'work' ? step.workSec : phase === 'rest' ? config.restSec : config.roundRestSec) * 1000;

  const cue = (strong = false) => {
    if (settings.restSound) beep(strong ? 1046 : 880, strong ? 3 : 1);
    if (settings.restVibration) vibrate(strong ? [250, 120, 250] : [120]);
  };

  const enter = (p: Phase, i: number) => {
    setPhase(p);
    setIdx(i);
    const sec = p === 'ready' ? READY_SEC : p === 'work' ? steps[i].workSec : p === 'rest' ? config.restSec : p === 'roundRest' ? config.roundRestSec : 0;
    setEndsAt(p === 'done' ? null : Date.now() + sec * 1000);
    setPausedLeft(null);
  };

  /** Paso siguiente según la fase actual. */
  const advance = (completedWork: boolean) => {
    if (phase === 'ready') return enter('work', idx), cue(true);
    if (phase === 'work') {
      if (completedWork) setDone((d) => [...d, step]);
      const n = idx + 1;
      if (n >= steps.length) return enter('done', idx), cue(true);
      const roundEnd = steps[n].round !== step.round;
      if (roundEnd && config.roundRestSec > 0) return enter('roundRest', n), cue();
      if (config.restSec > 0) return enter('rest', n), cue();
      return enter('work', n), cue(true);
    }
    if (phase === 'rest' || phase === 'roundRest') return enter('work', idx), cue(true);
  };

  // Cambio automático de fase cuando se acaba el tiempo.
  useEffect(() => {
    if (running && endsAt && now >= endsAt) advance(true);
  });

  // Guarda lo hecho al terminar.
  useEffect(() => {
    if (phase !== 'done' || saved) return;
    recordGuidedWorkout({ name: spec.name, routineId: spec.routineId, startedAt: startedAt.current, done, exercises: [...exMap.values()] })
      .then((w) => setSaved(w?.id ?? 'none'))
      .catch((e) => toast(`No se pudo guardar: ${(e as Error).message}`, { tone: 'error' }));
  }, [phase, saved, done, spec, exMap, toast]);

  const togglePause = () => {
    unlockAudio();
    if (pausedLeft != null) {
      setEndsAt(Date.now() + pausedLeft);
      setPausedLeft(null);
    } else setPausedLeft(left);
  };

  const back = () => {
    const prev = Math.max(0, phase === 'work' ? idx - 1 : idx);
    setDone((d) => d.slice(0, Math.min(d.length, prev)));
    enter('work', prev);
  };

  const exit = async () => {
    if (phase === 'done') return goBack('/train');
    setPausedLeft(left);
    const keep = done.length
      ? await confirm({ title: '¿Salir de la sesión?', message: `Has completado ${done.length} de ${steps.length} ejercicios. Puedes guardar lo hecho en el historial.`, confirmLabel: 'Guardar y salir' })
      : await confirm({ title: '¿Salir de la sesión?', message: 'Todavía no has completado ningún ejercicio.', confirmLabel: 'Salir', destructive: true });
    if (!keep) {
      if (endsAt) setEndsAt(Date.now() + left);
      setPausedLeft(null);
      return;
    }
    if (done.length) await recordGuidedWorkout({ name: spec.name, routineId: spec.routineId, startedAt: startedAt.current, done, exercises: [...exMap.values()] });
    goBack('/train');
  };

  if (phase === 'done') {
    const min = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000));
    return (
      <Page title="Sesión completada" back="/train" backLabel="Entrenar">
        <div className="guided-done">
          <div className="guided-done-icon">
            <Check size={36} strokeWidth={3} />
          </div>
          <h2>{spec.name}</h2>
          <p className="muted">
            {done.length} de {steps.length} ejercicios · {min} min
          </p>
          <p className="small muted">{saved ? 'Guardado en tu historial.' : 'Guardando…'}</p>
          <div className="btn-row mt-lg">
            {saved && saved !== 'none' && (
              <Button variant="tinted" onClick={() => navigate(`/history/${saved}`)}>
                Ver en el historial
              </Button>
            )}
            <Button variant="primary" onClick={() => navigate('/train')}>
              Terminar
            </Button>
          </div>
        </div>
      </Page>
    );
  }

  const label = phase === 'ready' ? 'Prepárate' : phase === 'work' ? '¡Vamos!' : phase === 'rest' ? 'Descanso' : 'Descanso entre vueltas';
  const target = phase === 'work' || phase === 'ready' ? step : steps[idx];
  const side = ex ? catalogEntry(ex)?.perSide : false;
  const pct = phaseLen ? 1 - left / phaseLen : 0;
  return (
    <div className={`guided guided-${phase}`}>
      <header className="guided-top">
        <IconButton label="Salir de la sesión" onClick={exit}>
          <X size={24} />
        </IconButton>
        <div className="guided-meta">
          <strong>{spec.name}</strong>
          <span>
            {config.rounds > 1 ? `Vuelta ${target.round} de ${config.rounds} · ` : ''}
            Ejercicio {(idx % (steps.length / config.rounds)) + 1} de {steps.length / config.rounds}
          </span>
        </div>
        <span style={{ width: 44 }} />
      </header>
      <div className="guided-progress" aria-hidden>
        <span style={{ width: `${((done.length + (phase === 'work' ? pct : 0)) / steps.length) * 100}%` }} />
      </div>
      <div className="guided-art">{ex && <ExerciseArt exercise={ex} size="fill" mode={reduceMotion || phase !== 'work' ? 'static' : 'animated'} label={`Demostración de ${ex.name}`} />}</div>
      <div className="guided-body">
        <p className="guided-phase" aria-live="polite">
          {label}
        </p>
        <h1 className="guided-name">{phase === 'rest' || phase === 'roundRest' ? `Siguiente: ${ex?.name ?? ''}` : ex?.name}</h1>
        <p className="guided-sub">
          {ex ? MUSCLES[ex.primaryMuscle] : ''}
          {target.reps && phase !== 'rest' ? ` · objetivo ${target.reps} reps${side ? ' por lado' : ''}` : side ? ' · cambia de lado a mitad' : ''}
        </p>
        <div className="guided-clock" role="timer" aria-label={`${label}: ${Math.ceil(left / 1000)} segundos`}>
          <svg viewBox="0 0 120 120" aria-hidden>
            <circle cx="60" cy="60" r="52" className="guided-ring-bg" />
            <circle cx="60" cy="60" r="52" className="guided-ring" strokeDasharray={`${Math.max(0, Math.min(1, 1 - pct)) * 326.7} 326.7`} />
          </svg>
          <span>{fmtSeconds(Math.ceil(left / 1000))}</span>
        </div>
        {next && phase === 'work' && (
          <div className="guided-next">
            <ExerciseArt exercise={next} size={44} />
            <span>
              Después: <strong>{next.name}</strong>
            </span>
          </div>
        )}
      </div>
      <footer className="guided-controls">
        <IconButton label="Ejercicio anterior" onClick={back} disabled={idx === 0 && phase !== 'rest'}>
          <SkipBack size={24} />
        </IconButton>
        <button type="button" className="guided-play" onClick={togglePause} aria-label={pausedLeft != null ? 'Reanudar' : 'Pausar'}>
          {pausedLeft != null ? <Play size={30} /> : <Pause size={30} />}
        </button>
        <IconButton
          label={phase === 'work' ? 'Hecho, siguiente' : 'Saltar'}
          onClick={() => {
            unlockAudio();
            advance(phase === 'work');
          }}
        >
          <SkipForward size={24} />
        </IconButton>
      </footer>
    </div>
  );
}

/** Tarjetas de las sesiones de movilidad (para Entrenar y el día de descanso). */
export function MobilitySessions() {
  const exMap = useExerciseMap();
  const active = useQuery(getActiveWorkout, ['workouts']);
  return (
    <div className="mob-grid">
      {MOBILITY_SESSIONS.map((s) => {
        const first = exMap.get(`ex-${s.items[0].id}`);
        return (
          <button
            key={s.id}
            type="button"
            className="mob-card"
            onClick={() => {
              unlockAudio();
              navigate(`/guided/mobility/${s.id}`);
            }}
            disabled={!!active}
            aria-label={`Empezar movilidad: ${s.name}`}
          >
            {first && <ExerciseArt exercise={first} size={64} />}
            <span className="mob-card-text">
              <strong>{s.name}</strong>
              <span>
                {sessionMinutes(s)} min · {s.items.length} ejercicios
              </span>
              <span className="mob-card-sum">{s.summary}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
