import {
  gameState,
  generateQuestion,
  checkAnswer,
  handleAnswerResult,
  setDifficulty,
} from './game.js';
import { formatDisplayName } from './conversions.js';

/**
 * Safely gets an element by ID, throwing an error if not found
 * @param {string} id - The ID of the element to retrieve
 * @returns {HTMLElement} The found element
 * @throws {Error} If the element is not found
 * @throws {TypeError} If id is not a string
 */
function getElement(id) {
  if (typeof id !== 'string') {
    throw new TypeError(`Element ID must be a string, got ${typeof id}`);
  }
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Element with id "${id}" not found`);
  }
  return element;
}

// DOM elements - will be initialized after DOM is ready
let domElements = null;

/**
 * Initializes all DOM element references after DOM is ready
 * Throws errors if required elements are missing
 */
function initializeElements() {
  domElements = {
    score: getElement('score'),
    streak: getElement('streak'),
    total: getElement('total'),
    questionNumber: getElement('questionNumber'),
    questionFormat: getElement('questionFormat'),
    targetFormat: getElement('targetFormat'),
    answerInput: getElement('answerInput'),
    submitBtn: getElement('submitBtn'),
    feedback: getElement('feedback'),
    difficultyBtns: document.querySelectorAll('.difficulty-btn'),
  };
}

/**
 * Updates the UI with question data
 * @param {string} displayValue - The formatted number to display
 * @param {string} sourceFormat - The source format
 * @param {string} targetFormat - The target format
 */
function updateQuestionUI(displayValue, sourceFormat, targetFormat) {
  domElements.questionNumber.textContent = displayValue;
  domElements.questionFormat.textContent = `(${formatDisplayName(
    sourceFormat
  )})`;
  domElements.targetFormat.textContent = formatDisplayName(targetFormat);

  // Clear input and focus
  domElements.answerInput.value = '';
  domElements.answerInput.focus();

  // Enable submit button
  domElements.submitBtn.disabled = false;
}

/**
 * Displays feedback message to the user
 * @param {string} message - The feedback message to display
 * @param {string} type - The feedback type ('correct' or 'incorrect')
 * @throws {TypeError} If message or type is not a string
 */
export function showFeedback(message, type) {
  if (typeof message !== 'string') {
    throw new TypeError(`Message must be a string, got ${typeof message}`);
  }
  if (typeof type !== 'string') {
    throw new TypeError(`Type must be a string, got ${typeof type}`);
  }
  domElements.feedback.textContent = message;
  domElements.feedback.className = `feedback show ${type}`;
}

/**
 * Hides the feedback message
 */
export function hideFeedback() {
  domElements.feedback.className = 'feedback';
  domElements.feedback.textContent = '';
}

/**
 * Updates the score display in the UI with current game state values
 */
export function updateScore() {
  domElements.score.textContent = gameState.score;
  domElements.streak.textContent = gameState.streak;
  domElements.total.textContent = gameState.total;
}

/**
 * Disables the submit button
 */
function disableSubmit() {
  domElements.submitBtn.disabled = true;
}

/**
 * Updates difficulty button UI states
 * @param {string} difficulty - The active difficulty
 */
function updateDifficultyUI(difficulty) {
  domElements.difficultyBtns.forEach((btn) => {
    if (btn.dataset.difficulty === difficulty) {
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-checked', 'false');
    }
  });
}

/**
 * Wrapper for generateQuestion that handles UI updates
 */
function generateQuestionWithUI() {
  try {
    generateQuestion(updateQuestionUI, hideFeedback);
  } catch (error) {
    showFeedback('Error generating question. Please try again.', 'incorrect');
    // Retry after a short delay
    setTimeout(() => {
      generateQuestionWithUI();
    }, 1000);
  }
}

/**
 * Wrapper for checkAnswer that gets input from DOM
 */
function checkAnswerFromUI() {
  const userInput = domElements.answerInput.value.trim();
  checkAnswer(userInput, showFeedback, (isCorrect) => {
    handleAnswerResult(
      isCorrect,
      updateScore,
      disableSubmit,
      generateQuestionWithUI
    );
  });
}

/**
 * Wrapper for setDifficulty that handles UI updates
 */
function setDifficultyWithUI(difficulty) {
  setDifficulty(difficulty, updateDifficultyUI, generateQuestionWithUI);
}

/**
 * Initializes the game by setting up event listeners and generating the first question
 * Should be called after DOM is ready
 */
export function init() {
  // Initialize DOM elements
  initializeElements();

  // Set up event listeners
  domElements.submitBtn.addEventListener('click', checkAnswerFromUI);

  domElements.answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !domElements.submitBtn.disabled) {
      checkAnswerFromUI();
    }
  });

  // Difficulty buttons
  domElements.difficultyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setDifficultyWithUI(btn.dataset.difficulty);
    });
  });

  // Generate first question
  generateQuestionWithUI();
}
