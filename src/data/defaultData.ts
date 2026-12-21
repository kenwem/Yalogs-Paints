import {
  DEFAULT_ACCESSORIES_IMAGE,
  DEFAULT_BANNER_IMAGE,
  DEFAULT_BUILDING_MATERIALS_IMAGE,
  DEFAULT_EMULSION_IMAGE,
  DEFAULT_EXTERIOR_IMAGE,
  DEFAULT_GLOSS_IMAGE,
  DEFAULT_HERO_IMAGE,
  DEFAULT_INDUSTRIAL_IMAGE,
  DEFAULT_PRODUCT_IMAGE,
  DEFAULT_WOOD_IMAGE,
} from '../constants/siteConfig';

export const PRODUCT_CATEGORIES = [
  'Decorative and Architectural Paints',
  'Industrial and Protective Coatings',
  'Wood Finishes and Coatings',
  'Specialised Coatings and Finishes',
  'Paint Accessories and Thinners',
  'Building Materials',
] as const;

export interface ProductVariation {
  name: string;
  price: string;
  salePrice?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category?: string;
  price: string;
  salePrice?: string;
  stock?: number;
  imageUrl: string;
  shortDescription: string;
  position: number;
  variations?: ProductVariation[];
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  image: string;
  features?: string[];
  position: number;
}

export interface TestimonialItem {
  id: string;
  text: string;
  author: string;
  location: string;
  position: number;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  price: string;
  status: 'Draft' | 'Published';
  coverImage: string;
  preface: string;
  position: number;
}

export interface EditorialPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: string;
  image: string;
  status: 'Draft' | 'Published';
  metaTitle?: string;
  metaDescription?: string;
  focusKeywords?: string;
  featured?: boolean;
  position: number;
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'service-seed-1',
    title: 'Architectural Colour Consultation',
    description:
      'On-site and studio colour specification tailored to natural light, architectural geometry, and interior mood for residential estates and commercial developments.',
    icon: 'ShieldCheck',
    image: DEFAULT_HERO_IMAGE,
    features: [
      'Room-by-room natural lighting and undertone analysis',
      'Custom fan-deck palette boards and wet sample swatches',
      'Washability and sheen level guidance per surface zone',
      'Digital Bill of Quantities for effortless project budgeting',
    ],
    position: 1,
  },
  {
    id: 'service-seed-2',
    title: 'Exterior Weather-Shield Coating',
    description:
      'UV-resistant, algae-defending elastomeric masonry systems engineered to protect facades against intense tropical sun and heavy coastal or seasonal rainfall.',
    icon: 'Leaf',
    image: DEFAULT_BANNER_IMAGE,
    features: [
      'Crack-bridging elastomeric membrane protection',
      'Anti-fungal and anti-efflorescence primer specification',
      'Fade-locked mineral pigments rated for 10+ year durability',
      'Full surface pressure-washing and damp-proofing prep',
    ],
    position: 2,
  },
  {
    id: 'service-seed-3',
    title: 'Decorative Venetian & Texcote Finishes',
    description:
      'Bespoke artisan plastering, marble-effect Venetian finishes, and high-build textured coatings executed by certified Yalogs master applicators.',
    icon: 'Award',
    image: DEFAULT_BANNER_IMAGE,
    features: [
      'Hand-troweled lime plaster and Travertine effects',
      'Seamless exterior Texcote and quartz-aggregate textures',
      'Feature wall metallic and suede sheen compositions',
      'Trained supervision from substrate prep to protective wax seal',
    ],
    position: 3,
  },
  {
    id: 'service-seed-4',
    title: 'Industrial & Protective Floor Coatings',
    description:
      'Heavy-duty epoxy floor systems, anti-corrosion steel primers, and chemical-resistant warehouse coatings built for factories, clinics, and showrooms.',
    icon: 'Heart',
    image: DEFAULT_HERO_IMAGE,
    features: [
      'Self-leveling two-pack epoxy and polyurethane topcoats',
      'High-abrasion garage, workshop, and hospital-grade floors',
      'Zinc-rich anti-rust metal primers for structural steel',
      'Rapid-cure scheduling to minimize operational downtime',
    ],
    position: 4,
  },
];

