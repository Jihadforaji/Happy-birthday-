export const TOTAL_SCENES = 7;

export type SceneIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type MiniSurpriseTab = 'hearts' | 'kitten' | 'boxes' | 'meter';

export const SCENE_TITLES: Record<SceneIndex, string> = {
  1: 'The Secret Gift',
  2: 'Cat Parade',
  3: 'Birthday Song',
  4: 'Birthday Wishes',
  5: 'Mini Surprises',
  6: 'Make a Wish',
  7: 'Letter & Finale',
};

export interface SongLyricLine {
  id: number;
  startSec: number;
  endSec: number;
  text: string;
}

export function clampScene(index: number): SceneIndex {
  if (index <= 1) return 1;
  if (index >= TOTAL_SCENES) return TOTAL_SCENES;
  return Math.round(index) as SceneIndex;
}

export function getProgressLabel(scene: SceneIndex): string {
  return `Birthday Magic: ${scene}/${TOTAL_SCENES}`;
}

export function getSongLyrics(herName: string): SongLyricLine[] {
  const safeName = herName.trim() || 'Friend';
  return [
    { id: 0, startSec: 0.0, endSec: 2.8, text: 'HAPPY BIRTHDAY TO YOU! 🎶' },
    { id: 1, startSec: 2.8, endSec: 5.8, text: 'HAPPY BIRTHDAY TO YOU! ✨' },
    { id: 2, startSec: 5.8, endSec: 9.0, text: `HAPPY BIRTHDAY DEAR ${safeName.toUpperCase()}! 💗` },
    { id: 3, startSec: 9.0, endSec: 12.6, text: 'HAPPY BIRTHDAY TO YOUUU! 🎂' },
  ];
}

export function getActiveLyricIndex(elapsedSec: number, lyrics: SongLyricLine[]): number {
  if (elapsedSec < 0 || lyrics.length === 0) return -1;
  for (let i = 0; i < lyrics.length; i += 1) {
    if (elapsedSec >= lyrics[i].startSec && elapsedSec < lyrics[i].endSec) {
      return i;
    }
  }
  return lyrics.length - 1;
}

export function findNextUnopenedWishIndex(total: number, openedIds: ReadonlySet<string>, wishIds: readonly string[]): number {
  for (let i = 0; i < Math.min(total, wishIds.length); i += 1) {
    if (!openedIds.has(wishIds[i])) {
      return i;
    }
  }
  return -1;
}

export const HEART_TARGET = 5;

export function getHeartCatchProgress(collected: number): {
  clamped: number;
  target: number;
  completed: boolean;
} {
  const clamped = Math.max(0, Math.min(HEART_TARGET, collected));
  return {
    clamped,
    target: HEART_TARGET,
    completed: collected >= HEART_TARGET,
  };
}

export interface LoveMeterState {
  value: number;
  displayPercent: number;
  overflowed: boolean;
  statusLabel: string;
}

export function computeLoveMeterState(taps: number): LoveMeterState {
  const safeTaps = Math.max(0, taps);
  const raw = Math.min(148, safeTaps * 18);
  const overflowed = raw > 100;
  let statusLabel = 'Tap to measure...';
  if (raw > 0 && raw < 45) statusLabel = 'Warming up the cuteness radar...';
  else if (raw >= 45 && raw < 85) statusLabel = 'Whoa, readings are climbing fast!';
  else if (raw >= 85 && raw <= 100) statusLabel = 'Critical adorable levels detected!';
  else if (overflowed) statusLabel = 'ERROR! TOO MUCH CUTENESS TO MEASURE! 💗';
  return {
    value: raw,
    displayPercent: raw,
    overflowed,
    statusLabel,
  };
}

export const HIDDEN_KITTEN_SPOTS = [
  { id: 'curtain', label: 'Behind the lavender curtain' },
  { id: 'cake', label: 'Under the cake stand' },
  { id: 'gifts', label: 'Inside the gift stack' },
  { id: 'balloon', label: 'Behind the pastel balloons' },
  { id: 'pillow', label: 'Peeking from the cozy cushion' },
] as const;

export function pickNextHiddenSpot(currentIndex: number): number {
  const total = HIDDEN_KITTEN_SPOTS.length;
  return (Math.max(0, currentIndex) + 2) % total;
}

export function getTypewriterText(fullText: string, charCount: number): string {
  if (charCount <= 0) return '';
  if (charCount >= fullText.length) return fullText;
  return fullText.slice(0, charCount);
}

export function clampParadeIndex(index: number, totalCats: number): number {
  if (totalCats <= 0) return 0;
  return Math.max(0, Math.min(totalCats - 1, Math.floor(index)));
}

export function canAdvanceParade(visibleCount: number, totalCats: number): boolean {
  return visibleCount < totalCats;
}
