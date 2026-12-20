import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MailOpen, ArrowRight } from 'lucide-react';
import { birthdayConfig } from '../config/birthdayConfig';
import { findNextUnopenedWishIndex } from '../utils/birthdayLogic';
import { soundEngine } from '../utils/soundEngine';
import { CuteCatIllustration } from './CuteCatIllustration';

interface WishesSceneProps {
  onNext: () => void;
  onPulse: () => void;
}

const FUR_COLORS = ['#fff7f2', '#ffe0bd', '#e4e8f4', '#ffd8e8', '#fff0d9', '#f0e4ff'];
const HOLDINGS: Array<'heart' | 'star' | 'flower'> = ['heart', 'star', 'flower', 'star', 'flower', 'heart'];

export function WishesScene({ onNext, onPulse }: WishesSceneProps) {
  const [openedIds, setOpenedIds] = useState<Set<string>>(() => new Set([birthdayConfig.wishes[0].id]));

  const handleToggleWish = (id: string) => {
    const isAlreadyOpen = openedIds.has(id);
    soundEngine.playPop(isAlreadyOpen ? 0.92 : 1.18);
    if (!isAlreadyOpen) {
      setOpenedIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      onPulse();
    }
  };

  const handleOpenAnother = () => {
    const wishIds = birthdayConfig.wishes.map((w) => w.id);
    const nextIdx = findNextUnopenedWishIndex(birthdayConfig.wishes.length, openedIds, wishIds);
    if (nextIdx >= 0) {
      const nextWish = birthdayConfig.wishes[nextIdx];
      handleToggleWish(nextWish.id);
    } else {
      // All wishes already opened — celebrate with a gentle chime & confetti
      soundEngine.playSparkleChime(true);
      onPulse();
    }
  };

  const allOpened = openedIds.size >= birthdayConfig.wishes.length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.35 }}
      className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 pt-20 pb-28 sm:pt-24"
    >
      <div className="mb-5 text-center">
        <p className="font-body text-sm font-bold tracking-wide text-[#7c3d6a]">
          {openedIds.size} of {birthdayConfig.wishes.length} envelopes opened
        </p>
        <h2 className="font-display text-3d-berry mt-1 text-3xl font-bold sm:text-4xl">
          Beautiful Birthday Wishes for {birthdayConfig.herName}
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[#6e4665] sm:text-base">
          Tap any floating envelope to open the note inside.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {birthdayConfig.wishes.map((wish, idx) => {
          const isOpen = openedIds.has(wish.id);
          return (
            <motion.button
              key={wish.id}
              type="button"
              onClick={() => handleToggleWish(wish.id)}
              whileTap={{ scale: 0.97 }}
              whileHover={{ y: -3 }}
              className="group relative flex min-h-[188px] w-full flex-col justify-between rounded-3xl p-5 text-left transition-shadow focus-visible:outline-rose-500"
              style={{
                background: isOpen ? '#fffaf6' : wish.accentBg,
                border: `2px solid ${wish.accentBorder}`,
                boxShadow: isOpen
                  ? '0 14px 28px rgba(132, 68, 114, 0.16)'
                  : '0 8px 20px rgba(132, 68, 114, 0.12)',
              }}
              aria-expanded={isOpen}
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold" style={{ color: wish.accentText }}>
                    {wish.subtitle} · {wish.title}
                  </span>
                  <h3 className="font-display mt-0.5 text-xl font-bold text-[#492842]">
                    {wish.title}
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80">
                  {isOpen ? (
                    <MailOpen className="h-5 w-5" style={{ color: wish.accentText }} />
                  ) : (
                    <Mail className="h-5 w-5" style={{ color: wish.accentText }} />
                  )}
                </div>
              </div>

              {isOpen ? (
                <div className="mt-3 flex items-end justify-between gap-3">
                  <p className="text-sm leading-relaxed font-semibold text-[#54324d]">
                    “{wish.message}”
                  </p>
                  <CuteCatIllustration
                    fur={FUR_COLORS[idx % FUR_COLORS.length]}
                    accent={wish.accentText}
                    holding={HOLDINGS[idx % HOLDINGS.length]}
                    size={54}
                    className="shrink-0"
                  />
                </div>
              ) : (
                <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3">
                  <span className="text-sm font-bold" style={{ color: wish.accentText }}>
                    Tap to open envelope
                  </span>
                  <CuteCatIllustration
                    fur={FUR_COLORS[idx % FUR_COLORS.length]}
                    accent={wish.accentText}
                    holding="heart"
                    size={42}
                    className="shrink-0 opacity-90"
                  />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleOpenAnother}
          className="storybook-btn-secondary font-display min-h-[46px] rounded-full px-6 py-2.5 text-base font-bold whitespace-nowrap"
        >
          {allOpened ? 'CELEBRATE ALL WISHES ✨' : 'OPEN ANOTHER WISH 💌'}
        </button>

        <button
          type="button"
          onClick={onNext}
          className="storybook-btn-primary font-display flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 text-base font-bold whitespace-nowrap"
        >
          <span>PLAY MINI SURPRISES</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.section>
  );
}
