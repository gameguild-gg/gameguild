import { createCoreCodingDefinition } from '../src/lib/grading-scenarios/adapters/code/fixtures.mjs';

/** @typedef {import('../src/lib/coding-assignment/types').CodingAssignmentContent} CodingAssignmentContent */

/**
 * One coherent function exercise. CI covers input/output separately through
 * the same two-family web-lab fixture owner, never by mixing sample families.
 * @param {number} maxScore
 * @returns {CodingAssignmentContent}
 */
export function buildCodingContent(maxScore) {
  return { ...createCoreCodingDefinition('function', 'secret-exit'), Grading: { MaxScore: maxScore } };
}
