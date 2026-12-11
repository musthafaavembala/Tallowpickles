import beefImage from '../images/beef.jpeg';
import chickenImage from '../images/chicken.jpeg';
import toonaImage from '../images/Fish (toona).jpeg';
import { getProductVariants, normalizeProductName } from './productVariants';

const PRODUCT_IMAGES = {
  'Beef Pickle': beefImage,
  'Chicken Pickle': chickenImage,
  'Toona Fish Pickle': toonaImage,
};

const PRODUCT_SLUGS = {
  'Beef Pickle': 'beef-pickle',
  'Chicken Pickle': 'chicken-pickle',
  'Toona Fish Pickle': 'fish-pickle',
};

export const CATALOG_PRODUCTS = [
  ...Object.keys(PRODUCT_IMAGES).map((name) => ({
    name,
    category: name,
    slug: PRODUCT_SLUGS[name],
    image: PRODUCT_IMAGES[name],
    weights: getProductVariants(name),
  })),
];

function canonicalWeights(product, canonicalProduct) {
  const configuredWeights = Array.isArray(product?.weights) ? product.weights : [];
  return canonicalProduct.weights.map((variant) => {
    const configured = configuredWeights.find((weight) => weight?.weight === variant.weight);
    const stock = Number(configured?.stock);
    return configured?.stock !== undefined &&
      configured?.stock !== null &&
      Number.isFinite(stock) &&
      stock >= 0
      ? { ...variant, stock }
      : { ...variant };
  });
}

function canonicalImages(product, canonicalProduct) {
  const configuredImages = [
    product?.primaryImage,
    ...(Array.isArray(product?.images) ? product.images : []),
    product?.image,
  ].filter(
    (image) =>
      typeof image === 'string' &&
      image.trim() &&
      !image.toLowerCase().includes('/samples/')
  );
  const images = [...new Set(configuredImages)];
  if (images.length === 0) images.push(canonicalProduct.image);
  const primaryImage = images.includes(product?.primaryImage)
    ? product.primaryImage
    : images[0];
  return { image: primaryImage, images, primaryImage };
}

export function getCatalogProduct(product) {
  const name = normalizeProductName(typeof product === 'string' ? product : product?.name);
  return CATALOG_PRODUCTS.find((item) => item.name === name) || null;
}

export function isCatalogProduct(product) {
  const canonical = getCatalogProduct(product);
  const category = normalizeProductName(product?.category);
  return Boolean(canonical && (!product?.category?.trim() || category === canonical.category));
}

export function isCatalogCategory(category) {
  const name = normalizeProductName(category?.name);
  return CATALOG_PRODUCTS.some((product) => product.category === name);
}

export function canonicalizeCatalogProduct(product) {
  const canonical = getCatalogProduct(product);
  if (!canonical || !isCatalogProduct(product)) return null;
  const productImages = canonicalImages(product, canonical);
  return {
    ...product,
    name: canonical.name,
    category: canonical.category,
    slug: canonical.slug,
    ...productImages,
    available: product.available !== false,
    weights: canonicalWeights(product, canonical),
  };
}

export function filterCatalogProducts(products) {
  const matches = new Map();
  for (const product of products) {
    const canonical = getCatalogProduct(product);
    if (!canonical || matches.has(canonical.name)) continue;
    const normalized = canonicalizeCatalogProduct(product);
    if (normalized) matches.set(canonical.name, normalized);
  }
  return CATALOG_PRODUCTS.map((product) => matches.get(product.name)).filter(Boolean);
}

export function filterCatalogCategories(categories) {
  const matches = new Map();
  for (const category of categories) {
    const name = normalizeProductName(category?.name);
    const canonical = CATALOG_PRODUCTS.find((product) => product.category === name);
    if (canonical && !matches.has(canonical.category)) {
      matches.set(canonical.category, {
        ...category,
        name: canonical.category,
        slug: canonical.slug,
        image: canonical.image,
      });
    }
  }
  return CATALOG_PRODUCTS.map((product) => matches.get(product.category)).filter(Boolean);
}
