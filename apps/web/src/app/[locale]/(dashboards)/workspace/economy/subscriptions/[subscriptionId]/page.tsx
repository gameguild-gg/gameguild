import { EconomySubscriptionDetailWorkspace } from '@/components/economy/economy-subscription-detail-workspace';
import { getEconomySubscriptionDetailData } from '@/lib/economy/subscriptions';
import { EconomyIssue, EconomyWorkspace } from '@/components/economy/economy-ui';
import { notFound } from 'next/navigation';

export default async function EconomySubscriptionDetailPage({ params }: { params: Promise<{ subscriptionId: string }> }) {
  const { subscriptionId } = await params;
  const data = await getEconomySubscriptionDetailData(subscriptionId);
  // The by-id read answers only for the caller's tenant: what is not theirs is
  // not found. A missing subscription has no issue; an issue means the read
  // itself failed (network, non-404 API failure, sign-in), which renders an
  // unavailable state instead of pretending the subscription does not exist.
  if (!data.subscription && !data.issue) notFound();
  if (!data.subscription) {
    return (
      <EconomyWorkspace>
        <EconomyIssue issue={data.issue} />
      </EconomyWorkspace>
    );
  }
  return <EconomySubscriptionDetailWorkspace data={data} />;
}
