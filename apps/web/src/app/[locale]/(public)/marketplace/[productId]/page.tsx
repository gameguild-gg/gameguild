import { cn } from "@game-guild/ui/lib/utils";
import { AddToCartForm } from '@/components/marketplace/add-to-cart-form';
import {
  MarketplaceSubscriptionCheckout,
  type MarketplaceSubscriptionTierOption,
} from '@/components/marketplace/marketplace-subscription-checkout';
import { CurrencyPriceDisplay } from '@/components/currency/currency-price-display';
import { CurrencySwitcher } from '@/components/currency/currency-switcher';
import { Link } from '@/i18n/navigation';
import { getMarketplaceProduct } from '@/lib/marketplace/queries';
import { buildProductJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { Badge } from '@game-guild/ui/components/badge';
import { buttonVariants } from '@game-guild/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

function normalizeBillingInterval(interval: string | undefined): MarketplaceSubscriptionTierOption['billingInterval'] {
  if (interval === 'Quarterly' || interval === 'SemiAnnually' || interval === 'Annually') {
    return interval;
  }
  return 'Monthly';
}

// Dynamic metadata for the storefront product page; shares the request-scoped product
// lookup with the page body (getMarketplaceProduct is React-cache'd).
export async function generateMetadata({ params }: { params: Promise<{ productId: string }> }): Promise<Metadata> {
  const { productId } = await params;
  const product = await getMarketplaceProduct(productId);

  if (!product || product.type === 'Physical') {
    return {
      title: 'Product Not Found',
      description: 'The requested marketplace product could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const name = product.name ?? 'Marketplace product';
  const description = product.shortDescription ?? product.description ?? `View ${name} on the GameGuild Marketplace.`;

  return {
    title: name,
    description,
    openGraph: {
      title: name,
      description,
      ...(product.imageUrl ? { images: [product.imageUrl] } : {}),
    },
  };
}

export default async function MarketplaceProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const [{ productId }, t, locale] = await Promise.all([params, getTranslations('marketplace'), getLocale()]);
  const product = await getMarketplaceProduct(productId);
  if (!product || product.type === 'Physical') notFound();

  const isSubscriptionProduct = product.type === 'Subscription';
  const price = product.pricing?.find((item) => item.isDefault) ?? product.pricing?.[0];
  const subscriptionPlans: MarketplaceSubscriptionTierOption[] = (product.subscriptionPlans ?? [])
    .filter((plan) => plan.isActive !== false && Boolean(plan.id))
    .map((plan) => ({
      id: plan.id!,
      subscriptionPlanId: plan.subscriptionPlanId ?? null,
      name: plan.name ?? 'Subscription',
      description: plan.description ?? null,
      price: typeof plan.price === 'number' ? plan.price : 0,
      currency: plan.currency ?? 'USD',
      billingInterval: normalizeBillingInterval(plan.billingInterval),
      trialPeriodDays: typeof plan.trialPeriodDays === 'number' ? plan.trialPeriodDays : 0,
      isDefault: Boolean(plan.isDefault),
      planFamily: plan.planFamily ?? null,
    }));
  const defaultTier = subscriptionPlans.find((plan) => plan.isDefault) ?? subscriptionPlans[0];
  const offer = isSubscriptionProduct
    ? (defaultTier ? { price: defaultTier.price, priceCurrency: defaultTier.currency } : null)
    : (typeof price?.currentPrice === 'number'
      ? { price: price.currentPrice, priceCurrency: price.currency }
      : null);
  const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || null;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem] lg:px-8">
      <JsonLd
        data={buildProductJsonLd({
          name: product.name ?? 'Marketplace product',
          description: product.shortDescription ?? product.description,
          url: `/marketplace/${productId}`,
          imageUrl: product.imageUrl ?? undefined,
          offer,
        })}
      />
      <section className="space-y-5">
        <Badge variant="outline">{product.type}</Badge>
        <h1 className="text-4xl font-semibold tracking-tight">{product.name}</h1>
        <p className="max-w-3xl leading-7 text-muted-foreground">{product.description ?? product.shortDescription}</p>
      </section>
      <Card>
        <CardHeader>
          <CardTitle>
            {isSubscriptionProduct ? (
              t('subscriptionPlans')
            ) : price ? (
              // Price transparency (issue #412 spec E): original listing price plus the
              // approximate value in the visitor's selected display currency.
              <span className="flex flex-col gap-1">
                <span>{`${price.currentPrice} ${price.currency}`}</span>
                {typeof price.currentPrice === 'number' ? (
                  <>
                    <CurrencyPriceDisplay amount={price.currentPrice} currency={price.currency ?? 'USD'} />
                    <CurrencySwitcher className="pt-1" />
                  </>
                ) : null}
              </span>
            ) : t('priceUnavailable')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isSubscriptionProduct ? (
            <>
              <MarketplaceSubscriptionCheckout
                locale={locale}
                plans={subscriptionPlans}
                productId={product.id ?? productId}
                stripePublishableKey={stripePublishableKey}
              />
              <Link
                href="/workspace/economy/subscriptions"
                className={cn(buttonVariants({ variant: "outline", className: "w-full" }))}
              >
                {t("manageSubscriptions")}
              </Link>
            </>
          ) : (
            <>
              <AddToCartForm product={product} labels={{ add: t('addToCart'), quantity: t('quantity'), unavailable: t('priceUnavailable') }} />
              <Link
                href="/marketplace/cart"
                className={cn(buttonVariants({ variant: "outline", className: "w-full" }))}
              >
                {t("viewCart")}
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
