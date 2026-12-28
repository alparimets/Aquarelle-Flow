import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { ArchetypeId } from '../illustrations/types';
import { techniquesForStep } from '../data/techniques';
import { Timebox, phaseAt, totalMinutes } from '../data/studies';
import TechniqueChip from './TechniqueChip';

interface Props {
  timebox: Timebox;
  archetype: ArchetypeId;
  currentStep: number;
  onStep: (step: number) => void;
}

function clock(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** A calm session timer: no sounds, no flashing; it can move the step guide along with each phase. */
export default function StudyTimer({ timebox, archetype, currentStep, onStep }: Props) {
  const [running, setRunning] = useState(false);
  const [banked, setBanked] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [follow, setFollow] = useState(true);
  const elapsed = banked + (running ? now - startedAt : 0);
  const open = timebox.phases.length === 0;
  const { index, remainingMs, done } = phaseAt(timebox, elapsed);
  const total = totalMinutes(timebox) * 60_000;
  const lastIndex = useRef(-1);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (done && running) {
      setBanked(total);
      setRunning(false);
    }
  }, [done, running, total]);

  // Move the step guide when a new phase starts, if the painter wants to follow along.
  useEffect(() => {
    if (!running || open || index === lastIndex.current) return;
    lastIndex.current = index;
    if (follow) onStep(timebox.phases[index].step);
  }, [running, open, index, follow, onStep, timebox]);

  const start = () => {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setRunning(true);
  };
  const pause = () => {
    setBanked(elapsed);
    setRunning(false);
  };
  const reset = () => {
    setRunning(false);
    setBanked(0);
    lastIndex.current = -1;
  };

  const started = elapsed > 0 || running;
  const phase = timebox.phases[index];
  const status = open
    ? started
      ? `Painting for ${clock(elapsed)}`
      : 'Take as long as you like.'
    : done
      ? "Time's up. Put the brush down: that's your study."
      : started
        ? `${phase.title} · ${clock(remainingMs)} left`
        : `${totalMinutes(timebox)} minutes in ${timebox.phases.length} parts.`;
  const button = 'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300';

  return (
    <div className="rounded-2xl border border-paper-edge bg-white/70 p-4">
      <div className="flex flex-wrap items-center gap-3">
        {running ? (
          <button type="button" onClick={pause} className={`${button} border border-ink/30 bg-white hover:border-ink`}>
            <Pause size={15} aria-hidden /> Pause
          </button>
        ) : (
          <button type="button" onClick={start} disabled={done} className={`${button} bg-sap-dark text-white hover:bg-ink disabled:opacity-40`}>
            <Play size={15} aria-hidden /> {started ? 'Resume' : 'Start session'}
          </button>
        )}
        {started && (
          <button type="button" onClick={reset} className={`${button} text-ink-soft hover:text-ink`}>
            <RotateCcw size={15} aria-hidden /> Reset
          </button>
        )}
        <p className="text-sm" role="timer" aria-live="off">
          {status}
        </p>
        {!open && (
          <label className="ml-auto flex items-center gap-2 text-xs text-ink-soft">
            <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} className="h-3.5 w-3.5 accent-sap-dark" />
            Move the steps along with the timer
          </label>
        )}
      </div>

      {!open && (
        <>
          <div className="mt-3 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
            {timebox.phases.map((p, i) => {
              const startMs = timebox.phases.slice(0, i).reduce((n, q) => n + q.minutes * 60_000, 0);
              const fillPct = Math.min(100, Math.max(0, ((elapsed - startMs) / (p.minutes * 60_000)) * 100));
              return (
                <span key={i} className="relative h-full bg-paper-edge" style={{ flex: p.minutes }}>
                  <span className="absolute inset-y-0 left-0 bg-sap transition-[width] duration-1000 ease-linear" style={{ width: `${fillPct}%` }} />
                </span>
              );
            })}
          </div>
          <ol className="mt-3 space-y-2">
            {timebox.phases.map((p, i) => {
              const active = started && !done && i === index;
              const techniques = techniquesForStep(archetype, p.step - 1);
              return (
                <li key={i} className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-1 ${active ? 'bg-sap/10' : ''}`}>
                  <span className="w-10 shrink-0 font-mono text-xs text-ink-soft">{p.minutes} min</span>
                  <button
                    type="button"
                    onClick={() => onStep(p.step)}
                    aria-current={currentStep === p.step ? 'step' : undefined}
                    className={`text-left text-sm underline-offset-2 hover:underline ${active ? 'font-semibold' : ''}`}
                  >
                    {p.title}
                  </button>
                  <span className="flex flex-wrap gap-1">
                    {techniques.map((t) => (
                      <TechniqueChip key={t.id} technique={t} />
                    ))}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="sr-only" aria-live="polite">
            {started && !done ? `Now: ${phase.title}` : done ? 'Session finished' : ''}
          </p>
        </>
      )}
    </div>
  );
}
