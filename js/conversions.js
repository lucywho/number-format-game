/**
 * Validates that a number is within safe integer range
 * @param {number} number - The number to validate
 * @param {string} context - Context for error message (e.g., "binary conversion")
 * @throws {Error} If number exceeds MAX_SAFE_INTEGER
 */
function validateSafeInteger(number, context = 'operation') {
  if (number > Number.MAX_SAFE_INTEGER) {
    throw new Error(
      `Number too large in ${context}: ${number}. Maximum safe integer is ${Number.MAX_SAFE_INTEGER}`
    );
  }
}

// Conversion functions with error handling
export const conversions = {
  // Binary to Decimal
  binToDec: (binary) => {
    if (typeof binary !== 'string' && typeof binary !== 'number') {
      throw new TypeError(
        `Invalid input type for binary conversion: ${typeof binary}`
      );
    }
    const result = parseInt(String(binary), 2);
    if (isNaN(result)) {
      throw new Error(`Invalid binary number: "${binary}"`);
    }
    validateSafeInteger(result, 'binary conversion');
    return result;
  },

  // Decimal to Binary
  decToBin: (decimal) => {
    if (typeof decimal !== 'number' || isNaN(decimal)) {
      throw new TypeError(
        `Invalid input type for decimal conversion: ${typeof decimal}`
      );
    }
    if (decimal < 0) {
      throw new Error(`Negative numbers not supported: ${decimal}`);
    }
    if (!Number.isInteger(decimal)) {
      throw new Error(`Non-integer numbers not supported: ${decimal}`);
    }
    validateSafeInteger(decimal, 'decimal to binary conversion');
    return decimal.toString(2);
  },

  // Hexadecimal to Decimal
  hexToDec: (hex) => {
    if (typeof hex !== 'string' && typeof hex !== 'number') {
      throw new TypeError(
        `Invalid input type for hexadecimal conversion: ${typeof hex}`
      );
    }
    const result = parseInt(String(hex), 16);
    if (isNaN(result)) {
      throw new Error(`Invalid hexadecimal number: "${hex}"`);
    }
    validateSafeInteger(result, 'hexadecimal conversion');
    return result;
  },

  // Decimal to Hexadecimal
  decToHex: (decimal) => {
    if (typeof decimal !== 'number' || isNaN(decimal)) {
      throw new TypeError(
        `Invalid input type for decimal to hex conversion: ${typeof decimal}`
      );
    }
    if (decimal < 0) {
      throw new Error(`Negative numbers not supported: ${decimal}`);
    }
    if (!Number.isInteger(decimal)) {
      throw new Error(`Non-integer numbers not supported: ${decimal}`);
    }
    validateSafeInteger(decimal, 'decimal to hexadecimal conversion');
    return decimal.toString(16).toUpperCase();
  },

  // Binary to Hexadecimal
  binToHex: (binary) => {
    try {
      const decimal = conversions.binToDec(binary);
      return conversions.decToHex(decimal);
    } catch (error) {
      throw new Error(
        `Failed to convert binary to hexadecimal: ${error.message}`
      );
    }
  },

  // Hexadecimal to Binary
  hexToBin: (hex) => {
    try {
      const decimal = conversions.hexToDec(hex);
      return conversions.decToBin(decimal);
    } catch (error) {
      throw new Error(
        `Failed to convert hexadecimal to binary: ${error.message}`
      );
    }
  },
};

/**
 * Formats a display name by capitalizing the first letter
 * @param {string} format - The format name to capitalize
 * @returns {string} The formatted name with first letter capitalized
 * @throws {TypeError} If format is not a string
 */
export function formatDisplayName(format) {
  if (typeof format !== 'string') {
    throw new TypeError(`Format must be a string, got ${typeof format}`);
  }
  if (format.length === 0) {
    throw new Error('Format cannot be an empty string');
  }
  return format.charAt(0).toUpperCase() + format.slice(1);
}

