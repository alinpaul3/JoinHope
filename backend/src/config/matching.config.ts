/**
 * Centralized configuration for JoinHope's weighted rule-based matching engine.
 * Weights sum strictly to 1.00 (100%). Adjust here to tune matching globally.
 */
export const MATCHING_WEIGHTS = {
  skills: 0.35,
  interests: 0.25,
  availability: 0.20,
  locationParticipation: 0.10,
  experience: 0.10,
} as const;

/**
 * Neutral baseline score (0..100) assigned when a profile field or project cue
 * is unavailable, so missing information is NOT unfairly punished as a mismatch.
 */
export const MISSING_DATA_NEUTRAL_SCORE = 50;

/**
 * Minimum score thresholds for human-readable factor status labels.
 */
export const FACTOR_STATUS_THRESHOLDS = {
  match: 70,
  partial: 40,
} as const;
