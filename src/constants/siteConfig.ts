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
  whatsappNumber: "2348072863133",
  whatsappDisplay: "+234 807 286 3133",
  whatsappUrl: "https://wa.me/2348072863133",
  phone1: "+234 807 286 3133",
  phone2: "",
  email: "kennywemson1@gmail.com",
  headOffice: "13 Ijemo Agbadu Road, Ago-Oko, Abeokuta, Ogun State, Nigeria",
  branchOffice: "",
  hoursWeekday: "Mon–Fri: 8:30am – 5:30pm",
  hoursSaturday: "Sat: 9:30am – 3:00pm",
};

export const DEFAULT_LOGO_IMAGE = "/src/assets/images/yalogs_logo_crest_1795455476291.jpg";
export const DEFAULT_HERO_IMAGE = "/src/assets/images/yalogs_hero_interior_1795455476990.jpg";
export const DEFAULT_CEO_IMAGE = "/src/assets/images/yalogs_founder_yemisi_1795606033182.jpg";
export const DEFAULT_PRODUCT_IMAGE = "/src/assets/images/yalogs_paint_bucket_1795455477481.jpg";
export const DEFAULT_BANNER_IMAGE = "/src/assets/images/yalogs_local_artisan_banner_1795613021332.jpg";
export const DEFAULT_EMULSION_IMAGE = "/src/assets/images/yalogs_emulsion_collection_1795606034521.jpg";
export const DEFAULT_GLOSS_IMAGE = "/src/assets/images/yalogs_gloss_collection_1795606036069.jpg";
export const DEFAULT_EXTERIOR_IMAGE = "/src/assets/images/yalogs_exterior_collection_1795606034835.jpg";
