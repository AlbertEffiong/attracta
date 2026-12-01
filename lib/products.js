const IMG = (id, width = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const PEXELS = (id, width = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

const ART = {
  fashion1: "1539109136881-3be0616acf4b",
  fashion2: "1490481651871-ab68de25d43d",
  fashion3: "1529139574466-a303027c1d8b",
  fashion4: "1515886657613-9f3515b0c78f",
  fashion5: "1496747611176-843222e1e57c",
  fashion6: "1469334031218-e382a71b716b",
  fashion7: "1483985988355-763728e1935b",
  fashion8: "1524504388940-b1c1722653e1",
  fashion9: "1485462537746-965f33f7f6a7",
  fashion10: "1509631179647-0177331693ae",
  garment1: "1558769132-cb1aea458c5e",
  garment2: "1598032895397-b9472444bf93",
  garment3: "1594633312681-425c7b97ccd1",
  garment4: "1489987707025-afc232f7ea0f",
  garment5: "1503342217505-b0a15ec3261c",
  garment6: "1525507119028-ed4c629a60a3",
  boutique1: "1441986300917-64674bd600d8",
  boutique2: "1512436991641-6745cdb1723f",
  editorial1: "1532453288672-3a27e9be9efd"
};

const ATELIER = {
  sewing: PEXELS(6461151),
  tailor: PEXELS(5830700),
  abujaTailor: PEXELS(12672239),
  cutting: PEXELS(6766380),
  workshop: PEXELS(28038435)
};

export const image = (id, width) => IMG(id, width);

const NOIR = { name: "Noir", hex: "#171717" };
const RED = { name: "Attracta Red", hex: "#d71920" };
const BONE = { name: "Bone", hex: "#e8e4dc" };
const ESPRESSO = { name: "Espresso", hex: "#4a3324" };
const OXBLOOD = { name: "Oxblood", hex: "#6e1b26" };
const SAND = { name: "Sand", hex: "#c9b79a" };
const OLIVE = { name: "Olive", hex: "#5f6349" };
const BLUSH = { name: "Blush", hex: "#d9b8ae" };
const IVORY = { name: "Ivory", hex: "#f5f5f5" };

export const products = [
  {
    id: "ac-01",
    slug: "aurelia-column-dress",
    name: "Aurelia Column Dress",
    collection: "The Atelier",
    category: "dresses",
    gender: "Women",
    price: 285000,
    compareAt: 340000,
    badge: "Signature",
    rating: 4.9,
    reviews: 128,
    colors: [NOIR, RED, BONE],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion1), IMG(ART.fashion6), IMG(ART.fashion5)],
    description:
      "A column dress cut on the bias from fluid crepe. The Aurelia skims the body, falls cleanly to the ankle and is finished by hand with a discreet back zip — a study in restraint.",
    details: [
      "Hand-finished in our Abuja atelier",
      "Bias-cut silhouette with a fully lined body",
      "Concealed back zip and gentle shoulder structure",
      "Made to order in 5–7 working days"
    ],
    materials: "Viscose crepe with a silk lining.",
    care: "Dry clean only. Store on a padded hanger away from direct sunlight.",
    featured: true,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-02",
    slug: "nocturne-wool-coat",
    name: "Nocturne Wool Coat",
    collection: "The Atelier",
    category: "outerwear",
    gender: "Women",
    price: 420000,
    compareAt: null,
    badge: "New",
    rating: 4.8,
    reviews: 64,
    colors: [NOIR, ESPRESSO, OXBLOOD],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion1), IMG(ART.fashion5), IMG(ART.garment1)],
    description:
      "The Nocturne is cut in one uninterrupted line from double-faced wool. A clean collar, hidden closure and considered shoulder give it the quiet authority of a modern classic.",
    details: [
      "Single-breasted, fully lined construction",
      "Hidden button closure and welt pockets",
      "Cut for layering over tailoring",
      "Limited first run of 120 pieces"
    ],
    materials: "Italian wool blend with a cupro lining.",
    care: "Dry clean sparingly. Brush gently and store on a wide hanger.",
    featured: true,
    newArrival: true,
    limited: false
  },
  {
    id: "ac-03",
    slug: "cielo-tailored-shirt",
    name: "Cielo Tailored Shirt",
    collection: "Everyday Objects",
    category: "ready-to-wear",
    gender: "Unisex",
    price: 195000,
    compareAt: 230000,
    badge: "Cult piece",
    rating: 4.7,
    reviews: 212,
    colors: [
      { name: "Chalk", hex: "#f5f5f5" },
      SAND,
      NOIR
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.garment2), IMG(ART.garment4), IMG(ART.fashion8)],
    description:
      "Our most-worn shirt, reduced to its essentials. A crisp cotton poplin body, a softly structured collar and no visible branding — designed to disappear into the everyday.",
    details: [
      "Hand-cut cotton poplin",
      "Mother-of-pearl buttons",
      "Single-needle stitched seams",
      "Unisex sizing, XS–XXL"
    ],
    materials: "Organic cotton poplin.",
    care: "Machine wash cold. Line dry and press on a low setting.",
    featured: true,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-04",
    slug: "ondine-pleated-skirt",
    name: "Ondine Pleated Skirt",
    collection: "Everyday Objects",
    category: "ready-to-wear",
    gender: "Women",
    price: 165000,
    compareAt: null,
    badge: "Atelier favourite",
    rating: 4.8,
    reviews: 91,
    colors: [BONE, NOIR, BLUSH],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion5), IMG(ART.fashion4), IMG(ART.boutique1)],
    description:
      "A softly pleated midi skirt with the poise of couture and the ease of an everyday piece. The Ondine moves beautifully and pairs just as well with a crisp shirt as it does with a knit.",
    details: [
      "Knife pleats held at the waistband",
      "Elasticated back for comfort",
      "Fully lined for opacity",
      "Folds flat for travel"
    ],
    materials: "Recycled polyester crepe with a cotton lining.",
    care: "Hand wash cold. Hang to dry; cool iron if needed.",
    featured: false,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-05",
    slug: "atelier-wool-suit",
    name: "Atelier Wool Suit",
    collection: "The Gentleman",
    category: "tailoring",
    gender: "Men",
    price: 390000,
    compareAt: null,
    badge: null,
    rating: 4.9,
    reviews: 47,
    colors: [ESPRESSO, NOIR],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion10), IMG(ART.fashion3), IMG(ART.fashion6)],
    description:
      "A half-canvas wool suit with a soft shoulder and a clean, elongated line. Built for the boardroom and everything after it, then altered by our tailors as your shape changes.",
    details: [
      "Half-canvas jacket construction",
      "Flat-front trousers with adjusters",
      "Free first alteration at our atelier",
      "Complimentary press for life"
    ],
    materials: "Super 110s wool with a breathable viscose lining.",
    care: "Dry clean only. Rest on a wooden hanger between wears.",
    featured: true,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-06",
    slug: "terra-ankara-gown",
    name: "Terra Ankara Gown",
    collection: "Sun Archive",
    category: "traditional",
    gender: "Women",
    price: 320000,
    compareAt: null,
    badge: "Limited",
    rating: 4.6,
    reviews: 38,
    colors: [SAND, RED, NOIR],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion5), IMG(ART.fashion2), IMG(ART.fashion9)],
    description:
      "Hand-selected Ankara cotton is cut into a sculpted gown that honours tradition without nostalgia. The Terra is made in a small run by three garment artisans in Abuja, each piece taking a full day to finish.",
    details: [
      "Hand-selected Ankara cotton",
      "Structured bodice with a full skirt",
      "Hidden pockets and a clean finish",
      "Limited run of 80 pieces"
    ],
    materials: "Printed cotton with a cotton lining.",
    care: "Hand wash cold. Dry in shade to protect the print.",
    featured: true,
    newArrival: false,
    limited: true
  },
  {
    id: "ac-07",
    slug: "marlowe-corporate-trouser",
    name: "Marlowe Corporate Trouser",
    collection: "The Gentleman",
    category: "corporate",
    gender: "Men",
    price: 275000,
    compareAt: null,
    badge: null,
    rating: 4.8,
    reviews: 73,
    colors: [NOIR, ESPRESSO, OLIVE],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.garment3), IMG(ART.garment4), IMG(ART.fashion7)],
    description:
      "A corporate trouser pared back to its purest form. Clean lines, a pressed crease and a comfortable waistband make it the quiet anchor of a working wardrobe.",
    details: [
      "Flat-front with a pressed crease",
      "Side adjusters and a concealed hook",
      "Hemmed to your measurement",
      "Handmade in Abuja"
    ],
    materials: "Wool-blend suiting with a cotton pocket bag.",
    care: "Dry clean only. Press with a cloth to protect the finish.",
    featured: false,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-08",
    slug: "seraphine-bridal-gown",
    name: "Seraphine Bridal Gown",
    collection: "The Bridal Room",
    category: "bridal",
    gender: "Women",
    price: 520000,
    compareAt: null,
    badge: "Bridal",
    rating: 5,
    reviews: 26,
    colors: [IVORY, { name: "Champagne", hex: "#d9c39a" }],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion5), IMG(ART.fashion2), IMG(ART.fashion10)],
    description:
      "Our bridal commission, made to be kept. A fitted bodice with hand-beaded detailing falls into a soft skirt, shaped through a series of private fittings at the atelier.",
    details: [
      "Hand-beaded bodice",
      "Three private fittings included",
      "Custom length and neckline",
      "Archival storage box provided"
    ],
    materials: "Silk crepe, duchess satin and pearl beadwork.",
    care: "Specialist clean only. Store in the archival box provided.",
    featured: true,
    newArrival: false,
    limited: true
  },
  {
    id: "ac-09",
    slug: "rive-linen-shirt",
    name: "Rive Linen Shirt",
    collection: "Everyday Objects",
    category: "ready-to-wear",
    gender: "Men",
    price: 210000,
    compareAt: 245000,
    badge: "New",
    rating: 4.7,
    reviews: 156,
    colors: [BONE, NOIR],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.garment2), IMG(ART.garment4), IMG(ART.fashion1)],
    description:
      "A linen shirt made for warm cities. Garment-washed for a soft hand, with a relaxed body and a collar that holds its shape through the longest day.",
    details: [
      "Garment-washed European linen",
      "Relaxed body with a clean placket",
      "Reinforced side seams",
      "True to size"
    ],
    materials: "100% European linen.",
    care: "Machine wash cold. Line dry; embrace the natural crease.",
    featured: false,
    newArrival: true,
    limited: false
  },
  {
    id: "ac-10",
    slug: "isolde-evening-dress",
    name: "Isolde Evening Dress",
    collection: "The Atelier",
    category: "dresses",
    gender: "Women",
    price: 310000,
    compareAt: null,
    badge: "Runway",
    rating: 4.8,
    reviews: 58,
    colors: [NOIR, OXBLOOD],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion6), IMG(ART.fashion9), IMG(ART.fashion4)],
    description:
      "Seen in the SS26 presentation. A sculpted bodice gives way to a fluid skirt, creating drama without weight — all the presence, none of the compromise.",
    details: [
      "Sculpted internal bodice",
      "Fluid bias-cut skirt",
      "Concealed side zip",
      "Runway sample fit"
    ],
    materials: "Silk-crepe with a structured cotton interlining.",
    care: "Dry clean only. Store flat or on a padded hanger.",
    featured: true,
    newArrival: false,
    limited: true
  },
  {
    id: "ac-11",
    slug: "verdant-safari-suit",
    name: "Verdant Safari Suit",
    collection: "The Gentleman",
    category: "tailoring",
    gender: "Men",
    price: 245000,
    compareAt: null,
    badge: null,
    rating: 4.7,
    reviews: 44,
    colors: [OLIVE, SAND],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion3), IMG(ART.fashion10), IMG(ART.garment3)],
    description:
      "A relaxed safari suit in washed cotton twill. Considered pockets, a soft shoulder and a tapered trouser make it as practical as it is refined.",
    details: [
      "Garment-washed cotton twill",
      "Four functional pockets",
      "Soft, unconstructed shoulder",
      "Softens with wear"
    ],
    materials: "Cotton twill with a cotton lining.",
    care: "Machine wash cold. Press on a medium setting.",
    featured: false,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-12",
    slug: "amara-silk-blouse",
    name: "Amara Silk Blouse",
    collection: "The Atelier",
    category: "ready-to-wear",
    gender: "Women",
    price: 230000,
    compareAt: null,
    badge: "New",
    rating: 4.8,
    reviews: 62,
    colors: [SAND, NOIR, BLUSH],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion4), IMG(ART.fashion2), IMG(ART.fashion8)],
    description:
      "The Amara is built around a single sweeping line, finished with a soft collar and a fluid sleeve that moves without effort. A quiet essential for the atelier and beyond.",
    details: [
      "Washed silk with a matte finish",
      "Concealed button placket",
      "Fluid sleeve with a refined cuff",
      "Handmade in limited batches"
    ],
    materials: "Washed mulberry silk.",
    care: "Hand wash cold or dry clean. Cool iron on the reverse.",
    featured: true,
    newArrival: true,
    limited: false
  },
  {
    id: "ac-13",
    slug: "noma-weekend-set",
    name: "Noma Weekend Set",
    collection: "Field Notes",
    category: "ready-to-wear",
    gender: "Unisex",
    price: 185000,
    compareAt: 220000,
    badge: null,
    rating: 4.6,
    reviews: 98,
    colors: [OLIVE, BLUSH],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.garment1), IMG(ART.editorial1), IMG(ART.fashion7)],
    description:
      "Built for unhurried days. A relaxed shirt and matching trouser in washed cotton, cut with clean lines and finished with understated detail — quietly technical, never loud.",
    details: [
      "Washed cotton with a soft hand",
      "Elasticated trouser waist",
      "Reinforced seams",
      "Unisex sizing"
    ],
    materials: "Garment-washed cotton.",
    care: "Machine wash cold. Do not tumble dry.",
    featured: false,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-14",
    slug: "celeste-structured-dress",
    name: "Celeste Structured Dress",
    collection: "The Atelier",
    category: "dresses",
    gender: "Women",
    price: 355000,
    compareAt: null,
    badge: "New",
    rating: 4.9,
    reviews: 41,
    colors: [BONE, NOIR],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion9), IMG(ART.fashion1), IMG(ART.fashion6)],
    description:
      "An architectural day dress with a softened waist and a clean neckline. Cut from a single length of structured cotton, the line stays precise without losing ease.",
    details: [
      "Structured cotton with a soft finish",
      "Concealed back zip",
      "Side pockets",
      "Made in small batches"
    ],
    materials: "Structured cotton with a cotton lining.",
    care: "Dry clean or hand wash cold. Press on a medium setting.",
    featured: false,
    newArrival: true,
    limited: false
  },
  {
    id: "ac-15",
    slug: "lune-tailored-blazer",
    name: "Lune Tailored Blazer",
    collection: "Everyday Objects",
    category: "corporate",
    gender: "Women",
    price: 265000,
    compareAt: null,
    badge: null,
    rating: 4.8,
    reviews: 84,
    colors: [BLUSH, NOIR, OLIVE],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [IMG(ART.fashion10), IMG(ART.garment3), IMG(ART.fashion3)],
    description:
      "The tailored blazer, corrected. A gentle shoulder, a nipped waist and an easy sleeve — the layer you reach for when the day has no end.",
    details: [
      "Softly structured shoulder",
      "Single-button front",
      "Fully lined with bound seams",
      "Everyday fit"
    ],
    materials: "Wool-blend suiting with a cupro lining.",
    care: "Dry clean only. Steam to refresh between wears.",
    featured: false,
    newArrival: false,
    limited: false
  },
  {
    id: "ac-16",
    slug: "bespoke-commission",
    name: "Bespoke Commission",
    collection: "By Appointment",
    category: "bespoke",
    gender: "Unisex",
    price: 650000,
    compareAt: null,
    badge: "Made to order",
    rating: 5,
    reviews: 19,
    colors: [
      { name: "Atelier choice", hex: "#d71920" },
      NOIR
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    images: [ATELIER.sewing, ATELIER.cutting, IMG(ART.fashion1)],
    description:
      "A garment made only for you. Begin with a private fitting at the atelier, choose your fabric, silhouette and finishing details, then return for a series of fittings before it is complete.",
    details: [
      "Private fitting at the Abuja atelier or by video",
      "Personal pattern drafted to your measurements",
      "Choice of fabrics, linings and finishes",
      "Six-week making period",
      "Complimentary lifetime alterations"
    ],
    materials: "Client-selected fabrics and linings.",
    care: "Care instructions are tailored to your chosen materials at handover.",
    featured: false,
    newArrival: false,
    limited: true
  }
];