export const DEFAULT_PRODUCTS: ProductItem[] = [
  // 1. Decorative and Architectural Paints
  {
    id: 'prod-dec-1',
    name: 'Emulsion Paint',
    category: 'Decorative and Architectural Paints',
    price: '₦39,000',
    stock: 90,
    imageUrl: DEFAULT_EMULSION_IMAGE,
    shortDescription:
      'Smooth, breathable water-based paint ideal for interior and exterior walls and ceilings with dependable opacity and easy application.',
    position: 1,
    variations: [
      { name: '4 Litres', price: '₦12,000' },
      { name: '20 Litres', price: '₦39,000' },
    ],
  },
  {
    id: 'prod-dec-2',
    name: 'Matt Paint',
    category: 'Decorative and Architectural Paints',
    price: '₦40,500',
    stock: 80,
    imageUrl: DEFAULT_EMULSION_IMAGE,
    shortDescription:
      'Low-glare matte finish that softens light reflections and conceals minor plaster imperfections across living rooms, bedrooms, and ceilings.',
    position: 2,
    variations: [
      { name: '4 Litres', price: '₦12,500' },
      { name: '20 Litres', price: '₦40,500' },
    ],
  },
  {
    id: 'prod-dec-3',
    name: 'Silk Paint',
    category: 'Decorative and Architectural Paints',
    price: '₦48,500',
    salePrice: '₦44,000',
    stock: 64,
    imageUrl: DEFAULT_PRODUCT_IMAGE,
    shortDescription:
      'Washable interior silk finish with rich pigment saturation, stain resistance, and a gentle sheen built for high-traffic spaces.',
    position: 3,
    variations: [
      { name: '4 Litres', price: '₦14,500' },
      { name: '20 Litres', price: '₦48,500', salePrice: '₦44,000' },
    ],
  },
  {
    id: 'prod-dec-4',
    name: 'Satin Paint',
    category: 'Decorative and Architectural Paints',
    price: '₦52,000',
    stock: 56,
    imageUrl: DEFAULT_EXTERIOR_IMAGE,
    shortDescription:
      'Durable satin sheen coating formulated for interior and exterior surfaces requiring strong moisture resistance and easy cleaning.',
    position: 4,
    variations: [
      { name: '4 Litres', price: '₦15,500' },
      { name: '20 Litres', price: '₦52,000' },
    ],
  },
  {
    id: 'prod-dec-5',
    name: 'Gloss Paint',
    category: 'Decorative and Architectural Paints',
    price: '₦18,500',
    stock: 72,
    imageUrl: DEFAULT_GLOSS_IMAGE,
    shortDescription:
      'High-gloss enamel finish delivering brilliant reflection, hard-wearing protection, and smooth levelling on doors, frames, and trims.',
    position: 5,
    variations: [
      { name: '1 Litre', price: '₦5,400' },
      { name: '4 Litres', price: '₦18,500' },
    ],
  },
  {
    id: 'prod-dec-6',
    name: 'Textured Paint',
    category: 'Decorative and Architectural Paints',
    price: '₦42,500',
    salePrice: '₦38,900',
    stock: 40,
    imageUrl: DEFAULT_EXTERIOR_IMAGE,
    shortDescription:
      'High-build decorative textured paint for interior accent walls and weather-exposed exterior facades.',
    position: 6,
  },
  {
    id: 'prod-dec-7',
    name: 'P.O.P. Emulsion',
    category: 'Decorative and Architectural Paints',
    price: '₦36,000',
    stock: 75,
    imageUrl: DEFAULT_EMULSION_IMAGE,
    shortDescription:
      'Specially formulated bright, non-yellowing emulsion designed to bond cleanly to Plaster of Paris ceilings and cornices.',
    position: 7,
    variations: [
      { name: '4 Litres', price: '₦11,000' },
      { name: '20 Litres', price: '₦36,000' },
    ],
  },

  // 2. Industrial and Protective Coatings
  {
    id: 'prod-ind-1',
    name: 'Epoxy Paints',
    category: 'Industrial and Protective Coatings',
    price: 'Request Quote',
    stock: 30,
    imageUrl: DEFAULT_INDUSTRIAL_IMAGE,
    shortDescription:
      'Heavy-duty epoxy coating engineered for superior resistance against chemicals, moisture, heavy abrasion, and industrial wear.',
    position: 8,
  },
  {
    id: 'prod-ind-2',
    name: 'Anti-Rust Paints',
    category: 'Industrial and Protective Coatings',
    price: 'Request Quote',
    stock: 45,
    imageUrl: DEFAULT_INDUSTRIAL_IMAGE,
    shortDescription:
      'Corrosion-inhibiting protective metal coating designed to shield structural steel, gates, railings, and machinery from rust.',
    position: 9,
  },
  {
    id: 'prod-ind-3',
    name: 'Polyurethane Paints',
    category: 'Industrial and Protective Coatings',
    price: 'Request Quote',
    stock: 28,
    imageUrl: DEFAULT_INDUSTRIAL_IMAGE,
    shortDescription:
      'High-performance polyurethane topcoat offering excellent UV stability, gloss retention, and environmental resistance.',
    position: 10,
  },
  {
    id: 'prod-ind-4',
    name: 'Floor Coatings',
    category: 'Industrial and Protective Coatings',
    price: 'Request Quote',
    stock: 32,
    imageUrl: DEFAULT_INDUSTRIAL_IMAGE,
    shortDescription:
      'Hard-wearing protective coatings for warehouse, factory, garage, showroom, and commercial concrete floors.',
    position: 11,
  },
  {
    id: 'prod-ind-5',
    name: 'Road Marking Paints',
    category: 'Industrial and Protective Coatings',
    price: 'Request Quote',
    stock: 38,
    imageUrl: DEFAULT_INDUSTRIAL_IMAGE,
    shortDescription:
      'Fast-drying, high-visibility traffic coating built to withstand vehicle tyres, weather exposure, and heavy outdoor abrasion.',
    position: 12,
  },

  // 3. Wood Finishes and Coatings
  {
    id: 'prod-wood-1',
    name: 'Wood Finishes',
    category: 'Wood Finishes and Coatings',
    price: 'Request Quote',
    stock: 50,
    imageUrl: DEFAULT_WOOD_IMAGE,
    shortDescription:
      'Penetrating protective coatings formulated to preserve, nourish, and highlight the natural grain of interior and exterior timber.',
    position: 13,
  },
  {
    id: 'prod-wood-2',
    name: 'Varnish',
    category: 'Wood Finishes and Coatings',
    price: 'Request Quote',
    stock: 55,
    imageUrl: DEFAULT_WOOD_IMAGE,
    shortDescription:
      'Clear durable wood varnish shielding doors, panelling, and furniture against scratches, humidity, and everyday wear.',
    position: 14,
  },

  // 4. Specialised Coatings and Finishes
  {
    id: 'prod-spec-1',
    name: 'Flexcote',
    category: 'Specialised Coatings and Finishes',
    price: 'Request Quote',
    stock: 35,
    imageUrl: DEFAULT_EXTERIOR_IMAGE,
    shortDescription:
      'Flexible architectural coating engineered to bridge hairline masonry cracks and protect exterior walls against rain and thermal stress.',
    position: 15,
  },
  {
    id: 'prod-spec-2',
    name: 'Trowel Finish',
    category: 'Specialised Coatings and Finishes',
    price: 'Request Quote',
    stock: 40,
    imageUrl: DEFAULT_BANNER_IMAGE,
    shortDescription:
      'Artisan trowel-applied decorative wall coating delivering tactile depth and architectural character on interiors and facades.',
    position: 16,
  },
  {
    id: 'prod-spec-3',
    name: 'Textured Finish',
    category: 'Specialised Coatings and Finishes',
    price: 'Request Quote',
    stock: 42,
    imageUrl: DEFAULT_EXTERIOR_IMAGE,
    shortDescription:
      'Specialised surface texture treatment designed for durable, weather-resilient decorative cladding and feature walls.',
    position: 17,
  },

  // 5. Paint Accessories and Thinners
  {
    id: 'prod-acc-1',
    name: 'Paint Thinner',
    category: 'Paint Accessories and Thinners',
    price: 'Request Quote',
    stock: 100,
    imageUrl: DEFAULT_ACCESSORIES_IMAGE,
    shortDescription:
      'Quality solvent thinner formulated for smooth paint dilution, proper viscosity control, surface degreasing, and brush cleaning.',
    position: 18,
  },

  // 6. Building Materials
  {
    id: 'prod-bm-1',
    name: 'Various Building Materials',
    category: 'Building Materials',
    price: 'Request Quote',
    stock: 60,
    imageUrl: DEFAULT_BUILDING_MATERIALS_IMAGE,
    shortDescription:
      'Dependable selection of finishing and construction materials available for direct pickup or bulk contractor supply at our Abeokuta and Ibadan depots.',
    position: 19,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-seed-1',
    author: 'Arc. Tunde Adeyemi',
    location: 'Ikoyi, Lagos',
    position: 1,
    text: 'We specified Yalogs Velvet Silk and WeatherShield across a 14-unit residential terrace development in Lagos. Three rainy seasons later, the exterior stone and sage facades still look freshly rolled with zero chalking or algae streaks.',
  },
  {
    id: 'test-seed-2',
    author: 'Engr. Funke Balogun',
    location: 'Abeokuta, Ogun State',
    position: 2,
    text: 'Their colour specification team saved us weeks of guesswork. They walked our clinic project, matched low-VOC washable tones to each ward, and delivered every custom tint batch on schedule with remarkable consistency.',
  },
  {
    id: 'test-seed-3',
    author: 'Chidi Okonkwo',
    location: 'Wuse II, Abuja',
    position: 3,
    text: 'Coverage per litre on Yalogs Pure Matte is unmatched. Our painting crew cut labour time significantly because two coats gave solid opacity even over deep accent walls. Truly world-class formulation made right here.',
  },
];

