import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HEART_TARGET,
  HIDDEN_KITTEN_SPOTS,
  TOTAL_SCENES,
  canAdvanceParade,
  clampScene,
  computeLoveMeterState,
  findNextUnopenedWishIndex,
  getActiveLyricIndex,
  getHeartCatchProgress,
  getProgressLabel,
  getSongLyrics,
  getTypewriterText,
  pickNextHiddenSpot,
} from './birthdayLogic';

test('clampScene bounds chapter indexes to 1..7', () => {
  assert.equal(clampScene(0), 1);
  assert.equal(clampScene(-4), 1);
  assert.equal(clampScene(3), 3);
  assert.equal(clampScene(99), TOTAL_SCENES);
  assert.equal(getProgressLabel(1), 'Birthday Magic: 1/7');
  assert.equal(getProgressLabel(7), 'Birthday Magic: 7/7');
});

test('song lyrics include recipient name and resolve active line by time', () => {
  const lyrics = getSongLyrics('Lamisa');
  assert.equal(lyrics.length, 4);
  assert.match(lyrics[2].text, /LAMISA/);
  assert.equal(getActiveLyricIndex(-1, lyrics), -1);
  assert.equal(getActiveLyricIndex(0.5, lyrics), 0);
  assert.equal(getActiveLyricIndex(3.5, lyrics), 1);
  assert.equal(getActiveLyricIndex(6.5, lyrics), 2);
  assert.equal(getActiveLyricIndex(10.0, lyrics), 3);
  assert.equal(getActiveLyricIndex(14.0, lyrics), 3);
});

test('findNextUnopenedWishIndex skips opened envelopes', () => {
  const ids = ['a', 'b', 'c'];
  assert.equal(findNextUnopenedWishIndex(3, new Set(['a']), ids), 1);
  assert.equal(findNextUnopenedWishIndex(3, new Set(['a', 'b']), ids), 2);
  assert.equal(findNextUnopenedWishIndex(3, new Set(['a', 'b', 'c']), ids), -1);
});

test('heart catcher completes at 5 hearts', () => {
  assert.deepEqual(getHeartCatchProgress(0), { clamped: 0, target: HEART_TARGET, completed: false });
  assert.deepEqual(getHeartCatchProgress(4), { clamped: 4, target: HEART_TARGET, completed: false });
  assert.deepEqual(getHeartCatchProgress(5), { clamped: 5, target: HEART_TARGET, completed: true });
  assert.deepEqual(getHeartCatchProgress(8), { clamped: 5, target: HEART_TARGET, completed: true });
});

test('love meter overflows past 100% with error message', () => {
  const initial = computeLoveMeterState(0);
  assert.equal(initial.overflowed, false);
  assert.equal(initial.value, 0);

  const mid = computeLoveMeterState(3);
  assert.equal(mid.overflowed, false);
  assert.equal(mid.value, 54);

  const over = computeLoveMeterState(6);
  assert.equal(over.overflowed, true);
  assert.ok(over.value > 100);
  assert.match(over.statusLabel, /ERROR! TOO MUCH CUTENESS TO MEASURE!/);
});

test('parade advance and hidden kitten cycle behave deterministically', () => {
  assert.equal(canAdvanceParade(1, 6), true);
  assert.equal(canAdvanceParade(6, 6), false);

  const nextSpot = pickNextHiddenSpot(0);
  assert.ok(nextSpot >= 0 && nextSpot < HIDDEN_KITTEN_SPOTS.length);
  assert.notEqual(nextSpot, 0);
});

test('getTypewriterText slices cleanly', () => {
  assert.equal(getTypewriterText('Happy Birthday!', 0), '');
  assert.equal(getTypewriterText('Happy Birthday!', 5), 'Happy');
  assert.equal(getTypewriterText('Happy Birthday!', 99), 'Happy Birthday!');
});
