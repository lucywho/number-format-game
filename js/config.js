// Configuration
export const GAME_CONFIG = {
  difficulties: {
    easy: { min: 0, max: 255 },
    medium: { min: 0, max: 4095 },
    hard: { min: 0, max: 65535 },
  },
  formats: ['binary', 'hexadecimal', 'decimal'],
  timing: {
    correctFeedbackDelay: 2000,
    incorrectFeedbackDelay: 2500,
  },
};
