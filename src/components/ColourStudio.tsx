import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Home as HomeIcon,
  Layers,
  MessageCircle,
  Palette,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CONTACT_INFO } from '../constants/siteConfig';

export interface PaintSwatch {
  code: string;
  name: string;
  hex: string;
  family: 'Neutrals' | 'Greens' | 'Warm Earth' | 'Coastal & Slate';
  finishNote: string;
}

export interface SurfaceSelection {
  walls: PaintSwatch;
  ceilings: PaintSwatch;
  doors: PaintSwatch;
  exterior: PaintSwatch;
}

export interface SavedCombo {
  id: string;
  label: string;
  selection: SurfaceSelection;
  savedAt: string;
}

export const YALOGS_SWATCHES: PaintSwatch[] = [
  {
    code: 'YP-001',
    name: 'Chalk Alabaster',
    hex: '#F6F4EE',
    family: 'Neutrals',
    finishNote: 'Dead-Flat Pure Matte',
  },
  {
    code: 'YP-104',
    name: 'Ikoyi Limestone',
    hex: '#E4DCCF',
    family: 'Neutrals',
    finishNote: 'Velvet Silk Emulsion',
  },
  {
    code: 'YP-118',
    name: 'Warm Travertine',
    hex: '#D2C2AC',
    family: 'Neutrals',
    finishNote: 'Pure Matte Luxury',
  },
  {
    code: 'YP-312',
    name: 'Botanical Sage',
    hex: '#8BA078',
    family: 'Greens',
    finishNote: 'Velvet Silk Emulsion',
  },
  {
    code: 'YP-326',
    name: 'Ogun Olive',
    hex: '#5D6E49',
    family: 'Greens',
    finishNote: 'WeatherShield Satin',
  },
  {
    code: 'YP-340',
    name: 'Deep Veridian',
    hex: '#1E463A',
    family: 'Greens',
    finishNote: 'Mirror Gloss Enamel',
  },
  {
    code: 'YP-518',
    name: 'Savannah Terracotta',
    hex: '#B8644B',
    family: 'Warm Earth',
    finishNote: 'Pure Matte Luxury',
  },
  {
    code: 'YP-532',
    name: 'Burnished Ochre',
    hex: '#C99846',
    family: 'Warm Earth',
    finishNote: 'Velvet Silk Emulsion',
  },
  {
    code: 'YP-545',
    name: 'Sienna Clay',
    hex: '#8E4B38',
    family: 'Warm Earth',
    finishNote: 'Texcote Quartz Guard',
  },
  {
    code: 'YP-409',
    name: 'Lagos Coastal Teal',
    hex: '#3D7A74',
    family: 'Coastal & Slate',
    finishNote: 'Velvet Silk Emulsion',
  },
  {
    code: 'YP-422',
    name: 'Atlantic Slate',
    hex: '#4A5D6E',
    family: 'Coastal & Slate',
    finishNote: 'WeatherShield Satin',
  },
  {
    code: 'YP-812',
    name: 'Obsidian Bronze',
    hex: '#2C2A27',
    family: 'Coastal & Slate',
    finishNote: 'Mirror Gloss Enamel',
  },
];

