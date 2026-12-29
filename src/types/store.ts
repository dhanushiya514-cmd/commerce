export type ProductCategory = 'hoodies' | 'tshirts' | 'trackpants' | 'jackets';

export type GarmentModelType =
  | 'hoodie'
  | 'tshirt'
  | 'trackpants'
  | 'joggers'
  | 'cargo'
  | 'trousers'
  | 'bomber'
  | 'denim'
  | 'shell';

export type FabricType =
  | 'french-terry'
  | 'heavy-jersey'
  | 'technical-nylon'
  | 'cotton-twill'
  | 'wool-blend'
  | 'selvedge-denim'
  | 'ripstop';

export type ImageViewKey = 'front' | 'back' | 'side' | 'fabric' | 'lifestyle';

export interface ProductColorVariant {
  id: string;
  name: string;
  hex: string;
  accentHex?: string;
}

export interface ProductImages {
  front: string;
  back: string;
  side: string;
  fabric: string;
  lifestyle: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  gsmOrWeight: string;
  fit: string;
  composition: string;
  description: string;
  details: string[];
  modelType: GarmentModelType;
  fabricType: FabricType;
  colors: ProductColorVariant[];
  sizes: string[];
  images: ProductImages;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isFeatured?: boolean;
  hasGraphic?: boolean;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaCategory: ProductCategory | 'all';
  image: string;
  imageAlt: string;
  featuredProductId: string;
  theme: 'light' | 'dark';
}

export interface ComboOffer {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  price: number;
  originalPrice: number;
  savingsPercent: number;
  image: string;
  imageAlt: string;
  includedProductIds: string[];
  includedLabels: string[];
}

export interface LookbookModel {
  id: string;
  name: string;
  height: string;
  wearingSize: string;
  lookTitle: string;
  image: string;
  imageAlt: string;
  productIds: string[];
}

export interface CartItem {
  id: string;
  productId?: string;
  comboId?: string;
  name: string;
  categoryLabel: string;
  image: string;
  price: number;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
}
