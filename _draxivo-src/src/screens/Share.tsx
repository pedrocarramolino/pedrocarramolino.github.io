// Compartir una rutina (hoja con el enlace) y añadir una rutina recibida (pantalla #/share).
import { useMemo, useState } from 'react';
import { Copy, MessageCircle, Plus, Share2 } from 'lucide-react';
import type { Routine } from '../db/types';
import { useRoute } from '../app/router';
import { navigate } from '../app/router';
import { useToast } from '../app/context';
import { listExercises, saveExercise, saveRoutine } from '../db/repo';
import { decodeRoutine, encodeRoutine, routineFromShared, shareUrl } from '../domain/share';
import { catalogEntry } from '../data/catalog';
import { MUSCLES } from '../lib/labels';
import { ExerciseArt } from '../ui/ExerciseArt';
import { Button, Empty, List, Page, Row, Section, Sheet } from '../ui/kit';
import { useExerciseMap } from './shared';

export function ShareRoutineSheet({ routine, onClose }: { routine: Routine | null; onClose: () => void }) {
  const exMap = useExerciseMap();
  const toast = useToast();
  const url = useMemo(() => (routine ? shareUrl(encodeRoutine(routine, exMap)) : ''), [routine, exMap]);
  const text = routine ? `Te paso mi rutina «${routine.name}» de DRAXIVO. Ábrela para añadirla con un toque:` : '';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast('Enlace copiado');
    } catch {
      toast('No se pudo copiar. Mantén pulsado el enlace para copiarlo.', { tone: 'error' });
    }
  };
  const nativeShare = async () => {
    try {
      await navigator.share({ title: routine?.name, text, url });
    } catch {
      /* cancelado */
    }
  };
  return (
    <Sheet open={!!routine} onClose={onClose} title="Compartir rutina">
      {routine && (
        <>
          <p className="muted">
            Quien abra el enlace verá <strong>{routine.name}</strong> y podrá añadirla a sus rutinas con un toque. La rutina va dentro del propio enlace: no se sube a ningún servidor.
          </p>
          <div className="share-link" aria-label="Enlace para compartir">
            {url}
          </div>
          <div className="stack gap-sm mt">
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <Button variant="primary" block icon={<Share2 size={18} />} onClick={nativeShare}>
                Compartir…
              </Button>
            )}
            <Button block icon={<MessageCircle size={18} />} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener')}>
              Enviar por WhatsApp
            </Button>
            <Button block icon={<Copy size={18} />} onClick={copy}>
              Copiar enlace
            </Button>
          </div>
          <p className="small muted mt">No incluye tus notas personales ni tu historial.</p>
        </>
      )}
    </Sheet>
  );
}

export function ShareImportScreen() {
  const { query } = useRoute();
  const exMap = useExerciseMap();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const code = query.get('r') ?? '';
  const parsed = useMemo(() => {
    try {
      return { data: decodeRoutine(code), error: null };
    } catch (e) {
      return { data: null, error: (e as Error).message };
    }
  }, [code]);
  if (!parsed.data)
    return (
      <Page title="Rutina compartida" back="/routines" backLabel="Rutinas">
        <Empty title="No se puede abrir la rutina" text={parsed.error ?? ''} />
      </Page>
    );
  const s = parsed.data;
  const add = async () => {
    setBusy(true);
    try {
      const all = await listExercises(true);
      const { routine, missing } = await routineFromShared(s, all, (d) =>
        saveExercise({ name: d.n, primaryMuscle: d.m, secondaryMuscles: [], equipment: d.q, movement: d.v, tracking: d.t, instructions: '', notes: 'Añadido desde una rutina compartida.', custom: true, archived: false }),
      );
      const saved = await saveRoutine(routine);
      toast(missing ? `Rutina añadida (${missing} ejercicios no disponibles)` : 'Rutina añadida a tus rutinas');
      navigate(`/routines/${saved.id}`, { replace: true });
    } catch (e) {
      toast((e as Error).message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Page title="Rutina compartida" back="/routines" backLabel="Rutinas" subtitle={`${s.e.length} ejercicios${s.c ? ' · circuito guiado' : ''}`}>
      <h2 className="guide-title">{s.n}</h2>
      {s.d && <p className="muted">{s.d}</p>}
      <div className="mt">
        <Button variant="primary" size="lg" block icon={<Plus size={20} />} onClick={add} disabled={busy}>
          Añadir a mis rutinas
        </Button>
      </div>
      <Section title="Ejercicios">
        <List>
          {s.e.map((x, i) => {
            const ex = exMap.get(`ex-${x.i}`);
            const name = ex?.name ?? x.x?.n ?? 'Ejercicio no disponible';
            const sets = x.s.length;
            const first = x.s[0];
            const reps = first ? (first[4] ? `${first[4]} s` : `${first[1] ?? '?'}${first[2] && first[2] !== first[1] ? `–${first[2]}` : ''} reps${catalogEntry(x.i)?.perSide ? ' por lado' : ''}`) : '';
            return (
              <Row
                key={i}
                icon={<ExerciseArt exercise={ex ?? { id: x.i, equipment: x.x?.q ?? 'otros', movement: x.x?.v ?? 'compuesto', primaryMuscle: x.x?.m ?? 'cuerpo_completo' }} size={52} />}
                title={name}
                subtitle={`${ex ? MUSCLES[ex.primaryMuscle] : x.x ? `${MUSCLES[x.x.m]} · personalizado` : ''} · ${sets} × ${reps}`}
              />
            );
          })}
        </List>
      </Section>
    </Page>
  );
}
