import sum from '../demo/sum';
import {  expect, test } from '@jest/globals';



describe("This is a complete set to test the addition function",()=>{

test('adds 1 + 2 to equal 3', () => {
  expect(sum(-5, 2)).toBe(-3);
});
test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 2)).toBe(3);
});
test('adds 1 + 2 to equal 3', () => {
  expect(sum(-5, -2)).toBe(-7);
});
test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 0)).toBe(1);
});
test('adds 1 + 2 to equal 3', () => {
  expect(sum(5, -2)).toBe(3);
});
})