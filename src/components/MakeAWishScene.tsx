import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Mic, MicOff, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface MakeAWishSceneProps {
  candlesBlown: boolean;
  onBlowCandles: () => void;
  onNext: () => void;
}

export function MakeAWishScene({ candlesBlown, onBlowCandles, onNext }: MakeAWishSceneProps) {
  const [micActive, setMicActive] = useState(false);
  const [micMessage, setMicMessage] = useState('');
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const stopMic = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setMicActive(false);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  useEffect(() => {
    if (candlesBlown && micActive) {
      stopMic();
    }
  }, [candlesBlown, micActive]);

  const handleToggleMic = async () => {
    if (micActive) {
      stopMic();
      setMicMessage('');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicMessage('Microphone blow is not available here — tap Make My Wish instead!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      setMicActive(true);
      setMicMessage('Listening for your gentle blow toward the screen...');

      const checkVolume = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) sum += data[i];
        const avg = sum / data.length;
        if (avg > 52) {
          stopMic();
          setMicMessage('');
          audioCtx.close().catch(() => {});
          onBlowCandles();
          return;
        }
        rafRef.current = requestAnimationFrame(checkVolume);
      };
      rafRef.current = requestAnimationFrame(checkVolume);
    } catch {
      setMicMessage('Could not access microphone — tap Make My Wish to blow out the candles!');
    }
  };

  const handleWishButton = () => {
    soundEngine.playCandleBlow();
    onBlowCandles();
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="pointer-events-none flex min-h-screen w-full flex-col items-center justify-between px-4 pt-20 pb-8 sm:pt-24 sm:pb-10"
    >
      {/* Top poetic heading leaving center 3D cake & candles completely clear */}
      <div className="pointer-events-auto max-w-xl text-center">
        {!candlesBlown ? (
          <>
            <h2 className="font-display text-3d-gold text-3xl font-bold sm:text-4xl">
              Okayyy, birthday girl... it&apos;s time to make a wish! ✨
            </h2>
            <p className="mt-2 text-base font-semibold text-[#ffeef6] sm:text-lg">
              Close your eyes, make a beautiful wish, and blow out your candles!
            </p>
          </>
        ) : (
          <motion.div initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <h2 className="font-display text-3d-gold text-3xl font-bold sm:text-5xl">
              MAY YOUR SECRET WISH COME TRUE! 🌟
            </h2>
            <p className="mt-2 text-base font-semibold text-[#fff1d9]">
              All the birthday cats are cheering for you!
            </p>
          </motion.div>
        )}
      </div>

      {/* Bottom dock action area */}
      <div className="pointer-events-auto flex w-full max-w-lg flex-col items-center gap-3 text-center">
        {!candlesBlown ? (
          <div className="storybook-panel-dark flex w-full flex-col items-center gap-3 rounded-3xl p-5">
            <button
              type="button"
              onClick={handleWishButton}
              className="storybook-btn-primary font-display flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-8 py-3 text-lg font-bold sm:w-auto"
            >
              <Flame className="h-5 w-5" />
              <span>MAKE MY WISH 💗</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMic}
              className="flex min-h-[40px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-[#ffeaf5] transition-colors hover:bg-white/20"
            >
              {micActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{micActive ? 'Stop Mic Listener' : 'Or Blow Using Microphone'}</span>
            </button>
            {micMessage && <p className="text-xs font-semibold text-[#ffdbe8]">{micMessage}</p>}
          </div>
        ) : (
          <motion.div
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={onNext}
              className="storybook-btn-primary font-display flex min-h-[50px] items-center gap-2 rounded-full px-8 py-3 text-lg font-bold whitespace-nowrap"
            >
              <Sparkles className="h-5 w-5" />
              <span>ONE LAST THING FOR YOU</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}
