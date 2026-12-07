export const STORE_NAME = "NovaCart";
export const STORE_TAGLINE = "Curated Tech, Lifestyle & Everyday Essentials";

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export interface CategoryDefinition {
  slug: string;
  name: string;
  description: string;
  accent: string;
  subCategories: {
    slug: string;
    name: string;
    description: string;
  }[];
}

export const STORE_CATEGORIES: CategoryDefinition[] = [
  {
    slug: "electronics",
    name: "Electronics",
    description: "Flagship smartphones, studio audio, laptops, and smart wearables.",
    accent: "from-sky-500/15 to-indigo-500/15",
    subCategories: [
      {
        slug: "mobile",
        name: "Mobile",
        description: "5G smartphones and everyday mobile essentials.",
      },
      {
        slug: "audio",
        name: "Audio",
        description: "Active noise-cancelling headphones and wireless speakers.",
      },
      {
        slug: "laptops",
        name: "Laptops",
        description: "Ultrabooks, creator workstations, and mechanical keyboards.",
      },
      {
        slug: "wearables",
        name: "Wearables",
        description: "Smartwatches and fitness tracking bands.",
      },
    ],
  },
  {
    slug: "fashion",
    name: "Fashion",
    description: "Minimalist outerwear, running footwear, and everyday carry.",
    accent: "from-amber-500/15 to-rose-500/15",
    subCategories: [
      {
        slug: "outerwear",
        name: "Outerwear",
        description: "All-weather jackets and layered essentials.",
      },
      {
        slug: "footwear",
        name: "Footwear",
        description: "Lightweight runners and versatile everyday sneakers.",
      },
      {
        slug: "accessories",
        name: "Accessories",
        description: "Backpacks, polarized eyewear, and travel gear.",
      },
    ],
  },
  {
    slug: "home-living",
    name: "Home & Living",
    description: "Desk lighting, specialty coffee gear, and modern workspace tools.",
    accent: "from-emerald-500/15 to-teal-500/15",
    subCategories: [
      {
        slug: "lighting",
        name: "Lighting",
        description: "Architectural desk lamps and ambient lighting.",
      },
      {
        slug: "kitchen",
        name: "Kitchen",
        description: "Precision brewers and smart countertop appliances.",
      },
      {
        slug: "workspace",
        name: "Workspace",
        description: "Ergonomic desk mats, keyboards, and stands.",
      },
    ],
  },
];

export const PRODUCTS_PER_PAGE = 9;
