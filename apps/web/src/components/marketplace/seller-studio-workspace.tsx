'use client';

import {
  createSellerProductAction,
  deactivateSellerSubscriptionTierAction,
  setSellerProductPricingAction,
  setSellerProductPublishedAction,
  upsertSellerSubscriptionTierAction,
  type MarketplaceActionResult,
} from '@/lib/marketplace/actions';
import type { CommerceProductsProduct, CommerceProductsProductType } from '@game-guild/client';
import { Badge } from '@game-guild/ui/components/badge';
import { Button } from '@game-guild/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import { Input } from '@game-guild/ui/components/input';
import { useState, useTransition } from 'react';
import { MarketplaceActionNotice } from './marketplace-action-notice';

const productTypes: CommerceProductsProductType[] = [
  'Program', 'Course', 'Bundle', 'Subscription', 'Workshop', 'Mentorship', 'Ebook',
  'ResourcePack', 'Community', 'Certification', 'LearningPathway', 'Service', 'Other',
];

const billingIntervals = ['Monthly', 'Quarterly', 'SemiAnnually', 'Annually'] as const;

function formText(data: FormData, key: string, fallback = ''): string {
  const value = data.get(key);
  return typeof value === 'string' ? value : fallback;
}

export function SellerStudioWorkspace({ products, labels }: {
  labels: {
    create: string; defaultPrice: string; draft: string; name: string; pricing: string;
    publish: string; published: string; shortDescription: string; title: string; unpublish: string;
    saveSubscriptionTier?: string; tierName?: string; tierPrice?: string; trialDays?: string;
    planFamilyOptional?: string; deactivateTier?: string; activeTier?: string; inactiveTier?: string;
  };
  products: CommerceProductsProduct[];
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<MarketplaceActionResult<unknown> | null>(null);

  return (
    <div className="space-y-6">
      <MarketplaceActionNotice result={result} />
      <Card>
        <CardHeader><CardTitle>{labels.create}</CardTitle></CardHeader>
        <CardContent>
          <form action={(data) => startTransition(async () => setResult(await createSellerProductAction({
            name: formText(data, 'name'),
            shortDescription: formText(data, 'shortDescription'),
            type: formText(data, 'type', 'Other') as CommerceProductsProductType,
          })))} className="grid gap-3 sm:grid-cols-2">
            <Input name="name" placeholder={labels.name} required />
            <select name="type" className="h-9 rounded-md border bg-background px-3 text-sm">
              {productTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <Input name="shortDescription" placeholder={labels.shortDescription} className="sm:col-span-2" />
            <Button type="submit" disabled={pending}>{labels.create}</Button>
          </form>
        </CardContent>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {products.map((product) => {
          const tiers = product.subscriptionPlans ?? [];
          return (
          <Card key={product.id}>
            <CardHeader className="flex-row items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-base">{product.name}</CardTitle>
                {product.type ? <Badge variant="outline">{product.type}</Badge> : null}
              </div>
              <Badge variant={product.isPublished ? 'default' : 'secondary'}>{product.isPublished ? labels.published : labels.draft}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {product.type === 'Subscription' ? (
                <div className="space-y-3">
                  {tiers.length > 0 ? (
                    <ul className="space-y-2 text-sm">
                      {tiers.map((tier) => (
                        <li key={tier.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{tier.name}</span>
                            <span>{`${tier.price ?? 0} ${tier.currency ?? 'USD'} / ${tier.billingInterval ?? 'Monthly'}`}</span>
                            <Badge variant={tier.isActive === false ? 'secondary' : 'outline'}>
                              {tier.isActive === false
                                ? (labels.inactiveTier ?? 'Inactive')
                                : (labels.activeTier ?? 'Active')}
                            </Badge>
                          </div>
                          {tier.isActive !== false && tier.id ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={pending}
                              onClick={() => startTransition(async () => setResult(
                                await deactivateSellerSubscriptionTierAction(product.id!, tier.id!),
                              ))}
                            >
                              {labels.deactivateTier ?? 'Deactivate tier'}
                            </Button>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <form
                    action={(data) => startTransition(async () => {
                      const rawTrial = formText(data, 'trialPeriodDays').trim();
                      const rawFamily = formText(data, 'planFamily').trim();
                      setResult(await upsertSellerSubscriptionTierAction({
                        productId: product.id!,
                        name: formText(data, 'name', labels.defaultPrice),
                        price: Number(formText(data, 'price', '0')),
                        currency: formText(data, 'currency', 'USD'),
                        billingInterval: formText(data, 'billingInterval', 'Monthly') as (typeof billingIntervals)[number],
                        trialPeriodDays: rawTrial ? Number(rawTrial) : undefined,
                        planFamily: rawFamily || undefined,
                        isDefault: tiers.length === 0,
                      }));
                    })}
                    className="grid grid-cols-2 gap-2"
                  >
                    <Input name="name" placeholder={labels.tierName ?? 'Tier name'} required />
                    <Input name="price" type="number" min={0} step="0.01" placeholder={labels.tierPrice ?? 'Cycle price'} required />
                    <Input name="currency" defaultValue="USD" maxLength={3} />
                    <select name="billingInterval" className="h-9 rounded-md border bg-background px-3 text-sm">
                      {billingIntervals.map((interval) => (
                        <option key={interval} value={interval}>{interval}</option>
                      ))}
                    </select>
                    <Input name="trialPeriodDays" type="number" min={0} placeholder={labels.trialDays ?? 'Trial days'} />
                    <Input name="planFamily" placeholder={labels.planFamilyOptional ?? 'Plan family (optional)'} />
                    <Button className="col-span-2" type="submit" variant="outline" disabled={pending}>
                      {labels.saveSubscriptionTier ?? 'Save subscription tier'}
                    </Button>
                  </form>
                </div>
              ) : (
                <form action={(data) => startTransition(async () => setResult(await setSellerProductPricingAction({
                  productId: product.id!,
                  pricingId: product.pricing?.[0]?.id,
                  name: formText(data, 'name', 'Default'),
                  basePrice: Number(formText(data, 'basePrice', '0')),
                  currency: formText(data, 'currency', 'USD'),
                  isDefault: true,
                })))} className="grid grid-cols-3 gap-2">
                  <Input name="name" defaultValue={product.pricing?.[0]?.name ?? labels.defaultPrice} />
                  <Input name="basePrice" type="number" min={0} step="0.01" defaultValue={product.pricing?.[0]?.basePrice ?? 0} />
                  <Input name="currency" defaultValue={product.pricing?.[0]?.currency ?? 'USD'} maxLength={12} />
                  <Button className="col-span-3" type="submit" variant="outline" disabled={pending}>{labels.pricing}</Button>
                </form>
              )}
              <Button disabled={pending} onClick={() => startTransition(async () => setResult(await setSellerProductPublishedAction(
                product.id!, !product.isPublished,
              )))}>{product.isPublished ? labels.unpublish : labels.publish}</Button>
            </CardContent>
          </Card>
          );
        })}
      </div>
    </div>
  );
}
