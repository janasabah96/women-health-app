import { describe, expect, it } from 'vitest';
import { matchAnswer, normalize, levenshtein } from './matcher';
import { COLORS, NUMBERS, getWord } from '../learning/vocabulary';

const red = [COLORS.red.en, ...(COLORS.red.say ?? [])];

describe('normalize', () => {
  it('lowercases, strips punctuation and expands contractions', () => {
    expect(normalize("It's RED!")).toBe('it is red');
    expect(normalize('  The   apple, is red. ')).toBe('the apple is red');
  });
});

describe('levenshtein', () => {
  it('counts edits', () => {
    expect(levenshtein('red', 'red')).toBe(0);
    expect(levenshtein('yellow', 'yello')).toBe(1);
    expect(levenshtein('purple', 'burble')).toBe(2);
  });
});

describe('matchAnswer', () => {
  it('accepts the plain word', () => {
    expect(matchAnswer(['red'], red, { leniency: 1 }).correct).toBe(true);
  });
  it('accepts a full sentence and flags it', () => {
    const m = matchAnswer(['It is red'], red, { leniency: 0 });
    expect(m.correct).toBe(true);
    expect(m.fullSentence).toBe(true);
  });
  it('accepts a common mishearing listed for the word', () => {
    expect(matchAnswer(['read'], red, { leniency: 0 }).correct).toBe(true);
  });
  it('checks every recogniser alternative', () => {
    expect(matchAnswer(['bread', 'red'], red, { leniency: 0, distractors: ['green'] }).correct).toBe(true);
  });
  it('rejects another colour', () => {
    expect(matchAnswer(['green'], red, { leniency: 2, distractors: ['green', 'blue'] }).correct).toBe(false);
  });
  it('rejects a list of guesses', () => {
    const m = matchAnswer(['red green blue'], red, { leniency: 1, distractors: ['green', 'blue'] });
    expect(m.correct).toBe(false);
    expect(m.guessedMany).toBe(true);
  });
  it('is kinder to young children on longer words', () => {
    const w = getWord('strawberry');
    const accepted = [w.en, ...(w.say ?? [])];
    expect(matchAnswer(['strobery'], accepted, { leniency: 2 }).correct).toBe(true);
    expect(matchAnswer(['strobbary'], accepted, { leniency: 0 }).correct).toBe(false);
  });
  it('joins split compound words', () => {
    const w = getWord('goldfish');
    expect(matchAnswer(['gold fish'], [w.en], { leniency: 0 }).correct).toBe(true);
  });
  it('accepts digits and accent variants for numbers', () => {
    const three = NUMBERS[2];
    expect(matchAnswer(['3'], [three.en, ...three.say], { leniency: 1 }).correct).toBe(true);
    expect(matchAnswer(['tree'], [three.en, ...three.say], { leniency: 1 }).correct).toBe(true);
  });
  it('does not accept silence or noise', () => {
    expect(matchAnswer([], red, { leniency: 2 }).correct).toBe(false);
    expect(matchAnswer(['um'], red, { leniency: 2 }).correct).toBe(false);
  });
  it('multi-word places', () => {
    expect(matchAnswer(['it is in the nest'], ['in the nest', 'nest'], { leniency: 1, distractors: ['tree', 'table'] }).correct).toBe(true);
  });
});
