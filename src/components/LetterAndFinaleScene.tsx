import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MailOpen, RotateCcw, Sparkles, X } from 'lucide-react';
import { birthdayConfig } from '../config/birthdayConfig';
import { getTypewriterText } from '../utils/birthdayLogic';
import { soundEngine } from '../utils/soundEngine';
import { CuteCatIllustration } from './CuteCatIllustration';

interface LetterAndFinaleSceneProps {
  mode: 'letter' | 'finale';
  onEnterFinale: () => void;
  onReplay: () => void;
  onPulse: () => void;
}

export function LetterAndFinaleScene({
  mode,
  onEnterFinale,
  onReplay,
  onPulse,
}: LetterAndFinaleSceneProps) {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [showHug, setShowHug] = useState(false);

  const fullText = birthdayConfig.letterMessage;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!envelopeOpen) return;
    if (reducedMotion) {
      setCharCount(fullText.length);
      return;
    }
    setCharCount(0);
    const interval = window.setInterval(() => {
      setCharCount((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return fullText.length;
        }
        return prev + 2;
      });
    }, 28);
    return () => window.clearInterval(interval);
  }, [envelopeOpen, fullText.length, reducedMotion]);

  const handleOpenEnvelope = () => {
    soundEngine.playSparkleChime(true);
    soundEngine.playMeow(1.06);
    setEnvelopeOpen(true);
    onPulse();
  };

  const handleShowFullLetter = () => {
    soundEngine.playPop(1);
    setCharCount(fullText.length);
  };

  const handleTriggerHug = () => {
    soundEngine.playHugChime();
    setShowHug(true);
    onPulse();
  };

  if (mode === 'letter') {
    const displayed = getTypewriterText(fullText, charCount);
    const typingDone = charCount >= fullText.length;

    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 pt-20 pb-12"
      >
        {!envelopeOpen ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="storybook-panel flex w-full flex-col items-center rounded-3xl px-6 py-8 text-center sm:px-10"
          >
            <CuteCatIllustration fur="#fff2e2" accent="#f25c93" holding="heart" size={90} />
            <h2
              className="font-display mt-3 text-3xl font-bold text-[#4e2647] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {birthdayConfig.letterIntro}
            </h2>
            <p className="mt-2 max-w-sm text-sm font-semibold text-[#75486b]">
              Sealed with a glowing little heart, just for {birthdayConfig.herName}.
            </p>

            {/* Tactile envelope button with heart seal */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="group relative mt-6 flex h-36 w-64 items-center justify-center rounded-2xl border-2 border-[#f6bdd4] bg-gradient-to-b from-[#fffaf6] to-[#ffe6ef] shadow-lg transition-transform hover:-translate-y-1 active:scale-97"
              aria-label="Open sealed birthday letter envelope"
            >
              <div
                className="absolute inset-x-0 top-0 h-16 rounded-t-2xl border-b-2 border-[#f4b3cc]/60 bg-[#ffd5e5]"
                style={{ clipPath: 'polygon(0 0, 100% 0, 50% 95%)' }}
              />
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-b from-[#ff7eb3] to-[#e44885] shadow-md transition-transform group-hover:scale-105">
                <Heart className="h-7 w-7 fill-white text-white" />
              </div>
            </button>

            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="storybook-btn-primary font-display mt-6 flex min-h-[50px] items-center gap-2 rounded-full px-8 py-3 text-base font-bold"
            >
              <MailOpen className="h-5 w-5" />
              <span>READ YOUR SPECIAL LETTER 💌</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="storybook-panel flex w-full flex-col rounded-3xl p-6 sm:p-9"
          >
            <div className="mb-3 flex items-center justify-between border-b border-pink-200/80 pb-3">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#c53b73]">
                  Personal Birthday Letter · {birthdayConfig.birthdayDate}
                </p>
                <h3 className="font-display text-xl font-bold text-[#492842]">
                  For {birthdayConfig.herName}
                </h3>
              </div>
              {!typingDone && (
                <button
                  type="button"
                  onClick={handleShowFullLetter}
                  className="rounded-full bg-pink-100 px-3 py-1.5 text-xs font-bold text-[#a92e64] hover:bg-pink-200"
                >
                  Show Full Letter
                </button>
              )}
            </div>

            <div className="soft-scroll max-h-[50vh] overflow-y-auto pr-2">
              <p className="font-handwriting whitespace-pre-line text-2xl leading-relaxed font-semibold text-[#47243f] sm:text-[1.72rem]">
                {displayed}
              </p>
            </div>

            <div className="mt-5 flex flex-col items-center gap-3 border-t border-pink-200/80 pt-5 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="flex items-center gap-3">
                <CuteCatIllustration fur="#fff2e2" accent="#f25c93" holding="heart" size={58} />
                <p className="font-display text-base font-bold text-[#b82e67]">
                  {birthdayConfig.letterClosing}
                </p>
              </div>
              <button
                type="button"
                onClick={onEnterFinale}
                className="storybook-btn-primary font-display flex min-h-[48px] items-center gap-2 rounded-full px-6 py-2.5 text-base font-bold whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" />
                <span>ONE LAST SURPRISE 🎆</span>
              </button>
            </div>
          </motion.div>
        )}
      </motion.section>
    );
  }

  // Final Celebration Scene
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pointer-events-none flex min-h-screen w-full flex-col items-center justify-between px-4 pt-20 pb-8 text-center sm:pt-24 sm:pb-10"
    >
      <div className="pointer-events-auto max-w-3xl">
        <motion.h1
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.55 }}
          className="font-display text-3d-pink text-4xl font-bold tracking-tight sm:text-6xl"
          style={{ textWrap: 'balance' }}
        >
          {birthdayConfig.finalHeadlinePrefix} {birthdayConfig.herName}! 💗
        </motion.h1>
        <p className="font-display mt-3 text-lg font-bold tracking-wide text-[#5a264f] sm:text-2xl">
          {birthdayConfig.finalTagline}
        </p>
      </div>

      {/* Keep center 3D dancing cats, cake, and fireworks clear */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 pb-2">
        <button
          type="button"
          onClick={onReplay}
          className="storybook-btn-secondary font-display flex min-h-[50px] items-center gap-2 rounded-full px-7 py-3 text-base font-bold whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          <span>REPLAY THE MAGIC 🔄</span>
        </button>

        <button
          type="button"
          onClick={handleTriggerHug}
          className="storybook-btn-primary font-display flex min-h-[50px] items-center gap-2 rounded-full px-8 py-3 text-base font-bold whitespace-nowrap"
        >
          <Heart className="h-4 w-4 fill-white" />
          <span>ONE MORE HUG! 🐱</span>
        </button>
      </div>

      {/* Full-screen adorable animated cat hug modal */}
      <AnimatePresence>
        {showHug && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#3f1c3a]/70 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Virtual cat hug"
          >
            <motion.div
              initial={{ scale: 0.72, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="storybook-panel relative flex w-full max-w-md flex-col items-center rounded-3xl px-8 py-9 text-center"
            >
              <button
                type="button"
                onClick={() => setShowHug(false)}
                aria-label="Close hug dialog"
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-pink-100 text-[#6e2f5b] hover:bg-pink-200"
              >
                <X className="h-5 w-5" />
              </button>

              <motion.div
                animate={{ scale: [1, 1.09, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="flex items-center justify-center gap-2"
              >
                <CuteCatIllustration fur="#fff7f0" accent="#ff6ba6" holding="heart" size={112} />
                <CuteCatIllustration fur="#ffd9b3" accent="#c77dff" holding="heart" size={102} />
              </motion.div>

              <h3 className="font-display mt-4 text-3xl font-bold text-[#c12c69]">
                *SQUEEEEEEZE!*
              </h3>
              <p className="mt-2 text-base font-bold text-[#562e4d]">
                The biggest, warmest birthday cat hug in the whole universe for you, {birthdayConfig.herName}! 💗
              </p>

              <button
                type="button"
                onClick={() => setShowHug(false)}
                className="storybook-btn-primary font-display mt-6 min-h-[46px] rounded-full px-7 py-2.5 text-base font-bold"
              >
                Aww, Thank You! 💗
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
