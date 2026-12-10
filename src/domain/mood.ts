import { dayKey, daysBetween } from './dates';
import { sessionsOnDay } from './stats';
import { fill, typeset } from './text';
import type { Session } from './types';

export type Mood = 'happy' | 'waiting' | 'sulking' | 'party';

export interface FrogState {
  mood: Mood;
  /** What Genouille says on the home screen. */
  line: string;
}

const NEVER_STARTED = [
  'Coâ ! Moi, c’est Genouille. Enregistre ta première séance et je sors les confettis.',
];

const DONE = [
  'Séance faite. Je suis une grenouille comblée.',
  'Ton genou a eu sa dose aujourd’hui. Une autre ? Je ne dis pas non.',
  'Aujourd’hui, c’est coché. Je coasse de contentement.',
  'Rien à redire. Je cherche, mais non : rien à redire.',
  'Bien joué aujourd’hui. Je garde les reproches pour une autre fois.',
  'Le nénuphar est calme, ton genou a travaillé. Tout est à sa place.',
];

const MORNING = [
  'Bonjour ! Ton genou est réveillé, lui ?',
  'La journée commence. Ton genou attend son tour.',
  'Pas encore de séance aujourd’hui. Je patiente. Pour l’instant.',
  'Nouveau jour, même genou. On s’y met quand tu veux. Enfin, bientôt.',
];

const AFTERNOON = [
  'Midi est passé et toujours rien. Je coasse en silence.',
  'Je regarde l’heure. Puis ton genou. Puis l’heure.',
  'Toujours pas de séance aujourd’hui. Je note, je note.',
  'Le soleil descend, ton genou attend. Simple constat.',
];

const EVENING = [
  'Il est tard, mais pas trop tard. Dix minutes ?',
  'La journée s’achève sans exercice. Dis-moi que tu vas arranger ça.',
  'Je n’irai pas me coucher avant toi. Enfin si, mais déçue.',
  'Dernière ligne droite pour sauver cette journée.',
];

const ABSENT = [
  '{n} jours sans séance. Je ne dis rien. Mon regard dit tout.',
  'Ça fait {n} jours. Le nénuphar est bien silencieux sans toi.',
  '{n} jours que ton genou t’attend. Moi aussi, mais lui surtout.',
];

/** A stable pick for a given day: the line must not change at every render. */
function pickForDay<T>(items: readonly T[], day: string, salt: number): T {
  let hash = salt;
  for (const char of day) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return items[hash % items.length]!;
}

/** Genouille's mood on the home screen: content after a session, sulking without. */
export function frogState(sessions: Session[], now: Date): FrogState {
  const key = dayKey(now);
  const say = (mood: Mood, bank: readonly string[], values: Record<string, number> = {}) => ({
    mood,
    line: typeset(fill(pickForDay(bank, key, sessions.length), values)),
  });

  if (sessions.length === 0) return say('waiting', NEVER_STARTED);
  if (sessionsOnDay(sessions, now).length > 0) return say('happy', DONE);

  const last = Math.max(...sessions.map((session) => new Date(session.at).getTime()));
  const idle = daysBetween(new Date(last), now);
  if (idle >= 3) return say('sulking', ABSENT, { n: idle });

  const hour = now.getHours();
  if (hour < 12) return say('waiting', MORNING);
  if (hour < 20) return say('sulking', AFTERNOON);
  return say('sulking', EVENING);
}
