// Planes de entrenamiento: la pestaña «Plan» de Entrenar y la ficha de cada plan.
import { useState } from 'react';
import { CalendarCheck, Dumbbell, House, Play, RotateCcw, Timer } from 'lucide-react';
import { useQuery } from '../app/hooks';
import { navigate } from '../app/router';
import { useSettings, useToast } from '../app/context';
import { PROGRAMS, PROGRAM_KIND, type Place, type Program } from '../data/programs';
import { LEVELS } from '../data/catalog';
import { activateProgram, deactivateProgram, defaultWeekdays, getActiveProgram, programById, programProgress, resumeProgram } from '../domain/programs';
import { fmtDate, relativeDay, WEEKDAYS, WEEKDAYS_ABBR } from '../lib/dates';
import { ExerciseArt } from '../ui/ExerciseArt';
import { Button, Card, Empty, List, Page, Progress, Row, Section, Segmented, cx, useConfirm } from '../ui/kit';
import { MobilitySessions } from './Guided';
import { useExerciseMap, useRoutines, useStartRoutine, useWorkouts } from './shared';

const BLOCK_LABEL = { warmup: 'Calentamiento', main: 'Principal', cooldown: 'Estiramientos' } as const;

function programMeta(p: Program) {
  return `${p.place === 'casa' ? 'En casa' : 'Gimnasio'} · ${LEVELS[p.level]} · ${p.daysPerWeek} días/sem · ${p.weeks} semanas`;
}

