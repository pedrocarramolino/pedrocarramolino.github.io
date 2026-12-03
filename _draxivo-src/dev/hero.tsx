// Vista de una ilustración grande con sus tres fotogramas (sólo desarrollo).
import { createRoot } from 'react-dom/client';
import '../src/styles.css';
import { seedExercises } from '../src/db/seedExercises';
import { ExerciseArt, ExerciseSequence } from '../src/ui/ExerciseArt';
import { cuesFor } from '../src/data/catalog';

const params = new URLSearchParams(location.search);
if (params.get('theme')) document.documentElement.setAttribute('data-theme', params.get('theme')!);
const ex = seedExercises().find((e) => e.id === `ex-${params.get('id')}`)!;
createRoot(document.getElementById('root')!).render(
  <div style={{ background: 'var(--bg)', padding: 12, width: 876, color: 'var(--text)', font: '14px system-ui' }}>
    <b>{ex.name}</b>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
      <div className="ex-hero"><ExerciseArt exercise={ex} size="fill" pose="a" /></div>
      <div className="ex-hero"><ExerciseArt exercise={ex} size="fill" pose="b" /></div>
    </div>
    <div style={{ marginTop: 8 }}><ExerciseSequence exercise={ex} cues={cuesFor(ex)} /></div>
  </div>,
);
