/**
 * A secure, recursive-descent parser for mathematical expressions.
 * Replaces the dangerous eval() function and supports +, -, *, /, %, and parentheses.
 */

const TokenType = {
  NUMBER: 'NUMBER',
  OPERATOR: 'OPERATOR',
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN',
  EOF: 'EOF'
};

function tokenize(expression) {
  const tokens = [];
  let i = 0;
  
  while (i < expression.length) {
    const char = expression[i];
    
    // Skip whitespace
    if (/\s/.test(char)) {
      i++;
      continue;
    }
    
    // Parse numbers (including decimals)
    if (/[0-9.]/.test(char)) {
      let num = '';
      let hasDecimal = false;
      while (i < expression.length && /[0-9.]/.test(expression[i])) {
        if (expression[i] === '.') {
          if (hasDecimal) throw new Error('Invalid number format');
          hasDecimal = true;
        }
        num += expression[i];
        i++;
      }
      tokens.push({ type: TokenType.NUMBER, value: parseFloat(num) });
      continue;
    }
    
    // Parse operators
    if ('+-*/%'.includes(char)) {
      tokens.push({ type: TokenType.OPERATOR, value: char });
      i++;
      continue;
    }
    
    // Parse parentheses
    if (char === '(') {
      tokens.push({ type: TokenType.LPAREN });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: TokenType.RPAREN });
      i++;
      continue;
    }
    
    throw new Error(`Invalid character: ${char}`);
  }
  
  tokens.push({ type: TokenType.EOF });
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek() {
    return this.tokens[this.pos];
  }

  consume() {
    return this.tokens[this.pos++];
  }

  parse() {
    const result = this.expression();
    if (this.peek().type !== TokenType.EOF) {
      throw new Error('Unexpected token at end of expression');
    }
    return result;
  }

  // Handles addition and subtraction
  expression() {
    let left = this.term();
    while (this.peek().type === TokenType.OPERATOR && '+-'.includes(this.peek().value)) {
      const op = this.consume().value;
      const right = this.term();
      if (op === '+') left += right;
      else left -= right;
    }
    return left;
  }

  // Handles multiplication, division, and modulo
  term() {
    let left = this.factor();
    while (this.peek().type === TokenType.OPERATOR && '*/%'.includes(this.peek().value)) {
      const op = this.consume().value;
      const right = this.factor();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      }
      else left %= right;
    }
    return left;
  }

  // Handles numbers, parentheses, and unary +/-
  factor() {
    const token = this.peek();
    
    if (token.type === TokenType.NUMBER) {
      this.consume();
      return token.value;
    }
    
    if (token.type === TokenType.LPAREN) {
      this.consume();
      const result = this.expression();
      if (this.peek().type !== TokenType.RPAREN) {
        throw new Error('Missing closing parenthesis');
      }
      this.consume();
      return result;
    }
    
    // Unary operators
    if (token.type === TokenType.OPERATOR && '+-'.includes(token.value)) {
      this.consume();
      const factor = this.factor();
      return token.value === '-' ? -factor : factor;
    }
    
    throw new Error('Unexpected token');
  }
}

export function evaluate(expression) {
  if (!expression || expression.trim() === '') return null;
  try {
    const tokens = tokenize(expression);
    const parser = new Parser(tokens);
    return parser.parse();
  } catch (e) {
    throw new Error(e.message);
  }
}