import type { Grade, Status } from "./types";

export interface SrsState {
  ease: number;
  intervalDays: number;
  reps: number;
}

export interface SrsResult extends SrsState {
  /** Days until the card is due again (fractional: "again" comes back in 10 minutes). */
  dueInDays: number;
  status: Status;
}

const MIN_EASE = 1.3;
const AGAIN_DELAY_DAYS = 10 / (24 * 60);

/** Simplified SM-2. The grade also sets the knowledge status, so both views stay in sync. */
export function review(state: SrsState, grade: Grade): SrsResult {
  if (grade === "again") {
    return {
      ease: Math.max(MIN_EASE, state.ease - 0.2),
      intervalDays: 0,
      reps: 0,
      dueInDays: AGAIN_DELAY_DAYS,
      status: "dont_know",
    };
  }

  const ease = Math.max(MIN_EASE, state.ease + { hard: -0.15, good: 0, easy: 0.15 }[grade]);
  let intervalDays: number;
  if (state.reps === 0) intervalDays = grade === "easy" ? 4 : 1;
  else if (state.reps === 1) intervalDays = grade === "hard" ? 3 : grade === "good" ? 6 : 8;
  else intervalDays = state.intervalDays * (grade === "hard" ? 1.2 : grade === "good" ? ease : ease * 1.3);
  intervalDays = Math.round(intervalDays * 10) / 10;

  return {
    ease,
    intervalDays,
    reps: state.reps + 1,
    dueInDays: intervalDays,
    status: grade === "hard" ? "partial" : "know",
  };
}

/** Human label for the next interval, shown on the grade buttons. */
export function formatInterval(days: number): string {
  if (days < 1 / 24) return `${Math.round(days * 24 * 60)} min`;
  if (days < 1) return `${Math.round(days * 24)} h`;
  if (days < 30) return `${Math.round(days)} d`;
  return `${Math.round(days / 30)} mies.`;
}
