/**
 * Generates a random integer between min and max (inclusive).
 */
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a math question based on difficulty and allowed operations.
 * @param {string} difficulty - 'easy', 'medium', 'hard'
 * @param {string[]} operations - Array of allowed operators ('+', '-', '*', '/')
 * @param {Set} usedQuestions - Set of previously asked question strings to avoid repeats
 * @returns {Object} - { question: string, answer: number }
 */
export function generateQuestion(difficulty, operations, usedQuestions) {
  let num1, num2, operator, answer, questionStr;
  let attempts = 0;

  // Prevent infinite loop if all possible questions are exhausted
  while (attempts < 100) {
    operator = operations[getRandomInt(0, operations.length - 1)];

    // Determine number ranges based on difficulty
    let range1 = [1, 9];
    let range2 = [1, 9];

    if (difficulty === 'medium') {
      range1 = [10, 99];
      range2 = Math.random() > 0.5 ? [1, 9] : [10, 99];
    } else if (difficulty === 'hard') {
      range1 = [100, 999];
      const r = Math.random();
      if (r < 0.33) range2 = [1, 9];
      else if (r < 0.66) range2 = [10, 99];
      else range2 = [100, 999];
    }

    num1 = getRandomInt(range1[0], range1[1]);
    num2 = getRandomInt(range2[0], range2[1]);

    // Operation specific logic
    if (operator === '/') {
      // Ensure clean division (no remainders) and no division by zero
      if (num2 === 0) continue;
      answer = num1; 
      num1 = answer * num2; // Swap to ensure num1 / num2 = answer
    } else if (operator === '-') {
      // Ensure positive result for simplicity (optional, but good for kids)
      if (num1 < num2) [num1, num2] = [num2, num1];
      answer = num1 - num2;
    } else if (operator === '+') {
      answer = num1 + num2;
    } else if (operator === '*') {
      // Limit multiplication size to avoid massive numbers
      if (difficulty === 'hard') {
         num1 = getRandomInt(10, 99); // Cap at double digit for hard multiply
         num2 = getRandomInt(2, 20);
      } else if (difficulty === 'medium') {
         num1 = getRandomInt(2, 20);
         num2 = getRandomInt(2, 12);
      }
      answer = num1 * num2;
    }

    questionStr = `${num1} ${operator === '*' ? '×' : operator === '/' ? '÷' : operator} ${num2}`;

    // Check if question was already used
    if (!usedQuestions.has(questionStr)) {
      usedQuestions.add(questionStr);
      return { question: questionStr, answer: answer };
    }
    attempts++;
  }
  
  // Fallback if exhausted
  return { question: "1 + 1", answer: 2 };
}