export const categories = [
  { slug: "all", label: "All pieces" },
  { slug: "dresses", label: "Dresses" },
  { slug: "tailoring", label: "Tailoring" },
  { slug: "ready-to-wear", label: "Ready-to-wear" },
  { slug: "corporate", label: "Corporate" },
  { slug: "traditional", label: "Traditional" },
  { slug: "outerwear", label: "Outerwear" },
  { slug: "bridal", label: "Bridal" },
  { slug: "bespoke", label: "Bespoke" }
];

export const genderLinks = [
  { label: "Women's fashion", href: "/shop?q=Women" },
  { label: "Men's fashion", href: "/shop?q=Men" },
  { label: "Unisex", href: "/shop?q=Unisex" },
  { label: "Bridal", href: "/shop?category=bridal" },
  { label: "Bespoke orders", href: "/shop?category=bespoke" }
];

export const collections = [
  {
    title: "Women",
    subtitle: "The Atelier",
    copy: "Sculpted dresses and considered tailoring.",
    href: "/shop?q=Women",
    image: IMG(ART.fashion1)
  },
  {
    title: "Men",
    subtitle: "The Gentleman",
    copy: "Sharp suits, shirts and corporate separates.",
    href: "/shop?q=Men",
    image: IMG(ART.fashion10)
  },
  {
    title: "Bridal",
    subtitle: "The Bridal Room",
    copy: "Made to be remembered, not just worn.",
    href: "/shop?category=bridal",
    image: IMG(ART.fashion5)
  }
];

