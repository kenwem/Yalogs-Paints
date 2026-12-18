import { useMemo, useState } from 'react';
import { Calculator, Compass, MessageCircle, Sparkles } from 'lucide-react';
import { CONTACT_INFO } from '../constants/siteConfig';
import {
  YALOGS_SWATCHES,
  type PaintSwatch,
  type SurfaceSelection,
} from './ColourStudio';

interface ColourFinderAndCalculatorProps {
  onApplyToStudio?: (scheme: Partial<SurfaceSelection>) => void;
}

const MOODS = [
  'Calm & Grounded',
  'Bright & Airy',
  'Warm & Welcoming',
  'Bold & Architectural',
] as const;

const ROOMS = [
  'Living Room',
  'Bedroom Suite',
  'Building Facade',
  'Kitchen & Dining',
] as const;

const STYLES = [
  'Modern Minimalist',
  'Tropical Courtyard',
  'Classic Heritage',
] as const;

interface FinderRecommendation {
  title: string;
  rationale: string;
  walls: PaintSwatch;
  ceilings: PaintSwatch;
  doors: PaintSwatch;
}

function getRecommendation(
  mood: string,
  room: string,
  style: string
): FinderRecommendation {
  if (mood === 'Calm & Grounded') {
    return {
      title: `${style} Sanctuary for ${room}`,
      rationale:
        'Botanical greens paired with chalk alabaster soften glare and lower visual fatigue in sunlit Nigerian interiors.',
      walls: YALOGS_SWATCHES[3], // Botanical Sage
      ceilings: YALOGS_SWATCHES[0], // Chalk Alabaster
      doors: YALOGS_SWATCHES[5], // Deep Veridian
    };
  }
  if (mood === 'Warm & Welcoming') {
    return {
      title: `${style} Earth Harmony for ${room}`,
      rationale:
        'Terracotta and travertine mineral pigments glow richly during late-afternoon golden hour without feeling heavy.',
      walls: YALOGS_SWATCHES[6], // Savannah Terracotta
      ceilings: YALOGS_SWATCHES[1], // Ikoyi Limestone
      doors: YALOGS_SWATCHES[11], // Obsidian Bronze
    };
  }
  if (mood === 'Bold & Architectural') {
    return {
      title: `${style} Statement for ${room}`,
      rationale:
        'Coastal teal and slate tones create gallery-grade contrast alongside brass hardware and natural timber.',
      walls: YALOGS_SWATCHES[9], // Lagos Coastal Teal
      ceilings: YALOGS_SWATCHES[0], // Chalk Alabaster
      doors: YALOGS_SWATCHES[11], // Obsidian Bronze
    };
  }
  return {
    title: `${style} Daylight Palette for ${room}`,
    rationale:
      'Ikoyi Limestone reflects natural light evenly across walls while Chalk Alabaster lifts ceiling height.',
    walls: YALOGS_SWATCHES[1], // Ikoyi Limestone
    ceilings: YALOGS_SWATCHES[0], // Chalk Alabaster
    doors: YALOGS_SWATCHES[2], // Warm Travertine
  };
}

const FINISH_SYSTEMS = [
  { label: 'Velvet Silk / Pure Matte Emulsion', coverage: 12 },
  { label: 'WeatherShield Exterior Satin', coverage: 10 },
  { label: 'Gloss Enamel (Doors & Trim)', coverage: 14 },
  { label: 'Texcote Quartz Textured Finish', coverage: 3.5 },
];

