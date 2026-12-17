'use client';

import { Alert, AlertDescription, AlertTitle } from '@game-guild/ui/components/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@game-guild/ui/components/dialog';
import { RadioGroup, RadioGroupItem } from '@game-guild/ui/components/radio-group';
import { Separator } from '@game-guild/ui/components/separator';
import { Button } from '@game-guild/ui/components/button';
import { completeCourseCheckout, type Product } from '@/lib/courses/actions/enrollment.actions';
import { getLearnerCourseContentHref } from '@/lib/learner/paths';
import { cn } from '@/lib/utils';
import { ArrowRight, CheckCircle2, CreditCard, Loader2, LockKeyhole, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

interface CourseCheckoutButtonProps {
  readonly courseSlug: string;
  readonly products: Product[];
  readonly className?: string;
  readonly buttonClassName?: string;
}

function localizedPrice(product: Product, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: product.currency || 'USD',
      maximumFractionDigits: product.price % 1 === 0 ? 0 : 2,
    }).format(product.price);
  } catch {
    return `${product.currency || 'USD'} ${product.price}`;
  }
}

/**
 * The course page's route into a course product (#1298 J3). A free product is
 * enrolled on the spot. A priced one is paid for in the marketplace checkout —
 * this page takes no payment — and the classroom opens from "I already purchased
 * this" once the purchase is confirmed. The server decides in both cases.
 */
export function CourseCheckoutButton({ courseSlug, products, className, buttonClassName }: CourseCheckoutButtonProps) {
  const router = useRouter();
  const t = useTranslations('courseEnrollment');
  const locale = useLocale();
  const formatPrice = (product: Product) => (product.price <= 0 ? t('free') : localizedPrice(product, locale));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [purchaseRequired, setPurchaseRequired] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const selectedProduct = useMemo(() => products.find((product) => product.id === selectedProductId) ?? products[0], [products, selectedProductId]);
  const isPaid = (selectedProduct?.price ?? 0) > 0;

  const handleCheckout = async () => {
    if (!selectedProduct || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    setPurchaseRequired(false);

    try {
      const result = await completeCourseCheckout(courseSlug, selectedProduct.id);

      if (!result.success) {
        setError(result.message);
        setPurchaseRequired(result.status === 'paymentRequired');
        return;
      }

      setSuccess(result.message);
      router.push(result.learningUrl ?? getLearnerCourseContentHref(courseSlug));
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : t('error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!selectedProduct) {
    return (
      <Button size="lg" disabled className={cn('bg-white/20 text-white', buttonClassName)}>
        {t('unavailable')}
      </Button>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <div className={cn('flex flex-col gap-3', className)}>
        <DialogTrigger render={<Button size="lg" className={cn('bg-white text-slate-950 hover:bg-slate-200', buttonClassName)} />}>
          {isPaid ? t('buy', { price: formatPrice(selectedProduct) }) : t('enrollFree')}
          <ArrowRight data-icon="inline-end" />
        </DialogTrigger>

        {success ? (
          <p className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="size-3.5" />
            {success}
          </p>
        ) : null}
      </div>

      <DialogContent className="dark max-h-[90dvh] max-w-2xl gap-0 overflow-y-auto bg-guild-panel p-0 text-white [overflow-wrap:anywhere]">
        <DialogHeader className="border-b px-6 py-5">
          <DialogTitle>{isPaid ? t('paidTitle') : t('freeTitle')}</DialogTitle>
          <DialogDescription>{isPaid ? t('paidIntro') : t('freeIntro')}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 px-6 py-5">
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-md border bg-background p-2">
                  <CreditCard className="size-4" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-medium">{selectedProduct.name}</p>
                  {selectedProduct.description ? <p className="max-w-md text-sm text-muted-foreground">{selectedProduct.description}</p> : null}
                </div>
              </div>
              <p className="shrink-0 text-lg font-semibold">{formatPrice(selectedProduct)}</p>
            </div>
          </div>

          {products.length > 1 ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">{t('options')}</p>
              <RadioGroup value={selectedProduct.id} onValueChange={setSelectedProductId} className="grid gap-3">
                {products.map((product) => (
                  <label
                    key={product.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition',
                      product.id === selectedProduct.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/40',
                    )}
                  >
                    <RadioGroupItem value={product.id} className="mt-1" />
                    <span className="grid flex-1 gap-1">
                      <span className="flex flex-wrap items-center justify-between gap-4">
                        <span className="font-medium">{product.name}</span>
                        <span className="font-semibold">{formatPrice(product)}</span>
                      </span>
                      {product.description ? <span className="text-sm text-muted-foreground">{product.description}</span> : null}
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>
          ) : null}

          <Separator />

          {isPaid ? (
            <>
              <div className="grid gap-3 text-sm">
                <div className="flex items-center justify-between gap-4 font-semibold">
                  <span>{t('price')}</span>
                  <span>{formatPrice(selectedProduct)}</span>
                </div>
              </div>
              <Alert>
                <ShoppingCart className="size-4" />
                <AlertTitle>{t('paidInfo')}</AlertTitle>
                <AlertDescription>{t('paidHint')}</AlertDescription>
              </Alert>
            </>
          ) : (
            <>
              <div className="grid gap-3 text-sm">
                <div className="flex items-center justify-between gap-4 font-semibold">
                  <span>{t('due')}</span>
                  <span>{formatPrice(selectedProduct)}</span>
                </div>
              </div>
              <Alert>
                <ShieldCheck className="size-4" />
                <AlertTitle>{t('freeInfo')}</AlertTitle>
                <AlertDescription>{t('freeHint')}</AlertDescription>
              </Alert>
            </>
          )}

          {error ? (
            <Alert variant="destructive">
              <LockKeyhole className="size-4" />
              <AlertTitle>{purchaseRequired ? t('noPurchase') : t('error')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </div>

        <DialogFooter className="flex-wrap border-t bg-muted/20 px-4 py-4 sm:px-6 [&_button]:h-auto [&_button]:min-h-11 [&_button]:whitespace-normal [&_button:last-child]:bg-guild-accent [&_button:last-child]:text-zinc-950 [&_button:last-child:hover]:bg-guild-hover">
          <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting}>
            {t('back')}
          </Button>
          {isPaid ? (
            <>
              <Button variant="outline" onClick={() => void handleCheckout()} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {t('checking')}
                  </>
                ) : (
                  t('purchased')
                )}
              </Button>
              <Button onClick={() => router.push(`/marketplace/${selectedProduct.id}`)} disabled={isSubmitting}>
                {t('checkout')}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </>
          ) : (
            <Button onClick={() => void handleCheckout()} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t('enrolling')}
                </>
              ) : (
                <>
                  {t('confirm')}
                  <ArrowRight data-icon="inline-end" />
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