export const campaignSlides = [
  {
    eyebrow: "The Atelier Collection",
    title: "Cut with intention.\nWorn for years.",
    copy:
      "Garments patterned, stitched and finished in our Abuja atelier. Numbered, signed and made only when you ask.",
    cta: "Explore the atelier",
    href: "/shop?category=bespoke",
    image: ATELIER.sewing
  },
  {
    eyebrow: "The Bridal Room",
    title: "Something borrowed.\nSomething Attracta.",
    copy:
      "A private fitting, a hand-beaded gown, and a silhouette made to carry you from the aisle to the after-party.",
    cta: "Discover bridal",
    href: "/shop?category=bridal",
    image: IMG(ART.fashion5)
  },
  {
    eyebrow: "The Everyday Edit",
    title: "Quiet luxury,\nconsidered.",
    copy:
      "The Cielo shirt and the everyday pieces you will reach for without thinking. Less, but better, always.",
    cta: "Shop everyday icons",
    href: "/shop?category=ready-to-wear",
    image: IMG(ART.garment1)
  }
];

export const lookbook = [
  {
    id: "lb-01",
    title: "The Quiet Hours",
    season: "SS26",
    note: "Shot at first light, Wuse II.",
    image: IMG(ART.fashion1),
    size: "tall"
  },
  {
    id: "lb-02",
    title: "Study in Oxblood",
    season: "AW26",
    note: "The Aurelia, in structured crepe.",
    image: IMG(ART.fashion6),
    size: "standard"
  },
  {
    id: "lb-03",
    title: "Atelier No. 4",
    season: "The Making",
    note: "Finishing a seam, by hand.",
    image: ATELIER.sewing,
    size: "standard"
  },
  {
    id: "lb-04",
    title: "Lines of Abuja",
    season: "SS26",
    note: "Sand tones and soft cotton.",
    image: IMG(ART.fashion5),
    size: "wide"
  },
  {
    id: "lb-05",
    title: "Sculpted",
    season: "AW26",
    note: "The Isolde dress, backstage.",
    image: IMG(ART.fashion9),
    size: "standard"
  },
  {
    id: "lb-06",
    title: "The Ivory Room",
    season: "The Bridal Room",
    note: "Seraphine, hand-beaded.",
    image: IMG(ART.fashion2),
    size: "tall"
  },
  {
    id: "lb-07",
    title: "Movement",
    season: "Everyday Objects",
    note: "Cielo, in motion.",
    image: IMG(ART.garment2),
    size: "standard"
  },
  {
    id: "lb-08",
    title: "After Dark",
    season: "AW26",
    note: "Nocturne, at the close of the day.",
    image: IMG(ART.fashion1),
    size: "standard"
  },
  {
    id: "lb-09",
    title: "The Long Table",
    season: "The House",
    note: "Artisans, at the end of a season.",
    image: ATELIER.workshop,
    size: "wide"
  },
  {
    id: "lb-10",
    title: "Second Skin",
    season: "SS26",
    note: "Amara, in washed silk.",
    image: IMG(ART.fashion4),
    size: "standard"
  }
];

