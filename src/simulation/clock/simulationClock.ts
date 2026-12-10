export type ClockStatus = 'idle' | 'playing' | 'paused' | 'completed';

export interface TimeSegment {
  animationStartMs: number;
  animationEndMs: number;
  simulatedStartMs: number;
  simulatedEndMs: number;
  stepIndex: number;
}

export interface SimulationClockConfig {
  totalAnimationDurationMs: number;
  totalSimulatedDurationMs: number;
  totalSteps?: number;
  initialSpeed?: number;
  segments?: TimeSegment[];
}

export interface ClockSnapshot {
  status: ClockStatus;
  playbackSpeed: number;
  animationTimeMs: number;
  simulatedTimeMs: number;
  totalAnimationDurationMs: number;
  totalSimulatedDurationMs: number;
  progress: number;
  currentStepIndex: number;
  totalSteps: number;
}

export const MIN_PLAYBACK_SPEED = 0.25;
export const MAX_PLAYBACK_SPEED = 4;

export function clampPlaybackSpeed(speed: number): number {
  if (!Number.isFinite(speed)) {
    return 1;
  }
  return Math.min(MAX_PLAYBACK_SPEED, Math.max(MIN_PLAYBACK_SPEED, speed));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Maintains two independent clocks per SPEC.md:
 * - animationTimeMs: playback timeline cursor in the UI / 3D world
 * - simulatedTimeMs: illustrative simulated network elapsed time
 */
export class SimulationClock {
  private status: ClockStatus = 'idle';
  private playbackSpeed: number;
  private animationTimeMs = 0;
  private simulatedTimeMs = 0;
  private readonly totalAnimationDurationMs: number;
  private readonly totalSimulatedDurationMs: number;
  private readonly totalSteps: number;
  private readonly segments: TimeSegment[];

  constructor(config: SimulationClockConfig) {
    this.totalAnimationDurationMs = Math.max(1, config.totalAnimationDurationMs);
    this.totalSimulatedDurationMs = Math.max(0, config.totalSimulatedDurationMs);
    this.totalSteps = Math.max(1, config.totalSteps ?? 1);
    this.playbackSpeed = clampPlaybackSpeed(config.initialSpeed ?? 1);
    this.segments = config.segments ? [...config.segments] : [];
    this.syncSimulatedTime();
  }

  play(): ClockSnapshot {
    if (this.status === 'completed') {
      this.animationTimeMs = 0;
      this.syncSimulatedTime();
    }
    this.status = 'playing';
    return this.getSnapshot();
  }

  pause(): ClockSnapshot {
    if (this.status === 'playing') {
      this.status = 'paused';
    }
    return this.getSnapshot();
  }

  restart(): ClockSnapshot {
    this.animationTimeMs = 0;
    this.syncSimulatedTime();
    this.status = 'idle';
    return this.getSnapshot();
  }

  setSpeed(speed: number): ClockSnapshot {
    this.playbackSpeed = clampPlaybackSpeed(speed);
    return this.getSnapshot();
  }

  seek(animationTimeMs: number): ClockSnapshot {
    this.animationTimeMs = clamp(animationTimeMs, 0, this.totalAnimationDurationMs);
    this.syncSimulatedTime();
    if (this.animationTimeMs >= this.totalAnimationDurationMs) {
      this.status = 'completed';
    } else if (this.status === 'completed') {
      this.status = 'paused';
    }
    return this.getSnapshot();
  }

  tick(deltaRealMs: number): ClockSnapshot {
    if (this.status !== 'playing' || deltaRealMs <= 0) {
      return this.getSnapshot();
    }
    const nextAnimTime = this.animationTimeMs + deltaRealMs * this.playbackSpeed;
    if (nextAnimTime >= this.totalAnimationDurationMs) {
      this.animationTimeMs = this.totalAnimationDurationMs;
      this.syncSimulatedTime();
      this.status = 'completed';
    } else {
      this.animationTimeMs = nextAnimTime;
      this.syncSimulatedTime();
    }
    return this.getSnapshot();
  }

  stepForward(): ClockSnapshot {
    const nextStep = Math.min(this.totalSteps - 1, this.getCurrentStepIndex() + 1);
    return this.seekToStep(nextStep);
  }

  stepBackward(): ClockSnapshot {
    const prevStep = Math.max(0, this.getCurrentStepIndex() - 1);
    return this.seekToStep(prevStep);
  }

  seekToStep(stepIndex: number): ClockSnapshot {
    const clampedStep = clamp(Math.floor(stepIndex), 0, this.totalSteps - 1);
    if (this.segments.length > 0) {
      const seg = this.segments.find((s) => s.stepIndex === clampedStep);
      if (seg) {
        this.status = this.status === 'playing' ? 'playing' : 'paused';
        return this.seek(seg.animationStartMs);
      }
    }
    const stepDuration = this.totalAnimationDurationMs / this.totalSteps;
    if (this.status === 'idle' && clampedStep > 0) {
      this.status = 'paused';
    }
    return this.seek(clampedStep * stepDuration);
  }

  getSnapshot(): ClockSnapshot {
    return {
      status: this.status,
      playbackSpeed: this.playbackSpeed,
      animationTimeMs: this.animationTimeMs,
      simulatedTimeMs: this.simulatedTimeMs,
      totalAnimationDurationMs: this.totalAnimationDurationMs,
      totalSimulatedDurationMs: this.totalSimulatedDurationMs,
      progress: this.animationTimeMs / this.totalAnimationDurationMs,
      currentStepIndex: this.getCurrentStepIndex(),
      totalSteps: this.totalSteps,
    };
  }

  private getCurrentStepIndex(): number {
    if (this.segments.length > 0) {
      const seg = this.segments.find(
        (s) =>
          this.animationTimeMs >= s.animationStartMs &&
          this.animationTimeMs <= s.animationEndMs,
      );
      if (seg) {
        return seg.stepIndex;
      }
    }
    const ratio = this.animationTimeMs / this.totalAnimationDurationMs;
    return Math.min(this.totalSteps - 1, Math.floor(ratio * this.totalSteps));
  }

  private syncSimulatedTime(): void {
    if (this.segments.length > 0) {
      for (const seg of this.segments) {
        if (
          this.animationTimeMs >= seg.animationStartMs &&
          this.animationTimeMs <= seg.animationEndMs
        ) {
          const span = seg.animationEndMs - seg.animationStartMs;
          const localRatio =
            span > 0 ? (this.animationTimeMs - seg.animationStartMs) / span : 0;
          this.simulatedTimeMs =
            seg.simulatedStartMs +
            localRatio * (seg.simulatedEndMs - seg.simulatedStartMs);
          return;
        }
      }
      const last = this.segments[this.segments.length - 1];
      if (last && this.animationTimeMs > last.animationEndMs) {
        this.simulatedTimeMs = last.simulatedEndMs;
        return;
      }
    }

    const ratio = this.animationTimeMs / this.totalAnimationDurationMs;
    this.simulatedTimeMs = ratio * this.totalSimulatedDurationMs;
  }
}