/**
 * Converts a number to the specified format (binary, hexadecimal, or decimal)
 * @param {number} number - The number to convert
 * @param {string} format - Target format ('binary', 'hexadecimal', 'decimal')
 * @returns {string} The formatted number as a string
 * @throws {TypeError} If number is not a number or format is not a string
 * @throws {Error} If conversion fails
 */
export function formatNumber(number, format) {
  if (typeof number !== 'number' || isNaN(number)) {
    throw new TypeError(`Number must be a valid number, got ${typeof number}`);
  }
  if (typeof format !== 'string') {
    throw new TypeError(`Format must be a string, got ${typeof format}`);
  }
  try {
    switch (format) {
      case 'binary':
        return conversions.decToBin(number);
      case 'hexadecimal':
        return conversions.decToHex(number);
      case 'decimal':
        return number.toString();
      default:
        console.warn(`Unknown format: ${format}, defaulting to decimal`);
        return number.toString();
    }
  } catch (error) {
    console.error(`Error converting number ${number} to ${format}:`, error);
    throw new Error(`Failed to format number: ${error.message}`);
  }
}

// Maximum input lengths for each format
const MAX_INPUT_LENGTHS = {
  binary: 64,
  hexadecimal: 16,
  decimal: 20,
};

/**
 * Validates input length against format-specific maximum
 * @param {string} input - The input string to validate
 * @param {string} format - The format type
 * @returns {boolean} True if input length is valid, false otherwise
 */
function validateInputLength(input, format) {
  const maxLength = MAX_INPUT_LENGTHS[format];
  if (maxLength === undefined) {
    return false;
  }
  return input.length <= maxLength;
}

/**
 * Parses and validates user input based on the target format
 * @param {string} input - The user's input string
 * @param {string} format - The expected format ('binary', 'hexadecimal', 'decimal')
 * @returns {string|null} The normalized and validated input, or null if invalid
 * @throws {TypeError} If input or format is not a string
 */
export function parseInput(input, format) {
  if (typeof input !== 'string') {
    throw new TypeError(`Input must be a string, got ${typeof input}`);
  }
  if (typeof format !== 'string') {
    throw new TypeError(`Format must be a string, got ${typeof format}`);
  }
  // Check for empty string after trimming
  const trimmed = input.trim();
  if (trimmed === '') {
    return null;
  }

  let normalisedInput = trimmed.toUpperCase();

  switch (format) {
    case 'binary':
      // Remove spaces and validate binary
      normalisedInput = normalisedInput.replace(/\s/g, '');
      // Allow leading zeros - validate that it contains only 0s and 1s
      if (!/^[01]+$/.test(normalisedInput)) return null;
      // Check for reasonable length (prevent extremely long inputs)
      if (!validateInputLength(normalisedInput, format)) {
        return null; // Too long for practical use
      }
      return normalisedInput;
    case 'hexadecimal':
      // Remove spaces and validate hex
      normalisedInput = normalisedInput.replace(/\s/g, '');
      // Allow leading zeros - validate that it contains only hex digits
      if (!/^[0-9A-F]+$/.test(normalisedInput)) return null;
      // Check for reasonable length
      if (!validateInputLength(normalisedInput, format)) {
        return null; // Too long for practical use
      }
      return normalisedInput;
    case 'decimal':
      // Remove spaces and validate decimal
      normalisedInput = normalisedInput.replace(/\s/g, '');
      // Allow leading zeros - validate that it contains only digits
      if (!/^\d+$/.test(normalisedInput)) return null;
      // Check for reasonable length
      if (!validateInputLength(normalisedInput, format)) {
        return null; // Too long for practical use
      }
      // Check if the number exceeds safe integer limit
      const decimalValue = parseInt(normalisedInput, 10);
      if (decimalValue > Number.MAX_SAFE_INTEGER) {
        return null; // Too large for safe integer operations
      }
      return normalisedInput;
    default:
      return null;
  }
}
