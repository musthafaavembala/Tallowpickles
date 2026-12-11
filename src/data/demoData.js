import { CATALOG_PRODUCTS } from '../utils/catalog';
import { DEFAULT_SUPPORT_EMAIL } from '../../functions/src/businessConfig.js';

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-beef',
    name: 'Beef Pickle',
    slug: 'beef-pickle',
    description: '',
    image: CATALOG_PRODUCTS[0].image,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'cat-chicken',
    name: 'Chicken Pickle',
    slug: 'chicken-pickle',
    description: '',
    image: CATALOG_PRODUCTS[1].image,
    active: true,
    sortOrder: 2,
  },
  {
    id: 'cat-fish',
    name: 'Toona Fish Pickle',
    slug: 'fish-pickle',
    description: '',
    image: CATALOG_PRODUCTS[2].image,
    active: true,
    sortOrder: 3,
  },
];

export const INITIAL_PRODUCTS = CATALOG_PRODUCTS.map(({ image, ...product }) => ({
  ...product,
  id: `prod-${product.slug}`,
  images: [image],
  primaryImage: image,
  available: true,
  published: true,
}));

export const INITIAL_SETTINGS = {
  storeName: 'TALLOW',
  tagline: 'Authentic Taste. Premium Quality.',
  supportEmail: DEFAULT_SUPPORT_EMAIL,
  supportPhone: '+91 83018 48407',
  whatsappNumber: '+91 83018 48407',
  address: '',
  shippingCharge: 79,
  freeShippingThreshold: 999,
  codEnabled: true,
  codFee: 0,
  lowStockThreshold: 10,
};
