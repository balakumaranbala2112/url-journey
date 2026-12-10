import { describe, expect, it } from 'vitest';
import {
  MAX_PLAYBACK_SPEED,
  MIN_PLAYBACK_SPEED,
  SimulationClock,
} from '../clock/simulationClock';

describe('SimulationClock', () => {
  it('maintains independent animation and simulated network clocks across segments', () => {
    const clock = new SimulationClock({
      totalAnimationDurationMs: 10000,
      totalSimulatedDurationMs: 120,
      totalSteps: 2,
      segments: [
        {
          stepIndex: 0,
          animationStartMs: 0,
          animationEndMs: 5000,
          simulatedStartMs: 0,
          simulatedEndMs: 20,
        },
        {
          stepIndex: 1,
          animationStartMs: 5000,
          animationEndMs: 10000,
          simulatedStartMs: 20,
          simulatedEndMs: 120,
        },
      ],
    });

    clock.play();
    const midFirst = clock.tick(2500);
    expect(midFirst.animationTimeMs).toBe(2500);
    expect(midFirst.simulatedTimeMs).toBe(10);
    expect(midFirst.currentStepIndex).toBe(0);

    const midSecond = clock.tick(5000);
    expect(midSecond.animationTimeMs).toBe(7500);
    expect(midSecond.simulatedTimeMs).toBe(70);
    expect(midSecond.currentStepIndex).toBe(1);
  });

  it('clamps playback speed between 0.25x and 4x and supports stepping/restart', () => {
    const clock = new SimulationClock({
      totalAnimationDurationMs: 4000,
      totalSimulatedDurationMs: 400,
      totalSteps: 4,
    });

    expect(clock.setSpeed(0.1).playbackSpeed).toBe(MIN_PLAYBACK_SPEED);
    expect(clock.setSpeed(10).playbackSpeed).toBe(MAX_PLAYBACK_SPEED);

    clock.setSpeed(2);
    clock.play();
    const afterTick = clock.tick(500);
    expect(afterTick.animationTimeMs).toBe(1000);
    expect(afterTick.simulatedTimeMs).toBe(100);

    const stepped = clock.stepForward();
    expect(stepped.currentStepIndex).toBe(2);
    expect(stepped.animationTimeMs).toBe(2000);

    const back = clock.stepBackward();
    expect(back.currentStepIndex).toBe(1);

    const restarted = clock.restart();
    expect(restarted.status).toBe('idle');
    expect(restarted.animationTimeMs).toBe(0);
    expect(restarted.simulatedTimeMs).toBe(0);
  });
});