export const CURATED_PALETTES: {
  name: string;
  subtitle: string;
  selection: SurfaceSelection;
}[] = [
  {
    name: 'Ikoyi Courtyard Harmony',
    subtitle: 'Sunlit limestone walls with olive exterior & alabaster trim',
    selection: {
      walls: YALOGS_SWATCHES[1], // Ikoyi Limestone
      ceilings: YALOGS_SWATCHES[0], // Chalk Alabaster
      doors: YALOGS_SWATCHES[5], // Deep Veridian
      exterior: YALOGS_SWATCHES[4], // Ogun Olive
    },
  },
  {
    name: 'Botanical Villa Calm',
    subtitle: 'Soft sage interiors balanced with warm travertine facade',
    selection: {
      walls: YALOGS_SWATCHES[3], // Botanical Sage
      ceilings: YALOGS_SWATCHES[0], // Chalk Alabaster
      doors: YALOGS_SWATCHES[11], // Obsidian Bronze
      exterior: YALOGS_SWATCHES[2], // Warm Travertine
    },
  },
  {
    name: 'Terracotta & Brass Heritage',
    subtitle: 'Rich mineral earth walls anchored by dark bronze millwork',
    selection: {
      walls: YALOGS_SWATCHES[6], // Savannah Terracotta
      ceilings: YALOGS_SWATCHES[1], // Ikoyi Limestone
      doors: YALOGS_SWATCHES[11], // Obsidian Bronze
      exterior: YALOGS_SWATCHES[8], // Sienna Clay
    },
  },
  {
    name: 'Coastal Lagoon Retreat',
    subtitle: 'Breezy teal feature tone with crisp coastal slate exterior',
    selection: {
      walls: YALOGS_SWATCHES[9], // Lagos Coastal Teal
      ceilings: YALOGS_SWATCHES[0], // Chalk Alabaster
      doors: YALOGS_SWATCHES[2], // Warm Travertine
      exterior: YALOGS_SWATCHES[10], // Atlantic Slate
    },
  },
];

const SAVED_KEY = 'yalogs_saved_colour_combos_v1';

interface ColourStudioProps {
  externalScheme?: Partial<SurfaceSelection> | null;
}

