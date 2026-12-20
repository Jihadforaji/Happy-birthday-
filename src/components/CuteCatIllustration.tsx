interface CuteCatIllustrationProps {
  fur?: string;
  accent?: string;
  holding?: 'heart' | 'flower' | 'star' | 'none';
  size?: number;
  className?: string;
}

export function CuteCatIllustration({
  fur = '#fff8f2',
  accent = '#ff7eb3',
  holding = 'heart',
  size = 68,
  className = '',
}: CuteCatIllustrationProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Ears */}
      <path d="M22 42 L26 16 L44 30 Z" fill={fur} stroke="#5d3654" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M74 42 L70 16 L52 30 Z" fill={fur} stroke="#5d3654" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M28 36 L30 23 L40 31 Z" fill="#ffb8d2" />
      <path d="M68 36 L66 23 L56 31 Z" fill="#ffb8d2" />

      {/* Head */}
      <ellipse cx="48" cy="52" rx="30" ry="26" fill={fur} stroke="#5d3654" strokeWidth="2.6" />

      {/* Cheeks */}
      <ellipse cx="29" cy="58" rx="6.5" ry="4" fill="#ffabc9" opacity="0.65" />
      <ellipse cx="67" cy="58" rx="6.5" ry="4" fill="#ffabc9" opacity="0.65" />

      {/* Glossy eyes */}
      <circle cx="36" cy="49" r="4.6" fill="#3a2136" />
      <circle cx="60" cy="49" r="4.6" fill="#3a2136" />
      <circle cx="37.6" cy="47.2" r="1.7" fill="#ffffff" />
      <circle cx="61.6" cy="47.2" r="1.7" fill="#ffffff" />

      {/* Nose & tiny w mouth */}
      <ellipse cx="48" cy="55.5" rx="3.4" ry="2.4" fill="#ff8ab5" />
      <path d="M43 59.5 Q45.5 63 48 59.5 Q50.5 63 53 59.5" stroke="#5d3654" strokeWidth="2.1" strokeLinecap="round" fill="none" />

      {/* Whiskers */}
      <path d="M16 54 L26 55.5 M15 60 L26 59" stroke="#855a7c" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M80 54 L70 55.5 M81 60 L70 59" stroke="#855a7c" strokeWidth="1.9" strokeLinecap="round" />

      {/* Tiny paws & held charm */}
      {holding === 'heart' && (
        <path
          d="M48 87 C40 80 34 74 34 69 C34 65 37.5 62.5 41.2 62.5 C44 62.5 46.5 64 48 66.5 C49.5 64 52 62.5 54.8 62.5 C58.5 62.5 62 65 62 69 C62 74 56 80 48 87 Z"
          fill={accent}
          stroke="#5d3654"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {holding === 'star' && (
        <path
          d="M48 62 L51.6 70.5 L60.8 71.2 L53.8 77 L56 86 L48 81 L40 86 L42.2 77 L35.2 71.2 L44.4 70.5 Z"
          fill="#ffd166"
          stroke="#5d3654"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      )}
      {holding === 'flower' && (
        <g>
          <circle cx="48" cy="69" r="5" fill="#ff9cc3" />
          <circle cx="42" cy="75" r="5" fill="#c9b4ff" />
          <circle cx="54" cy="75" r="5" fill="#ffd2b0" />
          <circle cx="48" cy="73.5" r="4.2" fill="#ffe066" />
        </g>
      )}
      <circle cx="33" cy="76" r="6" fill={fur} stroke="#5d3654" strokeWidth="2.3" />
      <circle cx="63" cy="76" r="6" fill={fur} stroke="#5d3654" strokeWidth="2.3" />
    </svg>
  );
}
