import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useLocale } from '@/hooks/useLocale';
import { formatClock } from '@/lib/locale';
import { cn } from '@/lib/utils';

function playChime(): void {
  try {
    const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const now = context.currentTime;
    [880, 1174.66].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.18, now + index * 0.28 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.28 + 0.5);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now + index * 0.28);
      oscillator.stop(now + index * 0.28 + 0.55);
    });
    window.setTimeout(() => {
      void context.close().catch(() => undefined);
    }, 1400);
  } catch {
    // Audio is a progressive enhancement; the visual alert still fires.
  }
}

export interface StepTimerProps {
  seconds: number;
  stepNumber: number;
  className?: string;
}

/** Per-step cooking timer with pause/resume, reset and a gentle chime when finished. */
export function StepTimer({ seconds, stepNumber, className }: StepTimerProps) {
  const { t } = useLocale();
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const chimePlayed = useRef(false);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setRemaining((previous) => {
        if (previous <= 1) {
          setRunning(false);
          setDone(true);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (done && !chimePlayed.current) {
      chimePlayed.current = true;
      playChime();
    }
  }, [done]);

  const untouched = remaining === seconds && !running && !done;
  const progress = seconds > 0 ? 1 - remaining / seconds : 0;

  const reset = () => {
    chimePlayed.current = false;
    setRemaining(seconds);
    setRunning(false);
    setDone(false);
  };

  return (
    <div className={cn('mt-4 rounded-sm border border-line bg-ivory-50 px-4 py-3', className)}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-soft">
          <Timer className="h-4 w-4 text-burgundy" aria-hidden="true" />
          {t('recipe.timerLabel', { step: stepNumber })}
        </span>
        <span
          className={cn('ml-auto font-mono text-[22px] font-semibold tabular-nums leading-none tracking-tight', done ? 'text-burgundy' : 'text-ink')}
          role="timer"
          aria-live={done ? 'assertive' : 'off'}
        >
          {formatClock(remaining)}
        </span>
      </div>

      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-ivory-300" aria-hidden="true">
        <div
          className={cn('h-full rounded-full transition-[width] duration-500 ease-linear', done ? 'bg-burgundy' : 'bg-olive')}
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {done ? (
          <p className="text-[13px] font-medium text-burgundy" role="status">
            {t('recipe.timerDone')}
          </p>
        ) : untouched ? (
          <button
            type="button"
            onClick={() => setRunning(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-ink px-3 text-[13px] font-medium text-ivory-50 transition-colors hover:bg-ink-soft"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {t('recipe.startTimer')}
          </button>
        ) : running ? (
          <button
            type="button"
            onClick={() => setRunning(false)}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-line-strong px-3 text-[13px] font-medium text-ink transition-colors hover:border-ink"
          >
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            {t('recipe.pauseTimer')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setRunning(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-ink px-3 text-[13px] font-medium text-ivory-50 transition-colors hover:bg-ink-soft"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {t('recipe.resumeTimer')}
          </button>
        )}
        {!untouched || done ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t('recipe.resetTimer')}
          </button>
        ) : null}
      </div>
    </div>
  );
}
