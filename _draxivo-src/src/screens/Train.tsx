// Entrenar: «Tu semana» (hoy y los próximos días), «Tu biblioteca» (rutinas propias) y «Plan».
import { CalendarDays, Check, History as HistoryIcon, ListChecks, Play, Plus, Timer, WandSparkles } from 'lucide-react';
import { useQuery } from '../app/hooks';
import { navigate, useRoute } from '../app/router';
import { getActiveWorkout, listPlan } from '../db/repo';
import { addDays, fmtMinutes, relativeDay, today, weekStart, WEEKDAYS_ABBR } from '../lib/dates';
import { Button, Empty, List, Page, Row, Section, Segmented, cx } from '../ui/kit';
import { useRoutines, useStartRoutine, useStartWorkout, useWorkouts } from './shared';
import { useSettings } from '../app/context';
import { estimateRoutineMinutes } from '../db/repo';
import { MobilitySessions } from './Guided';
import { PlanTab } from './Programs';

type Tab = 'week' | 'library' | 'plan';

export function Train() {
  const { query } = useRoute();
  const tab = (['week', 'library', 'plan'].includes(query.get('tab') ?? '') ? query.get('tab') : 'week') as Tab;
  const active = useQuery(getActiveWorkout, ['workouts']);
  const start = useStartWorkout();
  return (
    <Page title="Entrenar">
      {active ? (
        <div className="callout">
          <Play size={20} />
          <div style={{ flex: 1 }}>
            <strong>{active.name} en curso</strong>
            <div className="btn-row mt">
              <Button size="sm" variant="primary" onClick={() => navigate('/workout')}>
                Continuar entrenamiento
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <Button variant="primary" size="lg" block icon={<Plus size={20} />} onClick={() => start(null)}>
          Entrenamiento libre
        </Button>
      )}
      <div className="mt" />
      <Segmented
        label="Sección"
        value={tab}
        onChange={(t) => navigate(`/train?tab=${t}`, { replace: true })}
        options={[
          { value: 'week', label: 'Tu semana' },
          { value: 'library', label: 'Tu biblioteca' },
          { value: 'plan', label: 'Plan' },
        ]}
      />
      {tab === 'week' && <WeekTab />}
      {tab === 'library' && <LibraryTab />}
      {tab === 'plan' && <PlanTab />}
    </Page>
  );
}

function WeekTab() {
  const routines = useRoutines();
  const workouts = useWorkouts();
  const plan = useQuery(listPlan, ['plan']);
  const startRoutine = useStartRoutine();
  const t = today();
  const ws = weekStart(t);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const todays = (plan ?? []).filter((p) => p.date === t);
  const restToday = todays.some((p) => p.kind === 'rest') || !todays.length;

  return (
    <>
      <div className="week-strip" role="list" aria-label="Esta semana">
        {days.map((d, i) => {
          const planned = (plan ?? []).filter((p) => p.date === d && p.kind === 'routine');
          const done = (workouts ?? []).filter((w) => w.date === d && w.status === 'completed');
          return (
            <div key={d} role="listitem" className={cx('week-day', d === t && 'today', done.length > 0 && 'done', planned.length > 0 && !done.length && 'planned')} aria-label={`${WEEKDAYS_ABBR[i]}: ${done.length ? 'entrenado' : planned.length ? 'planificado' : 'libre'}`}>
              <span>{WEEKDAYS_ABBR[i]}</span>
              <span className="week-dot">{done.length ? <Check size={14} strokeWidth={3} /> : planned.length ? '•' : ''}</span>
            </div>
          );
        })}
      </div>

      <Section title="Hoy" action={<button className="link" onClick={() => navigate('/plan')}>Planificar</button>}>
        {todays.filter((p) => p.kind === 'routine').length ? (
          <List>
            {todays.map((p) => {
              if (p.kind === 'rest') return <Row key={p.id} title="Día de descanso" subtitle={p.note || undefined} />;
              const r = routines?.find((x) => x.id === p.routineId);
              const done = workouts?.some((w) => w.date === t && w.routineId === p.routineId);
              return (
                <Row key={p.id} title={r?.name ?? 'Rutina eliminada'} subtitle={done ? 'Completada' : `${r?.circuit ? 'Circuito guiado · ' : ''}${p.note || 'Pendiente'}`}>
                  {r && !done && (
                    <Button size="sm" variant="tinted" icon={r.circuit ? <Timer size={16} /> : <Play size={16} />} onClick={() => startRoutine(r, p.id)} aria-label={`Empezar ${r.name}`}>
                      Empezar
                    </Button>
                  )}
                </Row>
              );
            })}
          </List>
        ) : (
          <Empty icon={<CalendarDays size={24} />} title={todays.length ? 'Día de descanso' : 'Nada planificado para hoy'} text="Elige un plan, planifica tu semana o haz una sesión de movilidad." action={<Button variant="tinted" onClick={() => navigate('/train?tab=plan', { replace: true })}>Ver planes</Button>} />
        )}
      </Section>

      <NextDays days={days.filter((d) => d > t)} />

      <Section title={restToday ? 'Movilidad para hoy' : 'Movilidad para días de descanso'}>
        <MobilitySessions />
      </Section>
    </>
  );
}

