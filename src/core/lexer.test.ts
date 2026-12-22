import { describe, expect, it } from 'vitest'
import { LexerError, TokenType, tokenize } from './lexer'

describe('tokenize', () => {
  it('tokenizes matrix assignment, delimiters, and property names', () => {
    const tokens = tokenize('A = Matrix([[1, 2], [3, 4]]).det')

    expect(tokens.map(({ type, value }) => [type, value])).toEqual([
      [TokenType.Identifier, 'A'],
      [TokenType.Equals, '='],
      [TokenType.Identifier, 'Matrix'],
      [TokenType.LeftParen, '('],
      [TokenType.LeftBracket, '['],
      [TokenType.LeftBracket, '['],
      [TokenType.Number, '1'],
      [TokenType.Comma, ','],
      [TokenType.Number, '2'],
      [TokenType.RightBracket, ']'],
      [TokenType.Comma, ','],
      [TokenType.LeftBracket, '['],
      [TokenType.Number, '3'],
      [TokenType.Comma, ','],
      [TokenType.Number, '4'],
      [TokenType.RightBracket, ']'],
      [TokenType.RightBracket, ']'],
      [TokenType.RightParen, ')'],
      [TokenType.Dot, '.'],
      [TokenType.Identifier, 'det'],
      [TokenType.EOF, ''],
    ])
  })

  it('tokenizes decimals and arithmetic operators', () => {
    const tokens = tokenize('2.5 * A + B - 1 / C ^ 2')

    expect(tokens.map(({ type, value }) => [type, value])).toEqual([
      [TokenType.Number, '2.5'],
      [TokenType.Multiply, '*'],
      [TokenType.Identifier, 'A'],
      [TokenType.Plus, '+'],
      [TokenType.Identifier, 'B'],
      [TokenType.Minus, '-'],
      [TokenType.Number, '1'],
      [TokenType.Divide, '/'],
      [TokenType.Identifier, 'C'],
      [TokenType.Power, '^'],
      [TokenType.Number, '2'],
      [TokenType.EOF, ''],
    ])

    expect(tokenize('-2.5').map(({ type, value }) => [type, value])).toEqual([
      [TokenType.Minus, '-'],
      [TokenType.Number, '2.5'],
      [TokenType.EOF, ''],
    ])
  })

  it('skips whitespace and tracks multi-line token positions', () => {
    const tokens = tokenize('A = 1\r\n\tB = 2')

    expect(tokens.map(({ value, line, column }) => [value, line, column])).toEqual([
      ['A', 1, 1],
      ['=', 1, 3],
      ['1', 1, 5],
      ['B', 2, 2],
      ['=', 2, 4],
      ['2', 2, 6],
      ['', 2, 7],
    ])
  })

  it('returns only EOF for empty or whitespace-only input', () => {
    expect(tokenize(' \t\r\n')).toEqual([
      { type: TokenType.EOF, value: '', line: 2, column: 1 },
    ])
    expect(tokenize('')).toEqual([{ type: TokenType.EOF, value: '', line: 1, column: 1 }])
  })

  it('throws LexerError with the invalid character and its location', () => {
    try {
      tokenize('A = 1\n  @')
      throw new Error('Expected tokenize to throw')
    } catch (error) {
      expect(error).toBeInstanceOf(LexerError)
      expect(error).toMatchObject({ character: '@', line: 2, column: 3 })
      expect((error as Error).message).toContain('line 2, column 3')
    }
  })
})
