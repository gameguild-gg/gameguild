using GameGuild;
using GameGuild.API.Controllers;

[assembly: UseCaseEventContract(typeof(ProposeTreasuryWithdrawalEndpointCommand), "economy.treasury.withdrawals.propose", NoDomainEventReason = "Treasury proposals are observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(ApproveTreasuryWithdrawalEndpointCommand), "economy.treasury.withdrawals.approve", NoDomainEventReason = "Treasury approvals are observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(DispatchTreasuryWithdrawalEndpointCommand), "economy.treasury.withdrawals.dispatch", NoDomainEventReason = "Treasury dispatch is observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(ReconcileTreasuryWithdrawalEndpointCommand), "economy.treasury.withdrawals.reconcile", NoDomainEventReason = "Treasury reconciliation is observed through the durable generic operation event.")]

[assembly: UseCaseEventContract(typeof(CreateOrRefreshPayoutOnboardingEndpointCommand), "economy.payouts.onboarding.create-or-refresh", NoDomainEventReason = "Payout onboarding is observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(ReservePayoutExecutionEndpointCommand), "economy.payouts.execution.reserve", NoDomainEventReason = "Payout reservation is observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(DispatchPayoutExecutionEndpointCommand), "economy.payouts.execution.dispatch", NoDomainEventReason = "Payout dispatch is observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(ReconcilePayoutExecutionEndpointCommand), "economy.payouts.execution.reconcile", NoDomainEventReason = "Payout reconciliation is observed through the durable generic operation event.")]
[assembly: UseCaseEventContract(typeof(ApplyStripePayoutProviderEventEndpointCommand), "economy.payouts.stripe-connect.ingest", NoDomainEventReason = "Payout provider-event ingestion is observed through the durable generic operation event.")]