export default function ColourFinderAndCalculator({
  onApplyToStudio,
}: ColourFinderAndCalculatorProps) {
  // Colour Finder State
  const [mood, setMood] = useState<string>(MOODS[0]);
  const [room, setRoom] = useState<string>(ROOMS[0]);
  const [style, setStyle] = useState<string>(STYLES[0]);

  const recommendation = useMemo(
    () => getRecommendation(mood, room, style),
    [mood, room, style]
  );

  // Quantity Calculator State
  const [lengthM, setLengthM] = useState(5);
  const [widthM, setWidthM] = useState(4);
  const [heightM, setHeightM] = useState(3);
  const [openings, setOpenings] = useState(2);
  const [coats, setCoats] = useState(2);
  const [systemIdx, setSystemIdx] = useState(0);

  const calc = useMemo(() => {
    const perimeter = 2 * (Math.max(0, lengthM) + Math.max(0, widthM));
    const grossWallArea = perimeter * Math.max(0, heightM);
    const deduction = Math.max(0, openings) * 1.9;
    const netArea = Math.max(4, grossWallArea - deduction);
    const coverage = FINISH_SYSTEMS[systemIdx].coverage;
    const litresNeeded = Math.ceil((netArea * coats) / coverage);
    const drums20L = Math.floor(litresNeeded / 20);
    const remainder = litresNeeded % 20;
    const gallons4L = remainder > 0 ? Math.ceil(remainder / 4) : 0;

    return {
      netArea: netArea.toFixed(1),
      litresNeeded,
      drums20L,
      gallons4L,
      systemName: FINISH_SYSTEMS[systemIdx].label,
    };
  }, [lengthM, widthM, heightM, openings, coats, systemIdx]);

  const handleApply = () => {
    if (onApplyToStudio) {
      onApplyToStudio({
        walls: recommendation.walls,
        ceilings: recommendation.ceilings,
        doors: recommendation.doors,
      });
      const el = document.getElementById('colour-studio');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const quoteWhatsappUrl = `https://wa.me/${
    CONTACT_INFO.whatsappNumber
  }?text=${encodeURIComponent(
    `Hello YALOGS PAINTS, my Paint Calculator estimate:\n• System: ${calc.systemName}\n• Paintable Area: ${calc.netArea} m² (${coats} coats)\n• Quantity: ${calc.litresNeeded} Litres (${calc.drums20L} x 20L + ${calc.gallons4L} x 4L)\nPlease send pricing.`
  )}`;

  const sampleWhatsappUrl = `https://wa.me/${
    CONTACT_INFO.whatsappNumber
  }?text=${encodeURIComponent(
    `Hello YALOGS PAINTS, I matched "${recommendation.title}" (${recommendation.walls.name} ${recommendation.walls.code}, ${recommendation.ceilings.name} ${recommendation.ceilings.code}, ${recommendation.doors.name} ${recommendation.doors.code}). I would like sample pots.`
  )}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Find Your Perfect Colour */}
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-stone-200 shadow-sm flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-lime-700">
              <Compass className="w-4 h-4" />
              Find Your Perfect Colour
            </span>
            <h3 className="text-2xl font-extrabold text-stone-900">
              Curated Harmony Matcher
            </h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Choose your mood, room, and architectural style for a designer
              3-shade Yalogs specification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">
                Mood
              </label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-xs font-semibold bg-white"
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">
                Room
              </label>
              <select
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-xs font-semibold bg-white"
              >
                {ROOMS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-500 uppercase mb-1">
                Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-xs font-semibold bg-white"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-4">
            <div>
              <h4 className="font-extrabold text-stone-900">
                {recommendation.title}
              </h4>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                {recommendation.rationale}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { role: 'Walls', sw: recommendation.walls },
                { role: 'Ceiling', sw: recommendation.ceilings },
                { role: 'Doors', sw: recommendation.doors },
              ].map((item) => (
                <div
                  key={item.role}
                  className="bg-white rounded-xl p-2.5 border border-stone-200 space-y-2"
                >
                  <div
                    className="h-10 rounded-lg border border-black/10"
                    style={{ backgroundColor: item.sw.hex }}
                  />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400">
                      {item.role}
                    </p>
                    <p className="text-xs font-bold text-stone-900 truncate">
                      {item.sw.name}
                    </p>
                    <p className="text-[11px] font-mono text-lime-700">
                      {item.sw.code}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {onApplyToStudio && (
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold py-3 px-4 rounded-xl transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-lime-400" />
              Preview in Colour Studio
            </button>
          )}
          <a
            href={sampleWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-lime-600 hover:bg-lime-700 text-white text-xs font-bold py-3 px-4 rounded-xl transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Order Sample Pots
          </a>
        </div>
      </div>

      {/* Paint Quantity Calculator */}
      <div className="bg-stone-900 text-white rounded-3xl p-7 sm:p-9 shadow-xl flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-lime-400">
              <Calculator className="w-4 h-4" />
              Paint Quantity Calculator
            </span>
            <h3 className="text-2xl font-extrabold">
              Estimate Litres &amp; Tub Breakdown
            </h3>
            <p className="text-xs sm:text-sm text-stone-400">
              Enter room dimensions to calculate exact paint volume and optimal
              20L / 4L tub quantities.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                Length (m)
              </label>
              <input
                type="number"
                min={1}
                step={0.5}
                value={lengthM}
                onChange={(e) => setLengthM(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-700 bg-stone-800 px-3 py-2.5 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                Width (m)
              </label>
              <input
                type="number"
                min={1}
                step={0.5}
                value={widthM}
                onChange={(e) => setWidthM(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-700 bg-stone-800 px-3 py-2.5 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                Height (m)
              </label>
              <input
                type="number"
                min={1}
                step={0.1}
                value={heightM}
                onChange={(e) => setHeightM(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-700 bg-stone-800 px-3 py-2.5 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                Doors/Win
              </label>
              <input
                type="number"
                min={0}
                value={openings}
                onChange={(e) => setOpenings(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-700 bg-stone-800 px-3 py-2.5 text-sm text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                Paint System
              </label>
              <select
                value={systemIdx}
                onChange={(e) => setSystemIdx(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-700 bg-stone-800 px-3 py-2.5 text-xs font-semibold text-white"
              >
                {FINISH_SYSTEMS.map((sys, idx) => (
                  <option key={sys.label} value={idx}>
                    {sys.label} ({sys.coverage} m²/L)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                Coats
              </label>
              <select
                value={coats}
                onChange={(e) => setCoats(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-700 bg-stone-800 px-3 py-2.5 text-xs font-semibold text-white"
              >
                <option value={1}>1 Coat</option>
                <option value={2}>2 Coats</option>
                <option value={3}>3 Coats</option>
              </select>
            </div>
          </div>

          <div className="bg-stone-800/80 border border-stone-700 rounded-2xl p-5 grid grid-cols-3 gap-4 text-center tabular-nums">
            <div>
              <p className="text-[11px] uppercase font-bold text-stone-400">
                Wall Area
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                {calc.netArea} m²
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-stone-400">
                Volume
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-lime-400 mt-1">
                {calc.litresNeeded} L
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-stone-400">
                Recommended
              </p>
              <p className="text-sm sm:text-base font-extrabold text-white mt-1.5">
                {calc.drums20L > 0 ? `${calc.drums20L}×20L ` : ''}
                {calc.gallons4L > 0 ? `${calc.gallons4L}×4L` : ''}
                {calc.drums20L === 0 && calc.gallons4L === 0 ? '1×4L' : ''}
              </p>
            </div>
          </div>
        </div>

        <a
          href={quoteWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 bg-lime-500 hover:bg-lime-600 text-stone-950 font-extrabold text-xs py-3.5 px-5 rounded-xl transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Request Tub Quote on WhatsApp
        </a>
      </div>
    </div>
  );
}
