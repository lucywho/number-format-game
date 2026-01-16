import { GAME_CONFIG } from './config.js';
import { conversions, formatNumber, parseInput } from './conversions.js';

// Game state
export const gameState = {
  score: 0,
  streak: 0,
  total: 0,
  currentQuestion: null,
  currentAnswer: null,
  difficulty: 'easy',
};

/**
 * Generates a random number within the current difficulty range
 * @returns {number} A random integer within the configured difficulty range
 * @throws {Error} If difficulty is not configured
 */
export function generateRandomNumber() {
  const range = GAME_CONFIG.difficulties[gameState.difficulty];
  if (!range) {
    throw new Error(`Invalid difficulty: ${gameState.difficulty}`);
  }
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

/**
 * Generates a new conversion question with random number and formats
 * Updates the UI with the new question and clears previous input/feedback
 * @param {Function} updateUI - Function to update UI elements
 * @param {Function} hideFeedback - Function to hide feedback
 * @throws {Error} If question generation fails (will retry automatically)
 */
export function generateQuestion(updateUI, hideFeedback) {
  try {
    const formats = GAME_CONFIG.formats;

    // Pick random source and target formats (must be different)
    let sourceFormat, targetFormat;
    do {
      sourceFormat = formats[Math.floor(Math.random() * formats.length)];
      targetFormat = formats[Math.floor(Math.random() * formats.length)];
    } while (sourceFormat === targetFormat);

    // Generate random number
    const number = generateRandomNumber();

    // Convert to source format for display
    const displayValue = formatNumber(number, sourceFormat);

    // Store question and answer
    gameState.currentQuestion = {
      number: number,
      sourceFormat: sourceFormat,
      targetFormat: targetFormat,
      displayValue: displayValue,
    };

    gameState.currentAnswer = formatNumber(number, targetFormat);

    // Update UI via callback
    updateUI(displayValue, sourceFormat, targetFormat);
    hideFeedback();
  } catch (error) {
    console.error('Error generating question:', error);
    throw error; // Let UI handle the error display
  }
}

/**
 * Validates and checks the user's answer against the correct answer
 * Updates game state (score, streak, total) and provides feedback
 * @param {string} userInput - The user's input string
 * @param {Function} showFeedback - Function to show feedback
 * @param {Function} handleAnswerResult - Function to handle answer result
 * @returns {boolean} Whether the answer was correct
 */
export function checkAnswer(userInput, showFeedback, handleAnswerResult) {
  if (!userInput) {
    showFeedback('Please enter an answer!', 'incorrect');
    return false;
  }

  // Parse and normalize user input
  const parsedInput = parseInput(
    userInput,
    gameState.currentQuestion.targetFormat
  );

  if (parsedInput === null) {
    showFeedback('Invalid format! Please check your input.', 'incorrect');
    return false;
  }

  // Convert user input to decimal for comparison (handles leading zeros)
  let userDecimalValue;
  try {
    const targetFormat = gameState.currentQuestion.targetFormat;
    switch (targetFormat) {
      case 'binary':
        userDecimalValue = conversions.binToDec(parsedInput);
        break;
      case 'hexadecimal':
        userDecimalValue = conversions.hexToDec(parsedInput);
        break;
      case 'decimal':
        userDecimalValue = parseInt(parsedInput, 10);
        break;
      default:
        userDecimalValue = null;
    }
  } catch (error) {
    showFeedback('Invalid format! Please check your input.', 'incorrect');
    return false;
  }

  // Compare numeric values (handles leading zeros correctly)
  const correctDecimalValue = gameState.currentQuestion.number;
  const correctAnswer = gameState.currentAnswer.toUpperCase();

  gameState.total++;

  if (userDecimalValue === correctDecimalValue) {
    gameState.score++;
    gameState.streak++;
    showFeedback(`🎉 Correct! The answer is ${correctAnswer}`, 'correct');
    handleAnswerResult(true);
    return true;
  } else {
    gameState.streak = 0;
    showFeedback(
      `❌ Incorrect! The correct answer is ${correctAnswer}`,
      'incorrect'
    );
    handleAnswerResult(false);
    return false;
  }
}

/**
 * Handles the result of an answer submission (common logic for correct/incorrect)
 * Updates score display, disables submit button, and schedules next question
 * @param {boolean} isCorrect - Whether the answer was correct
 * @param {Function} updateScore - Function to update score display
 * @param {Function} disableSubmit - Function to disable submit button
 * @param {Function} generateQuestion - Function to generate next question
 * @throws {TypeError} If isCorrect is not a boolean
 */
export function handleAnswerResult(
  isCorrect,
  updateScore,
  disableSubmit,
  generateQuestion
) {
  if (typeof isCorrect !== 'boolean') {
    throw new TypeError(`isCorrect must be a boolean, got ${typeof isCorrect}`);
  }
  updateScore();
  disableSubmit();
  const delay = isCorrect
    ? GAME_CONFIG.timing.correctFeedbackDelay
    : GAME_CONFIG.timing.incorrectFeedbackDelay;
  setTimeout(() => {
    generateQuestion();
  }, delay);
}

/**
 * Changes the game difficulty and generates a new question
 * @param {string} difficulty - The difficulty level ('easy', 'medium', 'hard')
 * @param {Function} updateDifficultyUI - Function to update difficulty UI
 * @param {Function} generateQuestion - Function to generate new question
 * @throws {TypeError} If difficulty is not a string
 * @throws {Error} If difficulty is not a valid difficulty level
 */
export function setDifficulty(
  difficulty,
  updateDifficultyUI,
  generateQuestion
) {
  if (typeof difficulty !== 'string') {
    throw new TypeError(
      `Difficulty must be a string, got ${typeof difficulty}`
    );
  }
  if (!GAME_CONFIG.difficulties[difficulty]) {
    throw new Error(
      `Invalid difficulty: "${difficulty}". Must be one of: ${Object.keys(
        GAME_CONFIG.difficulties
      ).join(', ')}`
    );
  }
  gameState.difficulty = difficulty;

  // Update UI via callback
  updateDifficultyUI(difficulty);

  // Generate new question with new difficulty
  generateQuestion();
}
