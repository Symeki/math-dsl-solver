export const TokenType = {
  Identifier: 'IDENTIFIER',
  Number: 'NUMBER',
  LeftParen: 'LEFT_PAREN',
  RightParen: 'RIGHT_PAREN',
  LeftBracket: 'LEFT_BRACKET',
  RightBracket: 'RIGHT_BRACKET',
  Comma: 'COMMA',
  Dot: 'DOT',
  Semicolon: 'SEMICOLON',
  Equals: 'EQUALS',
  Plus: 'PLUS',
  // Unary negation and subtraction are disambiguated by the parser.
  Minus: 'MINUS',
  Multiply: 'MULTIPLY',
  Divide: 'DIVIDE',
  Power: 'POWER',
  EOF: 'EOF',
} as const

export type TokenType = (typeof TokenType)[keyof typeof TokenType]

export interface Token {
  type: TokenType
  value: string
  line: number
  column: number
}

export class LexerError extends Error {
  public readonly character: string
  public readonly line: number
  public readonly column: number

  constructor(
    character: string,
    line: number,
    column: number,
  ) {
    super(`Unexpected character "${character}" at line ${line}, column ${column}`)
    this.name = 'LexerError'
    this.character = character
    this.line = line
    this.column = column
  }
}

class Lexer {
  private index = 0
  private line = 1
  private column = 1
  private readonly input: string

  constructor(input: string) {
    this.input = input
  }

  tokenize(): Token[] {
    const tokens: Token[] = []

    while (!this.isAtEnd()) {
      if (this.skipWhitespace()) {
        continue
      }

      const line = this.line
      const column = this.column
      const character = this.current()

      if (this.isDigit(character) || (character === '.' && this.isDigit(this.peek()))) {
        tokens.push(this.readNumber(line, column))
        continue
      }

      if (this.isIdentifierStart(character)) {
        tokens.push(this.readIdentifier(line, column))
        continue
      }

      const type = this.punctuationType(character)
      if (type === undefined) {
        throw new LexerError(character, line, column)
      }

      this.advance()
      tokens.push({ type, value: character, line, column })
    }

    tokens.push({
      type: TokenType.EOF,
      value: '',
      line: this.line,
      column: this.column,
    })

    return tokens
  }

  private readNumber(line: number, column: number): Token {
    const start = this.index

    if (this.current() === '.') {
      this.advance()
    }

    while (this.isDigit(this.current())) {
      this.advance()
    }

    if (this.current() === '.' && this.isDigit(this.peek())) {
      this.advance()
      while (this.isDigit(this.current())) {
        this.advance()
      }
    }

    return {
      type: TokenType.Number,
      value: this.input.slice(start, this.index),
      line,
      column,
    }
  }

  private readIdentifier(line: number, column: number): Token {
    const start = this.index
    this.advance()

    while (this.isIdentifierPart(this.current())) {
      this.advance()
    }

    return {
      type: TokenType.Identifier,
      value: this.input.slice(start, this.index),
      line,
      column,
    }
  }

  private punctuationType(character: string): TokenType | undefined {
    switch (character) {
      case '(':
        return TokenType.LeftParen
      case ')':
        return TokenType.RightParen
      case '[':
        return TokenType.LeftBracket
      case ']':
        return TokenType.RightBracket
      case ',':
        return TokenType.Comma
      case '.':
        return TokenType.Dot
      case ';':
        return TokenType.Semicolon
      case '=':
        return TokenType.Equals
      case '+':
        return TokenType.Plus
      case '-':
        return TokenType.Minus
      case '*':
        return TokenType.Multiply
      case '/':
        return TokenType.Divide
      case '^':
        return TokenType.Power
      default:
        return undefined
    }
  }

  private skipWhitespace(): boolean {
    const character = this.current()
    if (character !== ' ' && character !== '\t' && character !== '\n' && character !== '\r') {
      return false
    }

    this.advance()
    return true
  }

  private current(): string {
    return this.input[this.index] ?? ''
  }

  private peek(): string {
    return this.input[this.index + 1] ?? ''
  }

  private isAtEnd(): boolean {
    return this.index >= this.input.length
  }

  private advance(): void {
    const character = this.current()

    if (character === '\r') {
      this.index += this.peek() === '\n' ? 2 : 1
      this.line += 1
      this.column = 1
    } else if (character === '\n') {
      this.index += 1
      this.line += 1
      this.column = 1
    } else {
      this.index += 1
      this.column += 1
    }
  }

  private isDigit(character: string): boolean {
    return character >= '0' && character <= '9'
  }

  private isIdentifierStart(character: string): boolean {
    return (
      (character >= 'a' && character <= 'z') ||
      (character >= 'A' && character <= 'Z') ||
      character === '_'
    )
  }

  private isIdentifierPart(character: string): boolean {
    return this.isIdentifierStart(character) || this.isDigit(character)
  }
}

export function tokenize(input: string): Token[] {
  return new Lexer(input).tokenize()
}