import { createServerClient, GeneratedApi } from '@game-guild/client';
import type { Product } from '../actions/enrollment.actions';
type PublicProductDto = GeneratedApi.CommerceProductsProduct;

function mapStorefrontProduct(product: PublicProductDto): Product | null {
  if (!product.id || !product.name || product.isPublished === false) {
    return null;
  }

  const pricing = product.pricing ?? [];
  const primaryPricing = pricing.find((entry) => entry.isDefault) ?? pricing.find((entry) => typeof entry.currentPrice === 'number') ?? pricing[0];

  const price = primaryPricing?.currentPrice ?? primaryPricing?.salePrice ?? primaryPricing?.basePrice;
  if (price == null || !Number.isFinite(price) || price < 0) return null;

  return {
    id: product.id,
    name: product.name,
    type: product.isBundle ? 'bundle' : product.type,
    price,
    currency: primaryPricing?.currency ?? 'USD',
    description: product.description ?? product.shortDescription ?? undefined,
  };
}

// A successful empty link list uses direct self-enrollment. An unavailable store
// must never advertise a zero price or offer that path as a fallback.
export async function getPublicCourseProducts(courseId: string): Promise<Product[] | null> {
  try {
    const baseUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
    const client = createServerClient({ baseUrl: baseUrl.replace(/\/$/, ''), timeout: 3000 });
    const programs = new GeneratedApi.LearningCoursesProgramModule(client);
    const products = new GeneratedApi.CommerceProductsModule(client);
    const links = await programs.getCoursesProducts(courseId);
    if (!links.ok || !Array.isArray(links.data)) return null;
    if (links.data.length === 0) return [];
    const ids = [...new Set(links.data.filter((id): id is string => typeof id === 'string' && !!id))];
    const offers = await Promise.all(
      ids.map(async (id) => {
        const result = await products.getProductsForGetProductsByProductId(id, { includePricing: true });
        return result.ok ? mapStorefrontProduct(result.data) : null;
      }),
    );
    const priced = offers.filter((item): item is Product => item !== null);
    return priced.length ? priced : null;
  } catch {
    return null;
  }
}
