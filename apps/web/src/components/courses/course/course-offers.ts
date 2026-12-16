import type { Product } from '@/lib/courses/actions/enrollment.actions';

export function priceLabel(product: Product | undefined, locale: string, free: string) {
  if (!product || product.price === 0) return free;
  if (!Number.isFinite(product.price) || product.price < 0 || !/^[A-Z]{3}$/.test(product.currency)) return null;
  return new Intl.NumberFormat(locale, { style: 'currency', currency: product.currency }).format(product.price);
}

export function isBundle(product: Product) {
  return product.type?.toLowerCase() === 'bundle';
}

export function hasOfferChoices(products: Product[]) {
  return products.length > 1 || (!!products[0] && isBundle(products[0]));
}