/** Pestaña «Plan»: el plan activo con su progreso o la lista de planes. */
export function PlanTab() {
  const ap = useQuery(getActiveProgram, ['meta', 'plan', 'routines']);
  const workouts = useWorkouts();
  const progress = useQuery(async () => (ap ? programProgress(ap, workouts ?? undefined) : null), ['meta', 'plan', 'workouts'], [ap, workouts]);
  const routines = useRoutines();
  const start = useStartRoutine();
  const confirm = useConfirm();
  const toast = useToast();
  const [place, setPlace] = useState<Place | 'todos'>('todos');
  const p = ap ? programById(ap.programId) : undefined;
  const list = PROGRAMS.filter((x) => place === 'todos' || x.place === place);
  const nextRoutine = progress?.next ? routines?.find((r) => r.id === progress.next!.routineId) : undefined;

  return (
    <>
      {ap?.active && p && progress ? (
        <Card className="plan-active">
          <div className="plan-active-head">
            <span className="tag tag-blue">Plan activo</span>
            <span className="small muted">
              Semana {progress.week} de {p.weeks}
            </span>
          </div>
          <h2 className="plan-active-title">{p.name}</h2>
          <p className="small muted">{programMeta(p)}</p>
          <Progress value={progress.total ? progress.done / progress.total : 0} label={`${progress.done} de ${progress.total} sesiones`} />
          <p className="small mt">
            {progress.done} de {progress.total} sesiones · {ap.weekdays.map((d) => WEEKDAYS_ABBR[d]).join(', ')}
          </p>
          {nextRoutine && progress.next ? (
            <div className="plan-next">
              <div>
                <span className="small muted">Siguiente · {relativeDay(progress.next.date)}</span>
                <strong>{nextRoutine.name}</strong>
              </div>
              <Button variant="primary" icon={<Play size={16} />} onClick={() => start(nextRoutine, progress.next!.id)}>
                Empezar
              </Button>
            </div>
          ) : (
            <p className="small muted mt">No quedan sesiones planificadas de este plan.</p>
          )}
          <div className="btn-row mt">
            <Button size="sm" onClick={() => navigate(`/programs/${p.id}`)}>
              Ver plan
            </Button>
            <Button
              size="sm"
              variant="plain"
              onClick={async () => {
                if (!(await confirm({ title: '¿Quitar el plan?', message: 'Se quitan sus próximas sesiones de la planificación. Sus rutinas se archivan y tu historial se conserva. Podrás retomarlo cuando quieras.', confirmLabel: 'Quitar plan' }))) return;
                await deactivateProgram();
                toast('Plan quitado. Puedes retomarlo desde aquí.');
              }}
            >
              Quitar plan
            </Button>
          </div>
        </Card>
      ) : ap && !ap.active && p ? (
        <div className="callout callout-neutral">
          <RotateCcw size={20} />
          <div style={{ flex: 1 }}>
            <strong>Quitaste «{p.name}»</strong>
            <div className="small muted">Sus rutinas y tu historial se han guardado.</div>
            <Button
              size="sm"
              variant="tinted"
              className="mt"
              onClick={async () => {
                await resumeProgram();
                toast('Plan retomado');
              }}
            >
              Retomar plan
            </Button>
          </div>
        </div>
      ) : null}

      <Section title="Planes de entrenamiento">
        <Segmented
          label="Lugar"
          value={place}
          onChange={setPlace}
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'gimnasio', label: 'Gimnasio' },
            { value: 'casa', label: 'En casa' },
          ]}
        />
        <div className="program-list mt">
          {list.map((x) => (
            <button key={x.id} type="button" className={cx('program-card', ap?.active && ap.programId === x.id && 'current')} onClick={() => navigate(`/programs/${x.id}`)}>
              <span className="program-card-icon">{x.kind === 'circuito' ? <Timer size={22} /> : x.place === 'casa' ? <House size={22} /> : <Dumbbell size={22} />}</span>
              <span className="program-card-text">
                <span className="program-card-kind">{PROGRAM_KIND[x.kind]}</span>
                <strong>{x.name}</strong>
                <span>{x.summary}</span>
                <span className="small muted">{programMeta(x)}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Movilidad para días de descanso" footer="Sesiones guiadas por tiempo. Se guardan en tu historial.">
        <MobilitySessions />
      </Section>
    </>
  );
}

/** Ficha de un plan: días, ejercicios y elección de días para empezarlo. */
export function ProgramDetail({ id }: { id: string }) {
  const p = programById(id);
  const { settings } = useSettings();
  const exMap = useExerciseMap();
  const ap = useQuery(getActiveProgram, ['meta']);
  const toast = useToast();
  const confirm = useConfirm();
  const [days, setDays] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);
  if (!p)
    return (
      <Page title="Plan" back="/train" backLabel="Entrenar">
        <Empty title="Plan no encontrado" />
      </Page>
    );
  const chosen = days ?? defaultWeekdays(p.daysPerWeek, settings.trainingDays);
  const isActive = ap?.active && ap.programId === p.id;
  const toggle = (d: number) => setDays(chosen.includes(d) ? chosen.filter((x) => x !== d) : [...chosen, d].sort());
  const begin = async () => {
    if (!chosen.length) return;
    if (ap?.active && !(await confirm({ title: 'Cambiar de plan', message: `Se quitará «${programById(ap.programId)?.name}» (sus rutinas se archivan, nada se borra) y empezará este.`, confirmLabel: 'Cambiar de plan' }))) return;
    setBusy(true);
    try {
      await activateProgram(p, chosen);
      toast(`Plan «${p.name}» activado`);
      navigate('/train?tab=plan');
    } catch (e) {
      toast((e as Error).message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Page title={p.name} large={false} back="/train?tab=plan" backLabel="Plan">
      <p className="muted">{p.description}</p>
      <div className="guide-tags">
        <span className="tag tag-blue">{PROGRAM_KIND[p.kind]}</span>
        <span className="tag">{p.place === 'casa' ? 'En casa' : 'Gimnasio'}</span>
        <span className="tag">{LEVELS[p.level]}</span>
        <span className="tag">{p.weeks} semanas</span>
        <span className="tag">{p.daysPerWeek} días por semana</span>
      </div>
      <p className="small muted mt">Material: {p.equipment}</p>
      {p.circuit && (
        <p className="callout mt">
          <Timer size={20} />
          <span>
            Circuito guiado: {p.circuit.rounds} vueltas, {p.circuit.workSec} s de trabajo y {p.circuit.restSec} s de descanso entre ejercicios
            {p.circuit.roundRestSec ? `, ${p.circuit.roundRestSec} s entre vueltas` : ''}.
          </span>
        </p>
      )}

      {p.days.map((d, i) => (
        <Section key={d.name} title={`Día ${i + 1} · ${d.name}`} footer={d.focus}>
          <List>
            {d.items.map(([eid, sets, reps, , block], k) => {
              const ex = exMap.get(`ex-${eid}`);
              if (!ex) return null;
              return (
                <Row
                  key={`${eid}-${k}`}
                  icon={<ExerciseArt exercise={ex} size={52} />}
                  title={ex.name}
                  subtitle={`${block && block !== 'main' ? `${BLOCK_LABEL[block]} · ` : ''}${p.circuit ? `${p.circuit.workSec} s` : `${sets} × ${reps.replace('s', ' s')}`}`}
                  onClick={() => navigate(`/exercises/${ex.id}`)}
                  chevron
                />
              );
            })}
          </List>
        </Section>
      ))}

      <Section title="¿Qué días entrenas?" footer={`Recomendado: ${p.daysPerWeek} días. Las sesiones se reparten en tu planificación semanal desde esta semana.`}>
        <div className="chips chips-wrap" role="group" aria-label="Días de entrenamiento">
          {WEEKDAYS.map((w, i) => (
            <button key={w} type="button" className={cx('chip', chosen.includes(i) && 'active')} aria-pressed={chosen.includes(i)} onClick={() => toggle(i)}>
              {w[0].toUpperCase() + w.slice(1)}
            </button>
          ))}
        </div>
      </Section>
      <div className="mt-lg">
        <Button variant="primary" size="lg" block icon={<CalendarCheck size={20} />} onClick={begin} disabled={busy || !chosen.length}>
          {isActive ? 'Volver a empezar este plan' : 'Empezar este plan'}
        </Button>
        {isActive && ap && <p className="small muted mt">Activo desde el {fmtDate(ap.startWeek)}.</p>}
      </div>
    </Page>
  );
}
