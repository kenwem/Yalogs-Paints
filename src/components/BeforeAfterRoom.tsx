import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

const PRESETS = [
  {
    name: 'Ikoyi Limestone · YP-104',
    wallHex: '#E4DCCF',
    trimHex: '#F6F4EE',
    doorHex: '#2C2A27',
    finish: 'Velvet Silk Emulsion',
  },
  {
    name: 'Botanical Sage · YP-312',
    wallHex: '#8BA078',
    trimHex: '#F6F4EE',
    doorHex: '#1E463A',
    finish: 'Pure Matte Luxury',
  },
  {
    name: 'Savannah Terracotta · YP-518',
    wallHex: '#B8644B',
    trimHex: '#E4DCCF',
    doorHex: '#2C2A27',
    finish: 'Velvet Silk Emulsion',
  },
];

export default function BeforeAfterRoom() {
  const [sliderPct, setSliderPct] = useState(54);
  const [presetIdx, setPresetIdx] = useState(0);
  const active = PRESETS[presetIdx];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <span className="text-xs font-bold uppercase tracking-widest text-lime-700">
            Surface Transformation
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            Before &amp; After Room Transformation
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            Drag the divider across the architectural living room to compare
            weathered uncoated plaster against freshly rolled YALOGS PAINTS.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setPresetIdx(idx)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                presetIdx === idx
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15"
                style={{ backgroundColor: p.wallHex }}
              />
              {p.name.split(' · ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative rounded-3xl overflow-hidden border border-stone-200 shadow-xl bg-stone-900 aspect-[16/9] max-h-[520px] select-none">
        {/* AFTER Layer (Full Background) */}
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 900 500"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <polygon points="0,0 900,0 770,80 130,80" fill={active.trimHex} />
            <polygon points="0,0 130,80 130,390 0,460" fill={active.wallHex} />
            <polygon
              points="0,0 130,80 130,390 0,460"
              fill="rgba(0,0,0,0.08)"
            />
            <rect x="130" y="80" width="640" height="310" fill={active.wallHex} />
            <polygon points="770,80 900,0 900,460 770,390" fill={active.wallHex} />
            <polygon
              points="770,80 900,0 900,460 770,390"
              fill="rgba(0,0,0,0.12)"
            />
            <rect
              x="180"
              y="120"
              width="145"
              height="205"
              fill="#DCEBF2"
              stroke={active.trimHex}
              strokeWidth="8"
            />
            <rect
              x="385"
              y="135"
              width="135"
              height="160"
              fill="#FAF8F3"
              stroke="#44403C"
              strokeWidth="5"
            />
            <circle cx="452" cy="215" r="30" fill="#B67B14" opacity="0.7" />
            <rect
              x="605"
              y="132"
              width="110"
              height="258"
              fill={active.doorHex}
              stroke={active.trimHex}
              strokeWidth="6"
            />
            <rect x="130" y="378" width="475" height="12" fill={active.trimHex} />
            <polygon
              points="0,460 130,390 770,390 900,460 900,500 0,500"
              fill="#A67E57"
            />
            <rect x="260" y="346" width="270" height="62" rx="14" fill="#F2EFE8" />
          </svg>
        </div>

        {/* BEFORE Layer (Clipped Left) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
        >
          <svg
            viewBox="0 0 900 500"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <polygon points="0,0 900,0 770,80 130,80" fill="#D5D2CA" />
            <polygon points="0,0 130,80 130,390 0,460" fill="#BDB9B0" />
            <rect x="130" y="80" width="640" height="310" fill="#C7C3BA" />
            {/* Subtle plaster unevenness & water stain patches */}
            <ellipse cx="440" cy="210" rx="160" ry="70" fill="#B5B0A5" opacity="0.5" />
            <ellipse cx="260" cy="310" rx="90" ry="45" fill="#ADA89D" opacity="0.45" />
            <path
              d="M520,120 Q535,170 515,230"
              stroke="#9E998E"
              strokeWidth="2"
              fill="none"
            />
            <polygon points="770,80 900,0 900,460 770,390" fill="#B2AEA5" />
            <rect
              x="180"
              y="120"
              width="145"
              height="205"
              fill="#CFD6DA"
              stroke="#D5D2CA"
              strokeWidth="8"
            />
            <rect
              x="385"
              y="135"
              width="135"
              height="160"
              fill="#E3E0D8"
              stroke="#78716C"
              strokeWidth="5"
            />
            <rect
              x="605"
              y="132"
              width="110"
              height="258"
              fill="#8B847A"
              stroke="#D5D2CA"
              strokeWidth="6"
            />
            <polygon
              points="0,460 130,390 770,390 900,460 900,500 0,500"
              fill="#8F8273"
            />
            <rect x="260" y="346" width="270" height="62" rx="14" fill="#D4D1C8" />
          </svg>
        </div>

        {/* Labels */}
        <div className="absolute top-4 left-4 bg-stone-900/80 backdrop-blur-sm text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
          Before · Weathered Uncoated Wall
        </div>
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-stone-900 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm">
          After · {active.name} ({active.finish})
        </div>

        {/* Divider Line & Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)] pointer-events-none"
          style={{ left: `${sliderPct}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-stone-900 shadow-xl flex items-center justify-center border border-stone-200">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>

        {/* Range Input Overlay */}
        <input
          type="range"
          min={5}
          max={95}
          value={sliderPct}
          onChange={(e) => setSliderPct(Number(e.target.value))}
          aria-label="Before and after room comparison slider"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}
