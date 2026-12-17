import { EconomySubscriptionPlansWorkspace } from '@/components/economy/economy-subscription-plans-workspace';
import { getSubscriptionPlansCheckoutData } from '@/lib/economy/subscription-plans';

export default async function EconomySubscriptionPlansPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <EconomySubscriptionPlansWorkspace
      data={await getSubscriptionPlansCheckoutData()}
      locale={locale}
    />
  );
}
