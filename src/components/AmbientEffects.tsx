import { useEffect, useRef } from 'react';
import { soundEngine } from '../utils/soundEngine';

interface AmbientEffectsProps {
  mode: 'dreamy' | 'party' | 'twilight' | 'sunset' | 'finale';
  burstKey: number;
}

const BUTTERFLIES = [
  { left: '10%', top: '22%', color: '#ff9ec2', delay: '0s' },
  { left: '84%', top: '28%', color: '#c4b0ff', delay: '1.3s' },
  { left: '72%', top: '62%', color: '#9ee2ff', delay: '2.4s' },
];

const PETALS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.3 + 4) % 96}%`,
  delay: `${(i * 0.65) % 6}s`,
  duration: `${6 + (i % 4) * 1.4}s`,
  color: i % 3 === 0 ? '#ffb5d1' : i % 3 === 1 ? '#ffd6c0' : '#e0ccff',
  size: 10 + (i % 3) * 4,
}));

const CONFETTI = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${50 + Math.cos(i * 0.9) * 18}%`,
  top: `${42 + Math.sin(i * 1.1) * 10}%`,
  dx: Math.cos((i / 30) * Math.PI * 2) * (160 + (i % 4) * 65),
  dy: Math.sin((i / 30) * Math.PI * 2) * (130 + (i % 3) * 55) - 60,
  rot: (i % 2 === 0 ? 1 : -1) * (180 + i * 18),
  color: ['#ff6ba6', '#ffd166', '#b89eff', '#7cd6ff', '#ffb38a', '#ffffff'][i % 6],
  isHeart: i % 4 === 0,
}));

export function AmbientEffects({ mode, burstKey }: AmbientEffectsProps) {
  const fwCanvasRef = useRef<HTMLCanvasElement>(null);

  // Canvas fireworks only during the final celebration
  useEffect(() => {
    if (mode !== 'finale') return;
    const canvas = fwCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reducedMotion) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      color: string;
      size: number;
    }

    const sparks: Spark[] = [];
    const palette = ['#ff8fbd', '#ffd76d', '#c5b0ff', '#8ee0ff', '#ffc49b', '#fff5f8'];

    const launchFirework = () => {
      const cx = width * (0.15 + Math.random() * 0.7);
      const cy = height * (0.14 + Math.random() * 0.36);
      const color = palette[Math.floor(Math.random() * palette.length)];
      const count = 28;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.14;
        const speed = 1.4 + Math.random() * 2.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 52 + Math.floor(Math.random() * 28),
          color: i % 4 === 0 ? '#ffffff' : color,
          size: 2.5 + Math.random() * 2.2,
        });
      }
      soundEngine.playFireworkPop();
    };

    launchFirework();
    const timer = window.setInterval(launchFirework, 1450);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        const alpha = 1 - s.life / s.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [mode]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {/* Subtle fluttering pastel butterflies in dreamy/party modes */}
      {(mode === 'dreamy' || mode === 'party') &&
        BUTTERFLIES.map((b, idx) => (
          <svg
            key={idx}
            className="animate-flutter absolute opacity-85"
            style={{ left: b.left, top: b.top, animationDelay: b.delay }}
            width="28"
            height="22"
            viewBox="0 0 28 22"
            fill="none"
          >
            <ellipse cx="9" cy="8" rx="7" ry="5.5" transform="rotate(-18 9 8)" fill={b.color} />
            <ellipse cx="19" cy="8" rx="7" ry="5.5" transform="rotate(18 19 8)" fill={b.color} />
            <ellipse cx="10" cy="15" rx="4.5" ry="3.8" transform="rotate(-12 10 15)" fill="#fff4f8" opacity="0.85" />
            <ellipse cx="18" cy="15" rx="4.5" ry="3.8" transform="rotate(12 18 15)" fill="#fff4f8" opacity="0.85" />
            <rect x="13" y="5" width="2" height="12" rx="1" fill="#6b4462" />
          </svg>
        ))}

      {/* Gentle twilight stars for Make a Wish */}
      {mode === 'twilight' &&
        Array.from({ length: 18 }, (_, i) => (
          <div
            key={i}
            className="animate-twinkle absolute rounded-full bg-amber-100"
            style={{
              left: `${(i * 17 + 7) % 94}%`,
              top: `${(i * 13 + 6) % 58}%`,
              width: i % 3 === 0 ? 5 : 3,
              height: i % 3 === 0 ? 5 : 3,
              animationDelay: `${(i * 0.35) % 2.4}s`,
            }}
          />
        ))}

      {/* Floating sunset petals / finale confetti rain */}
      {(mode === 'sunset' || mode === 'finale') &&
        PETALS.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: '-24px',
              width: p.size,
              height: p.size * 0.65,
              backgroundColor: p.color,
              animation: `fallPetal ${p.duration} linear ${p.delay} infinite`,
            }}
          />
        ))}

      {/* Fireworks canvas for Scene 7 finale */}
      {mode === 'finale' && <canvas ref={fwCanvasRef} className="absolute inset-0 w-full h-full" />}

      {/* One-shot CSS confetti/heart burst overlay synced to burstKey */}
      {burstKey > 0 && (
        <div key={burstKey} className="absolute inset-0">
          {CONFETTI.map((c) => (
            <span
              key={c.id}
              className="absolute font-bold select-none"
              style={{
                left: c.left,
                top: c.top,
                color: c.color,
                fontSize: c.isHeart ? '18px' : '11px',
                transition: 'transform 1.15s cubic-bezier(0.16, 1, 0.3, 1), opacity 1.15s ease-out',
                animation: `burstPop-${c.id % 3} 1.2s ease-out forwards`,
                ['--dx' as string]: `${c.dx}px`,
                ['--dy' as string]: `${c.dy}px`,
                ['--rot' as string]: `${c.rot}deg`,
              }}
            >
              {c.isHeart ? '♥' : '■'}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