function NextDays({ days }: { days: string[] }) {
  const plan = useQuery(listPlan, ['plan']);
  const routines = useRoutines();
  const upcoming = (plan ?? []).filter((p) => days.includes(p.date) && p.kind === 'routine');
  if (!upcoming.length) return null;
  return (
    <Section title="Próximos días">
      <List>
        {upcoming.map((p) => {
          const r = routines?.find((x) => x.id === p.routineId);
          return <Row key={p.id} title={r?.name ?? 'Rutina eliminada'} subtitle={relativeDay(p.date)} onClick={r ? () => navigate(`/routines/${r.id}`) : undefined} chevron={!!r} />;
        })}
      </List>
    </Section>
  );
}

function LibraryTab() {
  const { settings } = useSettings();
  const routines = useRoutines();
  const workouts = useWorkouts();
  const startRoutine = useStartRoutine();
  const usable = (routines ?? []).filter((r) => !r.archived && !r.isTemplate);
  const lastUse = (id: string) => workouts?.find((w) => w.routineId === id);
  return (
    <>
      <Section title="Tus rutinas" action={<button className="link" onClick={() => navigate('/routines')}>Gestionar</button>}>
        {usable.length ? (
          <List>
            {usable.map((r) => {
              const lu = lastUse(r.id);
              return (
                <Row
                  key={r.id}
                  title={r.name}
                  subtitle={`${r.circuit ? 'Circuito · ' : ''}${r.exercises.length} ejercicios · ~${fmtMinutes(r.estimatedMin ?? estimateRoutineMinutes(r, settings.defaultRestSec))}${lu ? ` · última vez ${relativeDay(lu.date).toLowerCase()}` : ''}`}
                  chevron={false}
                >
                  <Button size="sm" variant="tinted" icon={r.circuit ? <Timer size={16} /> : <Play size={16} />} onClick={() => startRoutine(r)} aria-label={`Empezar ${r.name}`}>
                    Empezar
                  </Button>
                </Row>
              );
            })}
          </List>
        ) : (
          <Empty icon={<ListChecks size={24} />} title="Sin rutinas" text="Crea una rutina, genera una o empieza un plan." action={<Button variant="tinted" onClick={() => navigate('/routines/new')}>Crear rutina</Button>} />
        )}
      </Section>
      <Section>
        <List>
          <Row icon={<WandSparkles size={20} />} title="Generar rutina" subtitle="Según músculos, tiempo y material" onClick={() => navigate('/routines/generate')} />
          <Row icon={<CalendarDays size={20} />} title="Planificación semanal" onClick={() => navigate('/plan')} />
          <Row icon={<HistoryIcon size={20} />} title="Historial de entrenamientos" onClick={() => navigate('/history')} />
          <Row icon={<ListChecks size={20} />} title="Biblioteca de ejercicios" onClick={() => navigate('/exercises')} />
        </List>
      </Section>
    </>
  );
}