export const marqueeWords = [
  "Bespoke tailoring",
  "Sustainable luxury",
  "Ready-to-wear",
  "Made to measure",
  "Abuja · Worldwide",
  "Hand-finished"
];

export const hero = {
  mainImage: IMG(ART.fashion1),
  insetImage: IMG(ART.garment1),
  aboutImage: ATELIER.tailor
};

export const aboutImages = {
  hero: IMG(ART.fashion1),
  craft: ATELIER.sewing,
  material: IMG(ART.garment1),
  portrait: IMG(ART.fashion8),
  studio: ATELIER.abujaTailor
};

export const values = [
  {
    number: "01",
    title: "Fabric",
    copy:
      "We work with traceable cottons, linens and wool from named mills. No exotic skins, no plastic where a natural fibre will do."
  },
  {
    number: "02",
    title: "Maker",
    copy:
      "Each garment is made by a named artisan paid a living wage. Our atelier trains six apprentices every year, with a path to partnership."
  },
  {
    number: "03",
    title: "Longevity",
    copy:
      "Every piece is designed to be altered and repaired. We adjust Attracta garments for life, at cost, because the most sustainable garment is the one you keep."
  }
];

export const featuredProducts = products.filter((product) => product.featured);

export function getProductBySlug(slug) {
  return products.find((product) => product.slug === slug) || null;
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const sameCategory = products.filter(
    (item) => item.slug !== product.slug && item.category === product.category
  );
  const others = products.filter(
    (item) =>
      item.slug !== product.slug &&
      item.category !== product.category &&
      item.gender === product.gender
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function sortProducts(items, sort) {
  const copy = [...items];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "newest":
      return copy.sort((a, b) => Number(b.newArrival) - Number(a.newArrival));
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy;
  }
}