export default function ColourStudio({ externalScheme }: ColourStudioProps) {
  const [selection, setSelection] = useState<SurfaceSelection>(
    CURATED_PALETTES[0].selection
  );
  const [activeSurface, setActiveSurface] = useState<
    'walls' | 'ceilings' | 'doors' | 'exterior'
  >('walls');
  const [viewMode, setViewMode] = useState<'interior' | 'exterior'>('interior');
  const [comboName, setComboName] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const [savedCombos, setSavedCombos] = useState<SavedCombo[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? (JSON.parse(raw) as SavedCombo[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (externalScheme) {
      setSelection((prev) => ({
        ...prev,
        ...externalScheme,
      }));
      setViewMode('interior');
    }
  }, [externalScheme]);

  const handleSurfaceTab = (
    surface: 'walls' | 'ceilings' | 'doors' | 'exterior'
  ) => {
    setActiveSurface(surface);
    if (surface === 'exterior') {
      setViewMode('exterior');
    } else if (surface === 'walls' || surface === 'ceilings') {
      setViewMode('interior');
    }
  };

  const handleSwatchPick = (swatch: PaintSwatch) => {
    setSelection((prev) => ({
      ...prev,
      [activeSurface]: swatch,
    }));
  };

  const handleSaveCombo = () => {
    const label =
      comboName.trim() ||
      `${selection.walls.name} & ${selection.doors.name}`;
    const newCombo: SavedCombo = {
      id: `combo-${Date.now()}`,
      label,
      selection,
      savedAt: new Date().toLocaleDateString('en-GB'),
    };
    const next = [newCombo, ...savedCombos].slice(0, 8);
    setSavedCombos(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setComboName('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleDeleteCombo = (id: string) => {
    const next = savedCombos.filter((c) => c.id !== id);
    setSavedCombos(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const buildWhatsappComboUrl = () => {
    const summary = [
      `Hello YALOGS PAINTS, I designed this colour combination in the Colour Studio:`,
      `• Walls: ${selection.walls.name} (${selection.walls.code})`,
      `• Ceilings: ${selection.ceilings.name} (${selection.ceilings.code})`,
      `• Doors: ${selection.doors.name} (${selection.doors.code})`,
      `• Exterior: ${selection.exterior.name} (${selection.exterior.code})`,
      `Please advise on sample tubs and pricing.`,
    ].join('\n');
    return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
      summary
    )}`;
  };

  const surfaceMeta = [
    { key: 'walls' as const, label: 'Walls', swatch: selection.walls },
    { key: 'ceilings' as const, label: 'Ceilings', swatch: selection.ceilings },
    { key: 'doors' as const, label: 'Doors', swatch: selection.doors },
    { key: 'exterior' as const, label: 'Exterior', swatch: selection.exterior },
  ];

  return (
    <div id="colour-studio" className="space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-lime-700">
            <Palette className="w-4 h-4" />
            Interactive Colour Studio
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            Preview Shades Across Real Architectural Surfaces
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            Select walls, ceilings, doors, and exterior facades to test curated
            Yalogs harmonies live, then save your preferred combination.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1.5 bg-stone-200/70 rounded-2xl self-start">
          <button
            type="button"
            onClick={() => setViewMode('interior')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'interior'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Interior Room
          </button>
          <button
            type="button"
            onClick={() => setViewMode('exterior')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'exterior'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <HomeIcon className="w-3.5 h-3.5" />
            Exterior Villa
          </button>
        </div>
      </div>

      {/* Curated Palettes Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CURATED_PALETTES.map((pal) => (
          <button
            key={pal.name}
            type="button"
            onClick={() => setSelection(pal.selection)}
            className="text-left bg-white hover:bg-stone-50 rounded-2xl p-4 border border-stone-200 hover:border-stone-400 transition-all space-y-3 cursor-pointer"
          >
            <div className="flex h-8 rounded-xl overflow-hidden border border-stone-200">
              <div
                className="flex-1"
                style={{ backgroundColor: pal.selection.walls.hex }}
              />
              <div
                className="flex-1"
                style={{ backgroundColor: pal.selection.ceilings.hex }}
              />
              <div
                className="flex-1"
                style={{ backgroundColor: pal.selection.doors.hex }}
              />
              <div
                className="flex-1"
                style={{ backgroundColor: pal.selection.exterior.hex }}
              />
            </div>
            <div>
              <p className="font-bold text-sm text-stone-900">{pal.name}</p>
              <p className="text-xs text-stone-500 line-clamp-1">
                {pal.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 cols: Realistic SVG Architectural Visualizer */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="relative aspect-[16/11] w-full bg-stone-100">
            {viewMode === 'interior' ? (
              <svg
                viewBox="0 0 800 550"
                className="w-full h-full"
                role="img"
                aria-label="Interactive interior room colour preview"
              >
                <defs>
                  <linearGradient id="floor-wood" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#B8926A" />
                    <stop offset="50%" stopColor="#A67E57" />
                    <stop offset="100%" stopColor="#8E6743" />
                  </linearGradient>
                  <linearGradient id="window-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DCEBF2" />
                    <stop offset="100%" stopColor="#F5EFE2" />
                  </linearGradient>
                  <linearGradient id="sun-beam" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFBE8" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#FFFBE8" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Ceiling */}
                <polygon
                  points="0,0 800,0 680,92 120,92"
                  fill={selection.ceilings.hex}
                  className="transition-colors duration-300"
                />
                {/* Ceiling shadow vignette */}
                <polygon
                  points="0,0 800,0 680,92 120,92"
                  fill="rgba(0,0,0,0.04)"
                />
                {/* Crown moulding line */}
                <polyline
                  points="120,92 680,92"
                  stroke="rgba(0,0,0,0.12)"
                  strokeWidth="3"
                  fill="none"
                />

                {/* Left perspective wall */}
                <polygon
                  points="0,0 120,92 120,425 0,505"
                  fill={selection.walls.hex}
                  className="transition-colors duration-300"
                />
                <polygon
                  points="0,0 120,92 120,425 0,505"
                  fill="rgba(0,0,0,0.08)"
                />

                {/* Back main feature wall */}
                <rect
                  x="120"
                  y="92"
                  width="560"
                  height="333"
                  fill={selection.walls.hex}
                  className="transition-colors duration-300"
                />

                {/* Right perspective wall */}
                <polygon
                  points="680,92 800,0 800,505 680,425"
                  fill={selection.walls.hex}
                  className="transition-colors duration-300"
                />
                <polygon
                  points="680,92 800,0 800,505 680,425"
                  fill="rgba(0,0,0,0.13)"
                />

                {/* Tall Architectural Window on Left */}
                <rect
                  x="162"
                  y="132"
                  width="136"
                  height="215"
                  rx="2"
                  fill="url(#window-sky)"
                  stroke="#FFFFFF"
                  strokeWidth="8"
                />
                <line
                  x1="230"
                  y1="132"
                  x2="230"
                  y2="347"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                />
                <line
                  x1="162"
                  y1="238"
                  x2="298"
                  y2="238"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                />

                {/* Framed Artwork on Center Wall */}
                <rect
                  x="336"
                  y="150"
                  width="126"
                  height="152"
                  fill="#FBF9F5"
                  stroke="#44403C"
                  strokeWidth="5"
                />
                <rect x="354" y="168" width="90" height="116" fill="#E6DFD3" />
                <circle cx="399" cy="218" r="24" fill="#9E634D" opacity="0.7" />

                {/* Architectural Door & Frame on Right */}
                <rect
                  x="534"
                  y="148"
                  width="104"
                  height="277"
                  fill={selection.doors.hex}
                  stroke="#F5F3EE"
                  strokeWidth="6"
                  className="transition-colors duration-300"
                />
                {/* Door panels & brass handle */}
                <rect
                  x="550"
                  y="168"
                  width="72"
                  height="108"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="2"
                />
                <rect
                  x="550"
                  y="292"
                  width="72"
                  height="112"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="2"
                />
                <rect x="616" y="276" width="6" height="22" rx="2" fill="#D4AF37" />

                {/* Baseboard Skirting */}
                <rect x="120" y="413" width="414" height="12" fill="#F5F3EE" />
                <rect x="638" y="413" width="42" height="12" fill="#F5F3EE" />

                {/* Hardwood Floor */}
                <polygon
                  points="0,505 120,425 680,425 800,505 800,550 0,550"
                  fill="url(#floor-wood)"
                />
                {/* Floor planks perspective lines */}
                <line x1="120" y1="425" x2="20" y2="550" stroke="rgba(0,0,0,0.08)" />
                <line x1="260" y1="425" x2="210" y2="550" stroke="rgba(0,0,0,0.08)" />
                <line x1="400" y1="425" x2="400" y2="550" stroke="rgba(0,0,0,0.08)" />
                <line x1="540" y1="425" x2="590" y2="550" stroke="rgba(0,0,0,0.08)" />
                <line x1="680" y1="425" x2="780" y2="550" stroke="rgba(0,0,0,0.08)" />

                {/* Designer Boucle Sofa */}
                <rect x="218" y="382" width="246" height="58" rx="14" fill="#EFECE6" />
                <rect x="230" y="362" width="222" height="32" rx="10" fill="#E5E0D7" />
                <rect x="218" y="392" width="246" height="44" rx="10" fill="#DDD7CC" />
                <rect x="234" y="438" width="8" height="12" fill="#57534E" />
                <rect x="440" y="438" width="8" height="12" fill="#57534E" />

                {/* Oak Coffee Table */}
                <rect x="275" y="458" width="132" height="10" rx="3" fill="#8C6239" />
                <rect x="292" y="468" width="8" height="24" fill="#6F4D2C" />
                <rect x="382" y="468" width="8" height="24" fill="#6F4D2C" />

                {/* Sunlight Beam */}
                <polygon points="162,132 298,132 450,550 180,550" fill="url(#sun-beam)" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 800 550"
                className="w-full h-full"
                role="img"
                aria-label="Interactive architectural house exterior colour preview"
              >
                <defs>
                  <linearGradient id="ext-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#BFD9EA" />
                    <stop offset="70%" stopColor="#EDE6D8" />
                    <stop offset="100%" stopColor="#F5EFE4" />
                  </linearGradient>
                </defs>

                {/* Sky */}
                <rect x="0" y="0" width="800" height="430" fill="url(#ext-sky)" />

                {/* Landscape Lawn & Terrace */}
                <rect x="0" y="410" width="800" height="140" fill="#7D8F69" />
                <polygon points="120,435 680,435 760,550 40,550" fill="#D8D2C5" />

                {/* Main Villa Exterior Facade */}
                <rect
                  x="130"
                  y="175"
                  width="540"
                  height="255"
                  fill={selection.exterior.hex}
                  className="transition-colors duration-300"
                />
                {/* Upper Cantilever Volume */}
                <rect
                  x="210"
                  y="110"
                  width="390"
                  height="140"
                  fill={selection.exterior.hex}
                  className="transition-colors duration-300"
                />
                <rect
                  x="210"
                  y="110"
                  width="390"
                  height="140"
                  fill="rgba(255,255,255,0.06)"
                />

                {/* Roof Fascia & Ceiling Eaves */}
                <rect
                  x="192"
                  y="98"
                  width="426"
                  height="18"
                  fill={selection.ceilings.hex}
                  className="transition-colors duration-300"
                />
                <rect
                  x="116"
                  y="244"
                  width="568"
                  height="14"
                  fill={selection.ceilings.hex}
                  className="transition-colors duration-300"
                />

                {/* Interior Visible Feature Wall through Glass */}
                <rect
                  x="248"
                  y="138"
                  width="180"
                  height="92"
                  fill={selection.walls.hex}
                  className="transition-colors duration-300"
                />
                {/* Balcony Glass */}
                <rect
                  x="248"
                  y="138"
                  width="180"
                  height="92"
                  fill="rgba(30, 50, 62, 0.25)"
                  stroke="#292524"
                  strokeWidth="4"
                />
                <line
                  x1="338"
                  y1="138"
                  x2="338"
                  y2="230"
                  stroke="#292524"
                  strokeWidth="3"
                />

                {/* Upper Right Window */}
                <rect
                  x="462"
                  y="138"
                  width="105"
                  height="92"
                  fill="#2C3E4A"
                  stroke="#292524"
                  strokeWidth="4"
                />

                {/* Ground Floor Entrance Door */}
                <rect
                  x="355"
                  y="286"
                  width="92"
                  height="144"
                  fill={selection.doors.hex}
                  stroke="#F5F3EE"
                  strokeWidth="5"
                  className="transition-colors duration-300"
                />
                <rect x="428" y="346" width="5" height="26" rx="2" fill="#D4AF37" />

                {/* Ground Floor Picture Windows */}
                <rect
                  x="170"
                  y="288"
                  width="142"
                  height="110"
                  fill="#293A46"
                  stroke="#F5F3EE"
                  strokeWidth="5"
                />
                <rect
                  x="488"
                  y="288"
                  width="142"
                  height="110"
                  fill="#293A46"
                  stroke="#F5F3EE"
                  strokeWidth="5"
                />

                {/* Architectural Columns */}
                <rect x="130" y="258" width="20" height="172" fill="rgba(0,0,0,0.12)" />
                <rect x="650" y="258" width="20" height="172" fill="rgba(0,0,0,0.12)" />

                {/* Foliage Accents */}
                <circle cx="90" cy="395" r="38" fill="#4D663A" />
                <circle cx="715" cy="390" r="44" fill="#3F5730" />
              </svg>
            )}

            {/* Live Selected Badge Strip */}
            <div className="absolute bottom-3 left-3 right-3 bg-white/92 backdrop-blur-md rounded-2xl p-3 border border-stone-200/80 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {surfaceMeta.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSurfaceTab(item.key)}
                  className={`flex items-center gap-2 p-1.5 rounded-xl text-left transition-colors cursor-pointer ${
                    activeSurface === item.key
                      ? 'bg-stone-900 text-white'
                      : 'hover:bg-stone-100 text-stone-800'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-lg border border-black/15 shrink-0"
                    style={{ backgroundColor: item.swatch.hex }}
                  />
                  <span className="min-w-0">
                    <span className="block text-[10px] uppercase font-bold opacity-70">
                      {item.label}
                    </span>
                    <span className="block text-[11px] font-bold truncate">
                      {item.swatch.code}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Surface Selector, Swatches, Name/Code & Save */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-sm space-y-6">
          {/* Surface Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
              1. Choose Surface to Paint
            </label>
            <div className="grid grid-cols-4 gap-2">
              {surfaceMeta.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSurfaceTab(item.key)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeSurface === item.key
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Swatch Details */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <div
              className="w-14 h-14 rounded-2xl border border-black/10 shadow-inner shrink-0"
              style={{ backgroundColor: selection[activeSurface].hex }}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-lime-700">
                {activeSurface} · {selection[activeSurface].code}
              </p>
              <h3 className="text-lg font-extrabold text-stone-900 truncate">
                {selection[activeSurface].name}
              </h3>
              <p className="text-xs text-stone-500">
                Recommended: {selection[activeSurface].finishNote}
              </p>
            </div>
          </div>

          {/* Swatch Grid */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
              2. Pick a Yalogs Shade
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
              {YALOGS_SWATCHES.map((swatch) => {
                const selected =
                  selection[activeSurface].code === swatch.code;
                return (
                  <button
                    key={swatch.code}
                    type="button"
                    onClick={() => handleSwatchPick(swatch)}
                    title={`${swatch.name} (${swatch.code})`}
                    className={`group relative aspect-square rounded-xl border transition-transform cursor-pointer ${
                      selected
                        ? 'ring-2 ring-stone-900 ring-offset-2 scale-105 border-stone-900'
                        : 'border-black/10 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {selected && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <Check
                          className={`w-4 h-4 ${
                            swatch.hex === '#F6F4EE' ||
                            swatch.hex === '#E4DCCF' ||
                            swatch.hex === '#D2C2AC'
                              ? 'text-stone-900'
                              : 'text-white'
                          }`}
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Save Combination */}
          <div className="space-y-3 pt-2 border-t border-stone-100">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-lime-600" />
              3. Save Your Combination
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={comboName}
                onChange={(e) => setComboName(e.target.value)}
                placeholder="Name scheme (e.g. Ikoyi Living Room)"
                className="flex-1 rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
              <button
                type="button"
                onClick={handleSaveCombo}
                className="inline-flex items-center gap-1.5 bg-lime-600 hover:bg-lime-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                {justSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    Save
                  </>
                )}
              </button>
            </div>

            <a
              href={buildWhatsappComboUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs py-3 px-4 rounded-xl transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-lime-400" />
              Send Selected Palette via WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Saved Combinations Tray */}
      {savedCombos.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-stone-900 text-base">
              Your Saved Colour Combinations ({savedCombos.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {savedCombos.map((combo) => (
              <div
                key={combo.id}
                className="rounded-2xl border border-stone-200 p-4 bg-stone-50 flex flex-col justify-between gap-3"
              >
                <div className="flex h-7 rounded-lg overflow-hidden border border-stone-200">
                  <div
                    className="flex-1"
                    style={{ backgroundColor: combo.selection.walls.hex }}
                  />
                  <div
                    className="flex-1"
                    style={{ backgroundColor: combo.selection.ceilings.hex }}
                  />
                  <div
                    className="flex-1"
                    style={{ backgroundColor: combo.selection.doors.hex }}
                  />
                  <div
                    className="flex-1"
                    style={{ backgroundColor: combo.selection.exterior.hex }}
                  />
                </div>
                <div>
                  <p className="font-bold text-sm text-stone-900 truncate">
                    {combo.label}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {combo.selection.walls.code} · {combo.selection.doors.code}{' '}
                    · {combo.savedAt}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelection(combo.selection)}
                    className="text-xs font-bold text-lime-700 hover:text-lime-800 cursor-pointer"
                  >
                    Load Scheme
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCombo(combo.id)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    aria-label="Delete saved combination"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
