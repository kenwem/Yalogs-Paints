interface BrandWordmarkProps {
  variant?: 'light' | 'dark';
  className?: string;
}

const LETTERS_LIGHT: { char: string; color: string }[] = [
  { char: 'Y', color: '#B84A32' }, // Terracotta Clay
  { char: 'A', color: '#B67B14' }, // Burnished Ochre
  { char: 'L', color: '#5D8226' }, // Botanical Olive
  { char: 'O', color: '#1B7A74' }, // Coastal Teal
  { char: 'G', color: '#274E8A' }, // Mediterranean Cobalt
  { char: 'S', color: '#783B63' }, // Tuscan Plum
  { char: ' ', color: 'transparent' },
  { char: 'P', color: '#2B7A4B' }, // Emerald Leaf
  { char: 'A', color: '#A34828' }, // Warm Sienna
  { char: 'I', color: '#335373' }, // Prussian Slate
  { char: 'N', color: '#C47314' }, // Amber Marigold
  { char: 'T', color: '#467856' }, // Sage Moss
  { char: 'S', color: '#992C3B' }, // Crimson Oxide
];

const LETTERS_DARK: { char: string; color: string }[] = [
  { char: 'Y', color: '#EC7D63' },
  { char: 'A', color: '#E8B24A' },
  { char: 'L', color: '#9FD04F' },
  { char: 'O', color: '#4AC7BF' },
  { char: 'G', color: '#72A2EA' },
  { char: 'S', color: '#D184B5' },
  { char: ' ', color: 'transparent' },
  { char: 'P', color: '#63CE8C' },
  { char: 'A', color: '#EB8660' },
  { char: 'I', color: '#7EA9D6' },
  { char: 'N', color: '#F2A949' },
  { char: 'T', color: '#85CA9A' },
  { char: 'S', color: '#E36B7B' },
];

export default function BrandWordmark({
  variant = 'light',
  className = 'text-xl sm:text-2xl',
}: BrandWordmarkProps) {
  const letters = variant === 'dark' ? LETTERS_DARK : LETTERS_LIGHT;

  return (
    <span
      className={`inline-flex items-center font-extrabold uppercase tracking-[0.06em] leading-none select-none whitespace-nowrap ${className}`}
      aria-label="YALOGS PAINTS"
    >
      {letters.map((item, idx) =>
        item.char === ' ' ? (
          <span key={idx} className="w-2 inline-block" aria-hidden="true" />
        ) : (
          <span
            key={idx}
            style={{ color: item.color }}
            className="inline-block transition-transform duration-150 hover:-translate-y-0.5"
          >
            {item.char}
          </span>
        )
      )}
    </span>
  );
}
