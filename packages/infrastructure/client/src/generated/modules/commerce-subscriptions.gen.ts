/**
 * @game-guild/client - CommerceSubscriptions Module
 *
 * ⚠️  AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 */

import type { ApiClient } from '../../runtime/client';
import type { Result } from '../../runtime/result/types';
import type { ApiError } from '../../runtime/errors/types';
import * as Types from '../types.gen';
import { safeParse } from '../../runtime/errors/validation';

/* eslint-disable @typescript-eslint/no-explicit-any */

export class CommerceSubscriptionsModule {
  constructor(private readonly client: ApiClient) {}

  /**
   * Get subscriptions with pagination, search, and filtering
   *
   * Retrieves a paginated list of subscriptions with optional filtering. Use query parameters: status (active, trialing, cancelled, etc.), tenantId, planId, and expiring=true for expiring subscriptions.
   */
  async getSubscriptionsForGetSubscriptions(query?: {
    page?: number;
    pageSize?: number;
    status?: Types.CommerceSubscriptionsSubscriptionStatus;
    tenantId?: string;
    planId?: string;
    expiring?: boolean;
    expiringDays?: number;
  }): Promise<Result<void, ApiError>> {
    const url = '/api/v1/subscriptions';

    const result = await this.client.request({
      method: 'GET',
      path: url,
      params: query,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Create a new subscription
   *
   * Creates a new subscription with the provided information. A back-office operation
   * until the authoritative subscription checkout exists (issue #1434): nothing here
   * checks that an order was fulfilled, so it is limited to callers who configure
   * monetization. A buyer gets a subscription through checkout only.
   */
  async postSubscriptions(body: Types.CommerceSubscriptionsSubscriptionsControllerCreateSubscriptionInput): Promise<Result<void, ApiError>> {
    const url = '/api/v1/subscriptions';

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionsControllerCreateSubscriptionInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Starts a buyer-facing composite subscription checkout for an active platform plan.
   *
   * Starts a buyer-facing composite subscription checkout for an active platform plan (issue #1298 J3).
   * Derives tenant and user identity from the authenticated actor context, enforces one active
   * subscription per plan family per tenant, validates and applies any supplied promo code on the
   * server, and initializes a Stripe SetupIntent for paid or trial plans so a card is saved on file
   * before activation or trial start.
   */
  async postSubscriptionsCheckout(
    body: Types.CommerceSubscriptionsSubscriptionsControllerStartSubscriptionCheckoutInput,
  ): Promise<Result<Types.CommerceSubscriptionsStartSubscriptionCheckoutResult, ApiError>> {
    const url = '/api/v1/subscriptions:checkout';

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionsControllerStartSubscriptionCheckoutInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.CommerceSubscriptionsStartSubscriptionCheckoutResultSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Get subscription metrics
   *
   * Retrieves subscription metrics and analytics.
   */
  async getSubscriptionsGetMetrics(): Promise<Result<void, ApiError>> {
    const url = '/api/v1/subscriptions:get-metrics';

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Get subscription by ID
   *
   * Retrieves detailed information for a specific subscription.
   */
  async getSubscriptionsForGetSubscriptionsBySubscriptionId(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Full update of a subscription
   *
   * Performs a full replacement of subscription data. All fields will be updated.
   */
  async putSubscriptions(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionsControllerPutSubscriptionInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionsControllerPutSubscriptionInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'PUT',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Delete a subscription
   *
   * Permanently deletes a subscription. Use cancel action for soft removal.
   */
  async deleteSubscriptions(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}`;

    const result = await this.client.request({
      method: 'DELETE',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Partially update a subscription
   *
   * Updates specific fields of a subscription. Only provided fields are updated.
   */
  async patchSubscriptions(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionsControllerPatchSubscriptionInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionsControllerPatchSubscriptionInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'PATCH',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Check if subscription exists by ID
   *
   * Checks if a subscription exists by ID without returning the body.
   */
  async headSubscriptions(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}`;

    const result = await this.client.request({
      method: 'HEAD',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Activate subscription
   *
   * Activates a subscription by ID. A back-office operation (issue #1434): activation is
   * what unlocks a plan's features, and nothing here checks that anything was paid. A
   * paid subscription activates itself through its payment; this is limited to callers
   * who configure monetization.
   */
  async postSubscriptionsActivate(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:activate`;

    const result = await this.client.request({
      method: 'POST',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Set subscription auto-renew
   *
   * Enables or disables auto-renewal for a subscription. A cancelled subscription is terminal, so its preference cannot be changed (422).
   */
  async postSubscriptionsAutoRenew(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerAutoRenewInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:auto-renew`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerAutoRenewInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Cancel subscription
   *
   * Cancels a subscription at once: its status turns to Cancelled and the plan's features stop. An effective date only stamps the end date on the record; nothing acts on it. A cancelled subscription is terminal (422 for an expired one).
   */
  async postSubscriptionsCancel(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerCancelInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:cancel`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerCancelInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Downgrade subscription plan
   *
   * Downgrades a subscription to a lower-tier plan. The change attempt runs the fraud signal evaluation (issue #409): the client IP, device fingerprint and claimed timezone headers plus the body's payer email, country and card BIN feed the change-time risk scoring.
   */
  async postSubscriptionsDowngrade(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerDowngradeInput,
  ): Promise<Result<Types.CommerceSubscriptionsSubscriptionDowngradeResult, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:downgrade`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerDowngradeInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.CommerceSubscriptionsSubscriptionDowngradeResultSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * End subscription trial
   *
   * Ends a trial period for a subscription.
   */
  async postSubscriptionsEndTrial(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerEndTrialInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:end-trial`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerEndTrialInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Set subscription external IDs
   *
   * Sets external system IDs for subscription integration.
   */
  async postSubscriptionsExternalIds(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerExternalIdsInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:external-ids`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerExternalIdsInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Pause subscription
   *
   * Pauses a subscription by suspending it: its features stop and automatic renewal turns off until it is resumed. A pause has no end date, so one is refused (400) rather than ignored. An overdue subscription is refused (422); it recovers only when its invoice is settled. The payment recovery's own reasons are refused (400): only it records them.
   */
  async postSubscriptionsPause(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerPauseSubscriptionInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:pause`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerPauseSubscriptionInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Reactivate subscription
   *
   * Reactivates a suspended subscription. A cancelled subscription is terminal and cannot be reactivated, and one suspended over a payment is reactivated only by a successful recovery payment (422 otherwise). The reactivation attempt runs the fraud signal evaluation (the resubscribe path, issue #409): the client IP, device fingerprint and claimed timezone headers feed the change-time risk scoring.
   */
  async postSubscriptionsReactivate(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:reactivate`;

    const result = await this.client.request({
      method: 'POST',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Renew subscription
   *
   * Manually renews a subscription for another billing cycle.
   */
  async postSubscriptionsRenew(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:renew`;

    const result = await this.client.request({
      method: 'POST',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Resume subscription
   *
   * Resumes a suspended subscription: its status returns to Active and the automatic renewal recorded before the suspension is restored. Only a suspended subscription resumes (422 otherwise), and never one suspended over a payment: that one is reactivated only by a successful recovery payment.
   */
  async postSubscriptionsResume(subscriptionId: string): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:resume`;

    const result = await this.client.request({
      method: 'POST',
      path: url,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Start subscription trial
   *
   * Starts a trial period for a subscription.
   */
  async postSubscriptionsStartTrial(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerStartTrialInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:start-trial`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerStartTrialInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Suspend subscription
   *
   * Suspends a subscription: its features stop and automatic renewal turns off until it is resumed. An overdue subscription is refused (422); it recovers only when its invoice is settled. The payment recovery's own reasons are refused (400): only it records them.
   */
  async postSubscriptionsSuspend(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerSuspendInput,
  ): Promise<Result<void, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:suspend`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerSuspendInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    return result as Result<void, ApiError>;
  }

  /**
   * Upgrade subscription plan
   *
   * Upgrades a subscription to a higher-tier plan. The change attempt runs the fraud signal evaluation (issue #409): the client IP, device fingerprint and claimed timezone headers plus the body's payer email, country and card BIN feed the change-time risk scoring.
   */
  async postSubscriptionsUpgrade(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsSubscriptionLifecycleControllerUpgradeInput,
  ): Promise<Result<Types.CommerceSubscriptionsSubscriptionUpgradeResult, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}:upgrade`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsSubscriptionLifecycleControllerUpgradeInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.CommerceSubscriptionsSubscriptionUpgradeResultSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Get subscription billing history
   *
   * Retrieves billing history for a specific subscription.
   */
  async getSubscriptionsBillingHistory(subscriptionId: string): Promise<Result<Types.CommerceSubscriptionsBillingHistoryDto[], ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}/billing-history`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    return result as Result<Types.CommerceSubscriptionsBillingHistoryDto[], ApiError>;
  }

  /**
   * Get the current price breakdown of a subscription (issue #417)
   *
   * Returns the itemized price breakdown of a subscription's current plan through the unified pricing engine: base plan, discounts, totals and a calculation explanation.
   */
  async getSubscriptionsBreakdown(
    subscriptionId: string,
    query?: { promoCode?: string },
  ): Promise<Result<Types.CommercePaymentsPricingCalculationResult, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}/breakdown`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      params: query,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.CommercePaymentsPricingCalculationResultSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Get subscription invoices
   *
   * Retrieves the invoice history for a specific subscription.
   */
  async getSubscriptionsInvoices(
    subscriptionId: string,
    query?: { page?: number; pageSize?: number },
  ): Promise<Result<Types.PagedResultSubscriptionInvoiceDto, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}/invoices`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      params: query,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.PagedResultSubscriptionInvoiceDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Preview a plan change for a subscription before finalizing (issue #417)
   *
   * Previews what switching this subscription to a new plan costs before anything is applied: the immediate prorated charge and the next renewal amount, using the subscription's real billing period.
   */
  async postSubscriptionsPricingPreview(
    subscriptionId: string,
    body: Types.CommerceSubscriptionsPreviewSubscriptionPlanChangeInput,
  ): Promise<Result<Types.CommercePaymentsPricingPreviewResult, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}/pricing:preview`;

    // Validate request body
    const validatedBody = safeParse(Types.CommerceSubscriptionsPreviewSubscriptionPlanChangeInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.CommercePaymentsPricingPreviewResultSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Get subscription usage and limits
   *
   * Retrieves usage information and limits for a specific subscription.
   */
  async getSubscriptionsUsage(subscriptionId: string): Promise<Result<Types.CommerceSubscriptionsSubscriptionUsageDto, ApiError>> {
    const url = `/api/v1/subscriptions/${subscriptionId}/usage`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.CommerceSubscriptionsSubscriptionUsageDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }
}

export function createCommerceSubscriptionsModule(client: ApiClient): CommerceSubscriptionsModule {
  return new CommerceSubscriptionsModule(client);
}
