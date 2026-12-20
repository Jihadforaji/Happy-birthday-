import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, Heart, RotateCcw, Search, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../config/birthdayConfig';
import {
  HEART_TARGET,
  HIDDEN_KITTEN_SPOTS,
  MiniSurpriseTab,
  computeLoveMeterState,
  getHeartCatchProgress,
  pickNextHiddenSpot,
} from '../utils/birthdayLogic';
import { soundEngine } from '../utils/soundEngine';
import { CuteCatIllustration } from './CuteCatIllustration';

interface MiniSurprisesSceneProps {
  onNext: () => void;
  onPulse: () => void;
}

interface FallingHeart {
  id: number;
  leftPct: number;
  topPct: number;
  speed: number;
  size: number;
  color: string;
}

const HEART_COLORS = ['#ff5f9e', '#ff85b3', '#b88cff', '#ff9d78', '#ff4d8d'];

function makeHeart(id: number): FallingHeart {
  return {
    id,
    leftPct: 10 + ((id * 23) % 80),
    topPct: 6 + (id % 3) * 8,
    speed: 0.75 + (id % 4) * 0.22,
    size: 38 + (id % 3) * 6,
    color: HEART_COLORS[id % HEART_COLORS.length],
  };
}

export function MiniSurprisesScene({ onNext, onPulse }: MiniSurprisesSceneProps) {
  const [activeTab, setActiveTab] = useState<MiniSurpriseTab>('hearts');

  // Surprise A: Catch the Hearts
  const [heartsCollected, setHeartsCollected] = useState(0);
  const [hearts, setHearts] = useState<FallingHeart[]>(() => [makeHeart(1), makeHeart(2), makeHeart(3)]);
  const heartProgress = getHeartCatchProgress(heartsCollected);

  // Surprise B: Find the Hidden Kitten
  const [hiddenSpotIdx, setHiddenSpotIdx] = useState(2);
  const [kittenFound, setKittenFound] = useState(false);
  const [wrongSpotMsg, setWrongSpotMsg] = useState('');

  // Surprise C: Mystery Gift Boxes
  const [openedBoxes, setOpenedBoxes] = useState<Record<string, boolean>>({});

  // Surprise D: The Love Meter
  const [meterTaps, setMeterTaps] = useState(0);
  const meterState = computeLoveMeterState(meterTaps);

  // Animate falling hearts smoothly when Hearts tab is active
  useEffect(() => {
    if (activeTab !== 'hearts' || heartProgress.completed) return;
    const interval = window.setInterval(() => {
      setHearts((prev) =>
        prev.map((h) => {
          const nextTop = h.topPct + h.speed * 1.9;
          if (nextTop > 88) {
            return makeHeart(h.id + 5);
          }
          return { ...h, topPct: nextTop };
        }),
      );
    }, 90);
    return () => window.clearInterval(interval);
  }, [activeTab, heartProgress.completed]);

  const handleCatchHeart = (heartId: number) => {
    const nextCount = heartsCollected + 1;
    soundEngine.playPop(1.25);
    setHeartsCollected(nextCount);
    if (nextCount === HEART_TARGET) {
      soundEngine.playSparkleChime(true);
      onPulse();
    }
    setHearts((prev) => prev.map((h) => (h.id === heartId ? makeHeart(heartId + 10) : h)));
  };

  const handleResetHearts = () => {
    soundEngine.playPop(1);
    setHeartsCollected(0);
    setHearts([makeHeart(1), makeHeart(2), makeHeart(3)]);
  };

  const handleCheckSpot = (idx: number) => {
    if (idx === hiddenSpotIdx) {
      soundEngine.playMeow(1.22);
      setKittenFound(true);
      setWrongSpotMsg('');
      onPulse();
    } else {
      soundEngine.playPop(0.75);
      setWrongSpotMsg(`Not in "${HIDDEN_KITTEN_SPOTS[idx].label}" — try another cozy spot!`);
    }
  };

  const handleReplayKitten = () => {
    soundEngine.playPop(1);
    setHiddenSpotIdx((i) => pickNextHiddenSpot(i));
    setKittenFound(false);
    setWrongSpotMsg('');
  };

  const handleOpenMysteryBox = (id: string) => {
    if (!openedBoxes[id]) {
      soundEngine.playSparkleChime(true);
      soundEngine.playMeow(1.1);
      onPulse();
    } else {
      soundEngine.playPop(1);
    }
    setOpenedBoxes((prev) => ({ ...prev, [id]: true }));
  };

  const handleTapMeter = () => {
    const nextTaps = meterTaps + 1;
    setMeterTaps(nextTaps);
    const nextState = computeLoveMeterState(nextTaps);
    if (nextState.overflowed && !meterState.overflowed) {
      soundEngine.playGiftExplosion();
      onPulse();
    } else {
      soundEngine.playPop(0.9 + nextTaps * 0.1);
    }
  };

  const tabs: { id: MiniSurpriseTab; label: string }[] = [
    { id: 'hearts', label: 'Catch Hearts' },
    { id: 'kitten', label: 'Hidden Kitten' },
    { id: 'boxes', label: 'Mystery Boxes' },
    { id: 'meter', label: 'Love Meter' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.35 }}
      className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-20 pb-28 sm:pt-24"
    >
      <div className="mb-4 text-center">
        <h2 className="font-display text-3d-berry text-3xl font-bold sm:text-4xl">
          Interactive Mini Surprises
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#6e4665]">
          Play all four tiny birthday surprises before we light the wish cake.
        </p>
      </div>

      {/* Clean segmented tab switcher */}
      <div
        role="tablist"
        aria-label="Mini surprise games"
        className="mb-5 grid w-full max-w-2xl grid-cols-2 gap-1.5 rounded-2xl bg-white/75 p-1.5 shadow-sm sm:grid-cols-4"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                soundEngine.playPop(1.05);
                setActiveTab(tab.id);
              }}
              className={`min-h-[42px] rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#e84e89] text-white shadow-sm'
                  : 'text-[#5b3553] hover:bg-pink-100/70'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Surprise Stage Panel */}
      <div className="storybook-panel w-full rounded-3xl p-5 sm:p-7">
        {/* A: Catch the Hearts */}
        {activeTab === 'hearts' && (
          <div className="flex flex-col items-center">
            <div className="mb-3 flex w-full items-center justify-between gap-3">
              <p className="font-display text-lg font-bold text-[#492842]">
                Tap {HEART_TARGET} falling hearts!
              </p>
              <span className="font-body text-sm font-bold tabular-nums text-[#c43671]">
                {heartProgress.clamped} / {heartProgress.target} caught
              </span>
            </div>

            <div className="relative h-[280px] w-full overflow-hidden rounded-2xl border-2 border-pink-200 bg-gradient-to-b from-[#e6f3ff] via-[#f7e7ff] to-[#ffe1ee]">
              {!heartProgress.completed ? (
                hearts.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleCatchHeart(h.id)}
                    aria-label="Catch falling heart"
                    className="absolute flex items-center justify-center rounded-full transition-transform active:scale-90"
                    style={{
                      left: `${h.leftPct}%`,
                      top: `${h.topPct}%`,
                      width: `${h.size + 12}px`,
                      height: `${h.size + 12}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <Heart
                      className="drop-shadow-sm"
                      style={{ width: h.size, height: h.size, color: h.color, fill: h.color }}
                    />
                  </button>
                ))
              ) : (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <CuteCatIllustration fur="#fff8f2" accent="#ff6ba6" holding="heart" size={88} />
                  <h3 className="font-display mt-2 text-2xl font-bold text-[#b82d67]">
                    {birthdayConfig.catchHeartsReward}
                  </h3>
                  <button
                    type="button"
                    onClick={handleResetHearts}
                    className="storybook-btn-secondary mt-4 flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Play Again</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* B: Find the Hidden Kitten */}
        {activeTab === 'kitten' && (
          <div className="flex flex-col items-center text-center">
            <h3 className="font-display text-xl font-bold text-[#492842]">
              Can you find the hidden birthday kitten?
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#6f4868]">
              Tap the cozy party spots below to peek behind them.
            </p>

            {!kittenFound ? (
              <div className="mt-5 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {HIDDEN_KITTEN_SPOTS.map((spot, idx) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleCheckSpot(idx)}
                    className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-[#fff9f5] to-[#f4ecff] p-4 text-sm font-bold text-[#4e2d49] transition-transform hover:-translate-y-0.5 active:scale-95"
                  >
                    <Search className="h-5 w-5 text-[#9a63d6]" />
                    <span>{spot.label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-5 flex flex-col items-center rounded-2xl border-2 border-pink-200 bg-[#fff3f8] px-6 py-6"
              >
                <CuteCatIllustration fur="#ffe6c4" accent="#ff6ba6" holding="star" size={96} />
                <p className="font-display mt-2 max-w-md text-xl font-bold text-[#a92f64]">
                  {birthdayConfig.hiddenKittenMessage}
                </p>
                <button
                  type="button"
                  onClick={handleReplayKitten}
                  className="storybook-btn-secondary mt-4 flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Hide Kitten Again</span>
                </button>
              </motion.div>
            )}

            {wrongSpotMsg && !kittenFound && (
              <p className="mt-4 text-sm font-bold text-[#b84476]">{wrongSpotMsg}</p>
            )}
          </div>
        )}

        {/* C: Mystery Gift Boxes */}
        {activeTab === 'boxes' && (
          <div className="flex flex-col items-center text-center">
            <h3 className="font-display text-xl font-bold text-[#492842]">
              Pick a Mystery Gift Box
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#6f4868]">
              Each wrapped box hides a different birthday surprise.
            </p>
            <div className="mt-5 grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
              {birthdayConfig.mysteryBoxes.map((box) => {
                const isOpen = !!openedBoxes[box.id];
                return (
                  <button
                    key={box.id}
                    type="button"
                    onClick={() => handleOpenMysteryBox(box.id)}
                    className="flex min-h-[195px] flex-col items-center justify-center rounded-2xl border-2 p-5 text-center transition-transform hover:-translate-y-1 active:scale-97"
                    style={{
                      background: isOpen ? '#fffaf6' : box.boxColor,
                      borderColor: isOpen ? box.boxColor : 'rgba(255,255,255,0.9)',
                    }}
                  >
                    {!isOpen ? (
                      <>
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 shadow-sm">
                          <Gift className="h-9 w-9 text-[#5b3054]" />
                        </div>
                        <span className="font-display mt-3 text-lg font-bold text-[#45213e]">
                          {box.label}
                        </span>
                        <span className="mt-1 text-xs font-bold text-[#5d3354]">
                          Tap to unwrap
                        </span>
                      </>
                    ) : (
                      <>
                        <CuteCatIllustration
                          fur={box.revealKind === 'kitten' ? '#ffd9b3' : '#fff8f2'}
                          accent="#e84e89"
                          holding={box.revealKind === 'wish' ? 'star' : box.revealKind === 'kitten' ? 'heart' : 'flower'}
                          size={62}
                        />
                        <h4 className="font-display mt-2 text-lg font-bold text-[#a92f64]">
                          {box.title}
                        </h4>
                        <p className="mt-1 text-sm font-semibold leading-snug text-[#54324d]">
                          {box.message}
                        </p>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* D: The Love Meter */}
        {activeTab === 'meter' && (
          <div className="flex flex-col items-center py-4 text-center">
            <h3 className="font-display text-xl font-bold text-[#492842]">
              Measuring how special you are...
            </h3>

            <div className="mt-6 w-full max-w-md">
              <div className="mb-2 flex items-center justify-between text-sm font-bold text-[#6e4665]">
                <span>Cuteness Level</span>
                <span className="tabular-nums text-[#cf3070]">{meterState.displayPercent}%</span>
              </div>
              <div
                className={`h-8 w-full overflow-hidden rounded-full border-2 border-pink-200 bg-pink-50 p-1 ${
                  meterState.overflowed ? 'animate-shake' : ''
                }`}
              >
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${Math.min(100, meterState.displayPercent)}%`,
                    background: meterState.overflowed
                      ? 'linear-gradient(90deg, #ff4d8d, #ffbe3b, #b17dff)'
                      : 'linear-gradient(90deg, #ff9ec2, #f15291)',
                  }}
                />
              </div>
              <p
                className={`font-display mt-4 text-xl font-bold ${
                  meterState.overflowed ? 'text-[#c92a6a]' : 'text-[#5b3553]'
                }`}
              >
                {meterState.statusLabel}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleTapMeter}
                className="storybook-btn-primary font-display flex min-h-[48px] items-center gap-2 rounded-full px-7 py-2.5 text-base font-bold"
              >
                <Sparkles className="h-4 w-4" />
                <span>{meterState.overflowed ? 'TAP FOR MORE LOVE' : 'MEASURE CUTENESS'}</span>
              </button>
              {meterTaps > 0 && (
                <button
                  type="button"
                  onClick={() => setMeterTaps(0)}
                  className="storybook-btn-secondary min-h-[48px] rounded-full px-5 py-2 text-sm font-bold"
                >
                  Reset Meter
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="storybook-btn-primary font-display mt-6 flex min-h-[48px] items-center gap-2 rounded-full px-8 py-3 text-base font-bold whitespace-nowrap"
      >
        <span>MAKE A BIRTHDAY WISH</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.section>
  );
}
