import { EconomySubscriptionsWorkspace } from '@/components/economy/economy-subscriptions-workspace';
import { getEconomySubscriptionsData } from '@/lib/economy/subscriptions';

export default async function EconomySubscriptionsPage() {
  return <EconomySubscriptionsWorkspace data={await getEconomySubscriptionsData()} />;
}
