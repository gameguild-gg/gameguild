import { EconomySubscriptionDetailWorkspace } from '@/components/economy/economy-subscription-detail-workspace';
import { getEconomySubscriptionDetailData } from '@/lib/economy/subscriptions';
import { notFound } from 'next/navigation';

export default async function EconomySubscriptionDetailPage({ params }: { params: Promise<{ subscriptionId: string }> }) {
  const { subscriptionId } = await params;
  const data = await getEconomySubscriptionDetailData(subscriptionId);
  // The by-id read answers only for the caller's tenant: what is not theirs is not found.
  if (!data.subscription) notFound();
  return <EconomySubscriptionDetailWorkspace data={data} />;
}