export const DEFAULT_BOOKS: BookItem[] = [
  {
    id: 'book-seed-1',
    title: 'The Yalogs Architectural Surface & Colour Manual',
    author: 'Chief Mrs Yemisi Alogi & Yalogs Lab Team',
    price: '₦12,500',
    status: 'Published',
    coverImage: DEFAULT_BANNER_IMAGE,
    position: 1,
    preface:
      'Written from over two decades of tropical coatings formulation and site inspections, this comprehensive specification manual guides architects, builders, and homeowners through substrate preparation, damp diagnostics, pigment lightfastness, and sheen selection across humid coastal and savannah climates.',
  },
  {
    id: 'book-seed-2',
    title: 'Tropical Facade Durability & Moisture Control',
    author: 'Chief Mrs Yemisi Alogi',
    price: '₦9,800',
    status: 'Published',
    coverImage: DEFAULT_HERO_IMAGE,
    position: 2,
    preface:
      'An essential field reference examining efflorescence, alkaline burn on fresh cement render, fungal colonization, and elastomeric membrane engineering. Includes practical inspection checklists and step-by-step remediation protocols for estate managers and contractors.',
  },
];

export const DEFAULT_EDITORIAL: EditorialPost[] = [
  {
    id: 'post-seed-1',
    title: 'Choosing Between Matte, Eggshell, and Silk Finishes for Nigerian Homes',
    slug: 'choosing-between-matte-eggshell-and-silk-finishes',
    excerpt:
      'Understanding light reflectance, washability, and wall texture helps you pick the ideal Yalogs emulsion for bedrooms, hallways, and humid living areas.',
    content: `Selecting a wall colour is only half the decision—sheen level determines how light travels across your rooms and how easily walls clean up after daily life.\n\n### 1. Pure Matte for Calm Bedrooms & Ceilings\nA flat matte finish absorbs glare, masking subtle trowel marks on plastered walls and creating a serene, gallery-like calm in master suites and formal dining spaces.\n\n### 2. Velvet Silk for High-Traffic Living Zones\nIn corridors, children's rooms, and staircases, **Yalogs Velvet Silk** provides a wipeable resin film that shrugs off fingerprints without looking overly glossy.\n\n> Tip: Always prime fresh sand-cement plaster with an alkali-resistant sealer before applying tinted topcoats to lock in true colour vibrancy.`,
    category: 'Architectural Coatings & Finishes',
    author: 'Yalogs Colour Studio',
    date: '14/10/2026',
    image: DEFAULT_HERO_IMAGE,
    status: 'Published',
    position: 1,
    featured: true,
    metaTitle: 'Choosing Between Matte, Eggshell, and Silk Finishes | Yalogs Paints',
    metaDescription: 'Learn how sheen affects durability, washability, and lighting in modern residential interiors.',
  },
  {
    id: 'post-seed-2',
    title: 'Why Tropical Sun Demands UV-Stabilized Exterior Pigments',
    slug: 'why-tropical-sun-demands-uv-stabilized-exterior-pigments',
    excerpt:
      'Why budget exterior paints fade and chalk within 18 months—and how mineral pigments and acrylic binders protect your property value.',
    content: `West African exteriors face relentless ultraviolet radiation paired with torrential seasonal rainfall. When low-grade binders break down under UV exposure, chalking and premature peeling follow.\n\n### Mineral Pigments vs. Organic Dyes\nEarth-derived iron oxides and inorganic tinting pastes hold their hue dramatically longer on sunlit south- and west-facing elevations.\n\n- Always cure fresh render for 21–28 days before priming\n- Seal hairline shrinkage cracks with flexible filler\n- Apply two full coats of **Yalogs WeatherShield Exterior Satin** for a breathable water-shedding barrier.`,
    category: 'Surface Prep & Maintenance',
    author: 'Yalogs Technical Lab',
    date: '02/11/2026',
    image: DEFAULT_BANNER_IMAGE,
    status: 'Published',
    position: 2,
    metaTitle: 'UV-Stabilized Exterior Pigments for Tropical Climates | Yalogs Paints',
    metaDescription: 'Protect building facades from fading, chalking, and algae with high-grade acrylic coatings.',
  },
  {
    id: 'post-seed-3',
    title: 'Earth Neutrals & Botanical Greens: Timeless Architectural Palettes',
    slug: 'earth-neutrals-and-botanical-greens-architectural-palettes',
    excerpt:
      'How warm travertine whites, sage-lime greens, and terracotta accents harmonize naturally with West African daylight and timber interiors.',
    content: `Warm daylight shifts colour temperature dramatically between morning and late afternoon. Cool blue-whites can look sterile under harsh midday glare, whereas warm limestone and olive-sage tones soften spaces throughout the day.\n\n### Pairing Walls with Natural Timber\nCombine soft chalk neutrals with rich mahogany or iroko millwork, then anchor feature alcoves with muted botanical greens for grounded contemporary elegance.`,
    category: 'Colour Psychology & Design',
    author: 'Yalogs Colour Studio',
    date: '18/11/2026',
    image: DEFAULT_HERO_IMAGE,
    status: 'Published',
    position: 3,
    metaTitle: 'Earth Neutrals & Botanical Greens | Yalogs Paints',
    metaDescription: 'Explore architectural colour pairings crafted for natural daylight and contemporary interiors.',
  },
];
