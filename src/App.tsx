import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { birthdayConfig } from './config/birthdayConfig';
import {
  SCENE_TITLES,
  SceneIndex,
  TOTAL_SCENES,
  canAdvanceParade,
  clampScene,
  getActiveLyricIndex,
  getProgressLabel,
  getSongLyrics,
} from './utils/birthdayLogic';
import { SONG_DURATION_SEC, soundEngine } from './utils/soundEngine';
import { BirthdayStage3D } from './components/BirthdayStage3D';
import { AmbientEffects } from './components/AmbientEffects';
import { WishesScene } from './components/WishesScene';
import { MiniSurprisesScene } from './components/MiniSurprisesScene';
import { MakeAWishScene } from './components/MakeAWishScene';
import { LetterAndFinaleScene } from './components/LetterAndFinaleScene';

export default function App() {
  const [sceneIndex, setSceneIndex] = useState<SceneIndex>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 2;
      const requested = Number(params.get('scene'));
      if (requested >= 1 && requested <= TOTAL_SCENES) return clampScene(requested);
    }
    return 1;
  });

  const [muted, setMuted] = useState(!birthdayConfig.enableMusic);
  const [giftOpened, setGiftOpened] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [celebrationPulse, setCelebrationPulse] = useState(0);

  // Scene 2: Cat Parade state
  const [visibleCatCount, setVisibleCatCount] = useState(1);
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const [paradeGiftOpened, setParadeGiftOpened] = useState(false);

  // Scene 3: Birthday Song state
  const [songPlaying, setSongPlaying] = useState(false);
  const [songElapsed, setSongElapsed] = useState(0);
  const [songFinished, setSongFinished] = useState(false);

  // Scene 6: Make a Wish state
  const [candlesBlown, setCandlesBlown] = useState(false);

  // Scene 7: Letter / Finale state
  const [letterMode, setLetterMode] = useState<'letter' | 'finale'>('letter');

  const shakeTimerRef = useRef<number | null>(null);
  const lyrics = useMemo(() => getSongLyrics(birthdayConfig.herName), []);
  const activeLyricIdx = songPlaying || songFinished ? getActiveLyricIndex(songElapsed, lyrics) : 0;

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  const triggerPulse = useCallback(() => {
    setCelebrationPulse((n) => n + 1);
    setBurstKey((n) => n + 1);
  }, []);

  const triggerShake = useCallback(() => {
    setScreenShake(true);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setScreenShake(false), 450);
  }, []);

  const goToScene = useCallback((next: SceneIndex) => {
    soundEngine.unlock();
    if (next !== 3) {
      soundEngine.stopBirthdaySong();
      setSongPlaying(false);
    }
    setSceneIndex(next);
    soundEngine.playPop(1.06);
  }, []);

  const handleToggleMute = () => {
    soundEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  };

  // Scene 1: Open the secret gift
  const handleOpenGift = useCallback(() => {
    if (giftOpened) return;
    soundEngine.unlock();
    soundEngine.playGiftExplosion();
    setGiftOpened(true);
    triggerShake();
    triggerPulse();
  }, [giftOpened, triggerPulse, triggerShake]);

  // Scene 2: Sequential cat arrivals + optional manual step
  const handleNextCat = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playFootstep();
    if (canAdvanceParade(visibleCatCount, birthdayConfig.paradeCats.length)) {
      const nextIdx = visibleCatCount;
      setVisibleCatCount((c) => c + 1);
      setActiveCatIndex(nextIdx);
      soundEngine.playMeow(0.95 + (nextIdx % 3) * 0.14);
      triggerPulse();
    } else {
      setActiveCatIndex((prev) => (prev + 1) % birthdayConfig.paradeCats.length);
      soundEngine.playPop(1.1);
    }
  }, [visibleCatCount, triggerPulse]);

  const handleParadeGiftTap = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playSparkleChime(true);
    soundEngine.playMeow(1.16);
    setParadeGiftOpened(true);
    setActiveCatIndex(4);
    triggerPulse();
  }, [triggerPulse]);

  // Scene 3: Play / Replay / Pause Birthday Song
  const handleStartSong = useCallback(() => {
    soundEngine.unlock();
    setSongFinished(false);
    setSongElapsed(0);
    setSongPlaying(true);
    soundEngine.playBirthdaySong(
      (sec) => setSongElapsed(sec),
      () => {
        setSongPlaying(false);
        setSongFinished(true);
        triggerPulse();
        soundEngine.playSparkleChime(true);
      },
    );
  }, [triggerPulse]);

  const handleStopSong = useCallback(() => {
    soundEngine.stopBirthdaySong();
    setSongPlaying(false);
  }, []);

  // Gentle auto-play song when arriving on Scene 3 (since user already interacted)
  useEffect(() => {
    if (sceneIndex === 3 && !songPlaying && !songFinished) {
      const id = window.setTimeout(() => {
        handleStartSong();
      }, 450);
      return () => window.clearTimeout(id);
    }
  }, [sceneIndex, songPlaying, songFinished, handleStartSong]);

  // Cleanly reset entire birthday adventure for replay
  const handleReplayAll = useCallback(() => {
    soundEngine.stopBirthdaySong();
    soundEngine.playSparkleChime(true);
    setGiftOpened(false);
    setVisibleCatCount(1);
    setActiveCatIndex(0);
    setParadeGiftOpened(false);
    setSongPlaying(false);
    setSongElapsed(0);
    setSongFinished(false);
    setCandlesBlown(false);
    setLetterMode('letter');
    setSceneIndex(1);
    triggerPulse();
  }, [triggerPulse]);

  const ambientMode =
    sceneIndex === 6
      ? 'twilight'
      : sceneIndex === 7
        ? letterMode === 'finale'
          ? 'finale'
          : 'sunset'
        : giftOpened || sceneIndex >= 2
          ? 'party'
          : 'dreamy';

  const activeCat = birthdayConfig.paradeCats[activeCatIndex] ?? birthdayConfig.paradeCats[0];
  const isDarkScene = sceneIndex === 6;

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden ${screenShake ? 'animate-shake' : ''}`}
      data-scene={sceneIndex}
    >
      {/* Persistent 3D Pastel Storybook Stage */}
      <BirthdayStage3D
        sceneIndex={sceneIndex}
        giftOpened={giftOpened}
        visibleCatCount={visibleCatCount}
        activeCatIndex={activeCatIndex}
        songPlaying={songPlaying}
        candlesBlown={candlesBlown}
        celebrationPulse={celebrationPulse}
        letterMode={letterMode}
        onGiftTap={handleOpenGift}
        onParadeGiftTap={handleParadeGiftTap}
      />

      {/* Lightweight CSS butterflies, twilight stars, sunset petals, confetti & finale fireworks */}
      <AmbientEffects mode={ambientMode} burstKey={burstKey} />

      {/* Minimal sticky top HUD bar (compact height, well under 15% mobile viewport cap) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4">
        <div
          className={`pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold sm:text-sm ${
            isDarkScene
              ? 'border border-white/25 bg-[#2f1d44]/85 text-[#fff4f9]'
              : 'border border-white/90 bg-[#fff8f0]/90 text-[#5b2d52]'
          } shadow-sm`}
        >
          <span className="whitespace-nowrap">{getProgressLabel(sceneIndex)}</span>
          <span className="hidden opacity-45 sm:inline" aria-hidden="true">·</span>
          <span className="hidden whitespace-nowrap sm:inline">{SCENE_TITLES[sceneIndex]}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => goToScene(clampScene(sceneIndex - 1))}
            disabled={sceneIndex === 1}
            aria-label="Previous chapter"
            className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-opacity disabled:opacity-35 ${
              isDarkScene
                ? 'border border-white/25 bg-[#2f1d44]/85 text-white hover:bg-[#41285c]'
                : 'border border-white/90 bg-[#fff8f0]/90 text-[#5b2d52] hover:bg-white'
            }`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => goToScene(clampScene(sceneIndex + 1))}
            disabled={sceneIndex === TOTAL_SCENES}
            aria-label="Next chapter"
            className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-opacity disabled:opacity-35 ${
              isDarkScene
                ? 'border border-white/25 bg-[#2f1d44]/85 text-white hover:bg-[#41285c]'
                : 'border border-white/90 bg-[#fff8f0]/90 text-[#5b2d52] hover:bg-white'
            }`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute birthday sound' : 'Mute birthday sound'}
            className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm ${
              isDarkScene
                ? 'border border-white/25 bg-[#2f1d44]/85 text-white hover:bg-[#41285c]'
                : 'border border-white/90 bg-[#fff8f0]/90 text-[#5b2d52] hover:bg-white'
            }`}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Main interactive story layer */}
      <main className="relative z-20 min-h-screen w-full">
        <AnimatePresence mode="wait">
          {/* SCENE 1: OPENING & MAGICAL GIFT EXPLOSION */}
          {sceneIndex === 1 && (
            <motion.section
              key="scene-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none flex min-h-screen w-full flex-col items-center justify-between px-4 pt-20 pb-8 text-center sm:pt-24 sm:pb-10"
            >
              <div className="pointer-events-auto max-w-2xl">
                {!giftOpened ? (
                  <motion.h1
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="font-display text-3d-berry animate-float-slow text-2xl font-bold sm:text-4xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {birthdayConfig.openingGreeting}
                  </motion.h1>
                ) : (
                  <motion.div
                    initial={{ scale: 0.78, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  >
                    <h1
                      className="font-display text-3d-pink text-4xl font-bold tracking-tight sm:text-6xl"
                      style={{ textWrap: 'balance' }}
                    >
                      {birthdayConfig.explosionHeadline}
                    </h1>
                    <p className="font-display mt-2 text-lg font-bold text-[#612755] sm:text-2xl">
                      {birthdayConfig.explosionSubheadline}
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Bottom dock leaving hero 3D cat & wrapped gift 100% unobstructed */}
              <div className="pointer-events-auto flex flex-col items-center gap-3">
                {!giftOpened ? (
                  <>
                    <p className="font-display animate-float-gentle text-base font-bold text-[#68305a] sm:text-lg">
                      {birthdayConfig.openingPrompt}
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenGift}
                      className="storybook-btn-primary font-display flex min-h-[52px] items-center gap-2 rounded-full px-8 py-3 text-lg font-bold whitespace-nowrap"
                    >
                      <Gift className="h-5 w-5" />
                      <span>{birthdayConfig.openingButton}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => goToScene(2)}
                    className="storybook-btn-primary font-display flex min-h-[52px] items-center gap-2 rounded-full px-8 py-3 text-lg font-bold whitespace-nowrap"
                  >
                    <span>MEET THE BIRTHDAY CATS</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                )}
              </div>
            </motion.section>
          )}

          {/* SCENE 2: THE BIRTHDAY CAT PARADE */}
          {sceneIndex === 2 && (
            <motion.section
              key="scene-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none flex min-h-screen w-full flex-col items-center justify-between px-4 pt-20 pb-6 text-center sm:pt-22 sm:pb-8"
            >
              <div className="pointer-events-auto max-w-xl">
                <h2 className="font-display text-3d-berry text-2xl font-bold sm:text-4xl">
                  The Birthday Cat Parade
                </h2>
                <p className="mt-1 text-sm font-bold text-[#75436b]">
                  {visibleCatCount} of {birthdayConfig.paradeCats.length} birthday cats arrived
                </p>
              </div>

              {/* Compact bottom dock card displaying the active cat's message */}
              <div className="pointer-events-auto storybook-panel flex w-full max-w-xl flex-col items-center gap-3 rounded-3xl p-4 sm:p-5">
                <div className="text-center">
                  <p className="text-xs font-bold tracking-wide text-[#bf3770]">
                    {activeCat.name} · {activeCat.role}
                  </p>
                  <p className="font-display mt-1 text-xl font-bold text-[#492842] sm:text-2xl">
                    {activeCat.id === 'gift' && paradeGiftOpened
                      ? activeCat.mysteryRevealMessage
                      : activeCat.message}
                  </p>
                </div>

                {/* Cat switcher chips */}
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {birthdayConfig.paradeCats.map((c, idx) => {
                    const unlocked = idx < visibleCatCount;
                    const active = idx === activeCatIndex;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          setActiveCatIndex(idx);
                          soundEngine.playMeow(0.95 + (idx % 3) * 0.14);
                        }}
                        className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-bold transition-colors disabled:opacity-35 ${
                          active
                            ? 'bg-[#e84e89] text-white'
                            : 'bg-pink-100/90 text-[#68325a] hover:bg-pink-200'
                        }`}
                      >
                        {idx + 1}. {c.name}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {activeCat.id === 'gift' && !paradeGiftOpened && (
                    <button
                      type="button"
                      onClick={handleParadeGiftTap}
                      className="storybook-btn-secondary font-display flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
                    >
                      <Gift className="h-4 w-4 text-[#8c52d6]" />
                      <span>Open Tux&apos;s Gift</span>
                    </button>
                  )}

                  {canAdvanceParade(visibleCatCount, birthdayConfig.paradeCats.length) ? (
                    <button
                      type="button"
                      onClick={handleNextCat}
                      className="storybook-btn-primary font-display flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-base font-bold whitespace-nowrap"
                    >
                      <span>WELCOME NEXT CAT</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToScene(3)}
                      className="storybook-btn-primary font-display flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 text-base font-bold whitespace-nowrap"
                    >
                      <Music className="h-4 w-4" />
                      <span>START THE BIRTHDAY SONG</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {/* SCENE 3: THE BIRTHDAY SONG PERFORMANCE */}
          {sceneIndex === 3 && (
            <motion.section
              key="scene-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none flex min-h-screen w-full flex-col items-center justify-between px-4 pt-20 pb-6 text-center sm:pt-24 sm:pb-8"
            >
              {/* Floating music notes */}
              {songPlaying && (
                <div className="pointer-events-none fixed inset-x-0 top-1/3 flex justify-around px-8" aria-hidden="true">
                  <span className="animate-note-float text-3xl text-[#e84e89]">♪</span>
                  <span className="animate-note-float text-4xl text-[#8d61e6]" style={{ animationDelay: '0.6s' }}>♫</span>
                  <span className="animate-note-float text-3xl text-[#f59f00]" style={{ animationDelay: '1.2s' }}>♪</span>
                </div>
              )}

              <div className="pointer-events-auto max-w-2xl">
                <p className="text-xs font-bold tracking-wide text-[#75406b]">
                  Birthday Choir &amp; Tiny Piano Performance
                </p>
                <motion.h2
                  key={activeLyricIdx}
                  initial={{ scale: 0.92, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="font-display text-3d-pink mt-1 text-3xl font-bold sm:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  {lyrics[Math.max(0, activeLyricIdx)]?.text}
                </motion.h2>
              </div>

              <div className="pointer-events-auto storybook-panel flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl p-4 sm:p-5">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-purple-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ff7eb3] via-[#a78bfa] to-[#60c5ff] transition-all duration-150"
                    style={{ width: `${Math.min(100, (songElapsed / SONG_DURATION_SEC) * 100)}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {!songPlaying ? (
                    <button
                      type="button"
                      onClick={handleStartSong}
                      className="storybook-btn-secondary font-display flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
                    >
                      {songFinished ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      <span>{songFinished ? 'Sing Again' : 'Play Birthday Song'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopSong}
                      className="storybook-btn-secondary font-display flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
                    >
                      <Pause className="h-4 w-4" />
                      <span>Pause Song</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => goToScene(4)}
                    className="storybook-btn-primary font-display flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-base font-bold whitespace-nowrap"
                  >
                    <span>OPEN BIRTHDAY WISHES</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* SCENE 4: BEAUTIFUL BIRTHDAY WISHES */}
          {sceneIndex === 4 && (
            <WishesScene
              key="scene-4"
              onNext={() => goToScene(5)}
              onPulse={triggerPulse}
            />
          )}

          {/* SCENE 5: INTERACTIVE MINI SURPRISES */}
          {sceneIndex === 5 && (
            <MiniSurprisesScene
              key="scene-5"
              onNext={() => goToScene(6)}
              onPulse={triggerPulse}
            />
          )}

          {/* SCENE 6: MAKE A WISH — BIRTHDAY CAKE MOMENT */}
          {sceneIndex === 6 && (
            <MakeAWishScene
              key="scene-6"
              candlesBlown={candlesBlown}
              onBlowCandles={() => {
                setCandlesBlown(true);
                triggerPulse();
              }}
              onNext={() => {
                setLetterMode('letter');
                goToScene(7);
              }}
            />
          )}

          {/* SCENE 7: FINAL PERSONAL LETTER & GRAND CELEBRATION */}
          {sceneIndex === 7 && (
            <LetterAndFinaleScene
              key={`scene-7-${letterMode}`}
              mode={letterMode}
              onEnterFinale={() => {
                setLetterMode('finale');
                soundEngine.playGiftExplosion();
                triggerPulse();
              }}
              onReplay={handleReplayAll}
              onPulse={triggerPulse}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
