export const siteId = "siteB";

export const siteAdminEmail = "kennywemson1@gmail.com";
export const additionalAdminEmails: string[] = ["admin@yalogspaints.com"];

export const isAdmin = (email: string | null | undefined): boolean => {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (
    normalized === siteAdminEmail.toLowerCase() ||
    additionalAdminEmails.some((e) => e.toLowerCase() === normalized)
  );
};

export const BRAND_NAME = "YALOGS PAINTS";
export const BRAND_SHORT_NAME = "YALOGS PAINTS";
export const BRAND_SUBTITLE = "";
export const FOUNDER_NAME = "Chief Mrs Yemisi Alogi";
export const BRAND_TAGLINE = "COLOUR YOUR WORLD. DEFINE YOUR SPACE.";
export const BRAND_ESTABLISHED = "Est. 1998 | Over 25 Years of Colour Excellence";

export const CONTACT_INFO = {
  whatsappNumber: "2348033213645",
  whatsappDisplay: "08033213645",
  whatsappUrl: "https://wa.me/2348033213645",
  phone1: "08033213645",
  phone2: "08072663133",
  email: "yalogspaintsnigltd@gmail.com",
  headOfficeTitle: "Head Office",
  headOffice: "13, Ijemo Agbadu Road, Ago-Oko, Abeokuta, Ogun State, Nigeria.",
  headOfficeLines: [
    "13, Ijemo Agbadu Road,",
    "Ago-Oko, Abeokuta,",
    "Ogun State, Nigeria.",
  ],
  headOfficePhones: ["08033213645", "08072663133", "08027251610"],
  branchOfficeTitle: "Ibadan Depot",
  branchOffice:
    "No. 69, Iwo Road, Opposite Omituntun House, Best Way Bus Stop, Ibadan, Oyo State.",
  branchOfficeLines: [
    "No. 69, Iwo Road,",
    "Opposite Omituntun House,",
    "Best Way Bus Stop,",
    "Ibadan, Oyo State.",
  ],
  branchOfficePhones: ["08066422522", "08034096472"],
  hoursWeekday: "Mon–Fri: 8:30am – 5:30pm",
  hoursSaturday: "Sat: 9:30am – 3:00pm",
};

export const DEFAULT_LOGO_IMAGE = "/src/assets/images/yalogs_logo_crest_1795455476291.jpg";
export const DEFAULT_HERO_IMAGE = "/src/assets/images/yalogs_hero_interior_1795455476990.jpg";
export const DEFAULT_CEO_IMAGE = "/assets/aistudio/Elegant_Purple_Showroom_Portrait_c1169f05.png";
export const DEFAULT_CEO_SECONDARY_IMAGE = "/assets/aistudio/image_c209482c.png";
export const DEFAULT_PRODUCT_IMAGE = "/src/assets/images/yalogs_bucket_rebrand_1797840936870.jpg";
export const DEFAULT_BANNER_IMAGE = "/src/assets/images/yalogs_local_artisan_banner_1795613021332.jpg";
export const DEFAULT_EMULSION_IMAGE = "/src/assets/images/yalogs_emulsion_rebrand_1797840938176.jpg";
export const DEFAULT_GLOSS_IMAGE = "/src/assets/images/yalogs_gloss_rebrand_1797840938623.jpg";
export const DEFAULT_EXTERIOR_IMAGE = "/src/assets/images/yalogs_exterior_collection_1795606034835.jpg";
export const DEFAULT_INDUSTRIAL_IMAGE = "/src/assets/images/yalogs_industrial_coatings_1797838700961.jpg";
export const DEFAULT_WOOD_IMAGE = "/src/assets/images/yalogs_wood_finishes_1797838702751.jpg";
export const DEFAULT_ACCESSORIES_IMAGE = "/src/assets/images/yalogs_accessories_thinners_1797838701783.jpg";
export const DEFAULT_BUILDING_MATERIALS_IMAGE = "/src/assets/images/yalogs_building_materials_1797838701268.jpg";
