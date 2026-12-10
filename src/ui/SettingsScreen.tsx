import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { readData, toCsv } from '../domain/data';
import { dayKey } from '../domain/dates';
import { NAG_EVENING } from '../domain/lines';
import { fill, pick, typeset } from '../domain/text';
import type { ExerciseType, ReminderSettings } from '../domain/types';
import { exportTextFile } from '../native/files';
import {
  reminderPermission,
  remindersSupported,
  requestReminderPermission,
  sendTestReminder,
  type ReminderPermission,
} from '../native/notifications';
import { newId, useData, useStore } from '../store/store';

/** Makes spreadsheets read the accents of a CSV file as UTF-8. */
const UTF8_BOM = String.fromCharCode(0xfeff);

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
}

function Toggle({ checked, onChange, label, hint }: ToggleProps) {
  return (
    <label className="setting">
      <span className="setting-text">
        <span className="setting-label">{label}</span>
        {hint && <span className="hint">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

function RemindersSection() {
  const data = useData();
  const setReminders = useStore((store) => store.setReminders);
  const reminders = data.settings.reminders;
  const [permission, setPermission] = useState<ReminderPermission | null>(null);
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    void reminderPermission().then(setPermission);
  }, []);

  const update = (change: Partial<ReminderSettings>) => setReminders({ ...reminders, ...change });
  const updateSlot = (index: number, change: Partial<ReminderSettings['slots'][number]>) =>
    update({
      slots: reminders.slots.map((slot, i) => (i === index ? { ...slot, ...change } : slot)),
    });

  const allow = async () => {
    const result = await requestReminderPermission();
    setPermission(result);
    if (result === 'granted') setReminders(reminders);
  };

  const test = async () => {
    const nag = pick(NAG_EVENING, Math.random);
    await sendTestReminder({
      title: typeset(fill(nag.title, { heure: 'Test' })),
      body: typeset(nag.body),
    });
    setTestSent(true);
    window.setTimeout(() => setTestSent(false), 6000);
  };

  return (
    <section>
      <h2 className="section-title">Rappels culpabilisants</h2>
      <div className="card settings-card">
        <Toggle
          checked={reminders.enabled}
          onChange={(enabled) => update({ enabled })}
          label="Rappels activés"
          hint="Une notification si aucune séance n’est enregistrée à l’heure dite."
        />
        {reminders.slots.map((slot, index) => (
          <div className="setting" key={index}>
            <label className="setting-text">
              <span className="setting-label">
                {index === 0 ? 'Premier rappel' : 'Second rappel'}
              </span>
              <input
                type="time"
                className="text-input time-input"
                value={slot.time}
                disabled={!reminders.enabled || !slot.enabled}
                onChange={(event) =>
                  event.target.value && updateSlot(index, { time: event.target.value })
                }
              />
            </label>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={slot.enabled}
              disabled={!reminders.enabled}
              onChange={(event) => updateSlot(index, { enabled: event.target.checked })}
              aria-label={index === 0 ? 'Activer le premier rappel' : 'Activer le second rappel'}
            />
          </div>
        ))}
        <Toggle
          checked={reminders.strict}
          onChange={(strict) => update({ strict })}
          label="Mode exigeant"
          hint="Chaque rappel réclame une séance depuis le rappel précédent, et plus seulement une séance dans la journée."
        />

        {permission === 'unsupported' && (
          <p className="notice">
            Les rappels ne fonctionnent que dans l’application installée sur le téléphone.
          </p>
        )}
        {permission === 'prompt' && (
          <button type="button" className="button button-secondary button-wide" onClick={allow}>
            Autoriser les notifications
          </button>
        )}
        {permission === 'denied' && (
          <p className="notice">
            Les notifications sont bloquées : autorise-les dans les réglages Android de
            l’application.
          </p>
        )}
        {permission === 'granted' && (
          <button
            type="button"
            className="button button-secondary button-wide"
            onClick={test}
            disabled={testSent}
          >
            {testSent ? 'Rappel envoyé, il arrive dans 5 secondes' : 'Tester un rappel'}
          </button>
        )}
      </div>
    </section>
  );
}

function ExerciseEditor({ exercise }: { exercise: ExerciseType }) {
  const saveExercise = useStore((store) => store.saveExercise);
  const [label, setLabel] = useState(exercise.label);
  const [emoji, setEmoji] = useState(exercise.emoji);

  const save = () => {
    const next = {
      ...exercise,
      label: label.trim() || exercise.label,
      emoji: emoji.trim() || exercise.emoji,
    };
    setLabel(next.label);
    setEmoji(next.emoji);
    if (next.label !== exercise.label || next.emoji !== exercise.emoji) saveExercise(next);
  };

  return (
    <div className={exercise.archived ? 'exercise exercise-archived' : 'exercise'}>
      <input
        className="text-input emoji-input"
        value={emoji}
        onChange={(event) => setEmoji(event.target.value)}
        onBlur={save}
        aria-label={`Emoji de ${exercise.label}`}
        maxLength={8}
      />
      <input
        className="text-input"
        value={label}
        onChange={(event) => setLabel(event.target.value)}
        onBlur={save}
        aria-label="Nom de l’exercice"
        maxLength={40}
      />
      <button
        type="button"
        className="link-button"
        onClick={() => saveExercise({ ...exercise, archived: !exercise.archived })}
      >
        {exercise.archived ? 'Réactiver' : 'Masquer'}
      </button>
    </div>
  );
}

function ExercisesSection() {
  const data = useData();
  const saveExercise = useStore((store) => store.saveExercise);
  const [label, setLabel] = useState('');

  const add = () => {
    if (label.trim() === '') return;
    saveExercise({ id: newId(), label: label.trim(), emoji: '🐸' });
    setLabel('');
  };

  return (
    <section>
      <h2 className="section-title">Types d’exercice</h2>
      <div className="card settings-card">
        {data.exercises.map((exercise) => (
          <ExerciseEditor key={exercise.id} exercise={exercise} />
        ))}
        <form
          className="exercise"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <input
            className="text-input"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Nouvel exercice…"
            aria-label="Nom du nouvel exercice"
            maxLength={40}
          />
          <button type="submit" className="button button-secondary" disabled={label.trim() === ''}>
            Ajouter
          </button>
        </form>
        <p className="hint">
          Un exercice masqué n’est plus proposé, mais ses séances passées restent dans l’historique.
        </p>
      </div>
    </section>
  );
}

function DataSection() {
  const data = useData();
  const replaceData = useStore((store) => store.replaceData);
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  /** Exports a file named after today's date. */
  const exportFile = async (extension: string, content: string, mime: string) => {
    try {
      await exportTextFile(`genouille-${dayKey(new Date())}.${extension}`, content, mime);
    } catch (error) {
      console.warn(error);
      setStatus('L’export a échoué.');
    }
  };

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const imported = readData(JSON.parse(await file.text()), new Date());
      if (!imported) return setStatus('Ce fichier n’est pas une sauvegarde Genouille.');
      const count = imported.sessions.length;
      const message = `Remplacer les ${data.sessions.length} séances actuelles par les ${count} séances de la sauvegarde ?`;
      if (!window.confirm(message)) return;
      replaceData(imported);
      setStatus(`Sauvegarde restaurée : ${count} séances.`);
    } catch {
      setStatus('Ce fichier est illisible.');
    }
  };

  return (
    <section>
      <h2 className="section-title">Données</h2>
      <div className="card settings-card">
        <p className="hint">
          Tout reste sur ce téléphone, rien n’est envoyé ailleurs. Fais une sauvegarde de temps en
          temps, ou un export pour ton kiné.
        </p>
        <button
          type="button"
          className="button button-secondary button-wide"
          onClick={() => exportFile('json', JSON.stringify(data, null, 2), 'application/json')}
        >
          Sauvegarder mes données
        </button>
        <button
          type="button"
          className="button button-secondary button-wide"
          onClick={() => exportFile('csv', UTF8_BOM + toCsv(data), 'text/csv')}
        >
          Exporter en tableur (CSV)
        </button>
        <button
          type="button"
          className="button button-secondary button-wide"
          onClick={() => fileInput.current?.click()}
        >
          Restaurer une sauvegarde
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          onChange={importFile}
          tabIndex={-1}
          aria-hidden="true"
        />
        {status && (
          <p className="notice" role="status">
            {status}
          </p>
        )}
      </div>
    </section>
  );
}

export function SettingsScreen() {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Réglages</h1>
      </header>
      <RemindersSection />
      <ExercisesSection />
      <DataSection />
      <p className="about">
        Genouille {__APP_VERSION__}
        {!remindersSupported() && ' · aperçu navigateur'}
      </p>
    </div>
  );
}
