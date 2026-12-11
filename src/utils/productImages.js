import { getCatalogProduct } from './catalog';

export function getPrimaryProductImage(product) {
  const images = Array.isArray(product?.images) ? product.images : [];
  if (product?.primaryImage && images.includes(product.primaryImage)) {
    return product.primaryImage;
  }
  return images[0] || getCatalogProduct(product)?.image || '';
}
