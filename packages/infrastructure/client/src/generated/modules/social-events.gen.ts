/**
 * @game-guild/client - SocialEvents Module
 *
 * ⚠️  AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 */

import type { ApiClient } from '../../runtime/client';
import type { Result } from '../../runtime/result/types';
import type { ApiError } from '../../runtime/errors/types';
import * as Types from '../types.gen';
import { safeParse } from '../../runtime/errors/validation';

/* eslint-disable @typescript-eslint/no-explicit-any */

export class SocialEventsModule {
  constructor(private readonly client: ApiClient) {}

  /**
   * Gets one cast with its live tally.
   */
  async getApiSocialEventsCycles(cycleId: string): Promise<Result<Types.SocialEventsContractsChoiceCycleDto, ApiError>> {
    const url = `/api/social/events/cycles/${cycleId}`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsChoiceCycleDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Proposes an option for the week while proposals are open. A member keeps at most one
   * active proposal per week by default.
   */
  async postApiSocialEventsCyclesProposals(
    cycleId: string,
    body: Types.SocialEventsControllersSubmitEventProposalInput,
  ): Promise<Result<Types.SocialEventsContractsEventProposalDto, ApiError>> {
    const url = `/api/social/events/cycles/${cycleId}/proposals`;

    // Validate request body
    const validatedBody = safeParse(Types.SocialEventsControllersSubmitEventProposalInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsEventProposalDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Closes the voting now and adopts the most voted option onto the week. Needs the host of
   * the series or a tenant administrator; a cast that is already decided answers its
   * decision again.
   */
  async postApiSocialEventsCyclesResolve(cycleId: string): Promise<Result<Types.SocialEventsContractsChoiceCycleDto, ApiError>> {
    const url = `/api/social/events/cycles/${cycleId}/resolve`;

    const result = await this.client.request({
      method: 'POST',
      path: url,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsChoiceCycleDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Ends the cast without a winner; the week keeps the series title. Needs the host of the
   * series or a tenant administrator.
   */
  async postApiSocialEventsCyclesVoid(
    cycleId: string,
    body: Types.SocialEventsControllersVoidChoiceCycleInput,
  ): Promise<Result<Types.SocialEventsContractsChoiceCycleDto, ApiError>> {
    const url = `/api/social/events/cycles/${cycleId}/void`;

    // Validate request body
    const validatedBody = safeParse(Types.SocialEventsControllersVoidChoiceCycleInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsChoiceCycleDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Casts the vote of the member, or changes it while the voting is open.
   */
  async putApiSocialEventsCyclesVotes(
    cycleId: string,
    body: Types.SocialEventsControllersCastProposalVoteInput,
  ): Promise<Result<Types.SocialEventsContractsProposalVoteDto, ApiError>> {
    const url = `/api/social/events/cycles/${cycleId}/votes`;

    // Validate request body
    const validatedBody = safeParse(Types.SocialEventsControllersCastProposalVoteInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'PUT',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsProposalVoteDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Cancels one week and ends its cast. Needs the host of the series or a tenant administrator.
   */
  async postApiSocialEventsOccurrencesCancel(
    occurrenceId: string,
    body: Types.SocialEventsControllersCancelEventOccurrenceInput,
  ): Promise<Result<Types.SocialEventsContractsEventOccurrenceDto, ApiError>> {
    const url = `/api/social/events/occurrences/${occurrenceId}/cancel`;

    // Validate request body
    const validatedBody = safeParse(Types.SocialEventsControllersCancelEventOccurrenceInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsEventOccurrenceDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Lists the series of the tenant; drafts are listed only by a tenant administrator.
   */
  async getApiSocialEventsSeriesForGetApiSocialEventsSeries(query?: {
    includeDrafts?: boolean;
  }): Promise<Result<Types.SocialEventsContractsEventSeriesDto[], ApiError>> {
    const url = '/api/social/events/series';

    const result = await this.client.request({
      method: 'GET',
      path: url,
      params: query,
      requiresAuth: true,
    });

    return result as Result<Types.SocialEventsContractsEventSeriesDto[], ApiError>;
  }

  /**
   * Creates a draft series. Creating one needs a tenant administrator, decided on the
   * validated actor (as the tenant administration endpoints do) rather than on a policy row.
   */
  async postApiSocialEventsSeries(
    body: Types.SocialEventsControllersCreateEventSeriesInput,
  ): Promise<Result<Types.SocialEventsContractsEventSeriesDto, ApiError>> {
    const url = '/api/social/events/series';

    // Validate request body
    const validatedBody = safeParse(Types.SocialEventsControllersCreateEventSeriesInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsEventSeriesDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Gets one series of the tenant.
   */
  async getApiSocialEventsSeriesForGetApiSocialEventsSeriesBySeriesId(seriesId: string): Promise<Result<Types.SocialEventsContractsEventSeriesDto, ApiError>> {
    const url = `/api/social/events/series/${seriesId}`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsEventSeriesDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Gets the cast to act on: the first one still open among the next weeks, or the nearest
   * week when every one of them is already decided.
   */
  async getApiSocialEventsSeriesCycleCurrent(seriesId: string): Promise<Result<Types.SocialEventsContractsChoiceCycleDto, ApiError>> {
    const url = `/api/social/events/series/${seriesId}/cycle/current`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsChoiceCycleDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }

  /**
   * Lists the weeks of a series inside a window; without a window, from eight weeks back to
   * sixteen weeks ahead. Each week carries the identifier and status of its cast.
   */
  async getApiSocialEventsSeriesOccurrences(
    seriesId: string,
    query?: { fromUtc?: string; toUtc?: string },
  ): Promise<Result<Types.SocialEventsContractsEventOccurrenceDto[], ApiError>> {
    const url = `/api/social/events/series/${seriesId}/occurrences`;

    const result = await this.client.request({
      method: 'GET',
      path: url,
      params: query,
      requiresAuth: true,
    });

    return result as Result<Types.SocialEventsContractsEventOccurrenceDto[], ApiError>;
  }

  /**
   * Publishes a draft (also resumes a paused series), pauses or concludes a series. Needs the
   * host of the series or a tenant administrator.
   */
  async postApiSocialEventsSeriesStatus(
    seriesId: string,
    body: Types.SocialEventsControllersSetEventSeriesStatusInput,
  ): Promise<Result<Types.SocialEventsContractsEventSeriesDto, ApiError>> {
    const url = `/api/social/events/series/${seriesId}/status`;

    // Validate request body
    const validatedBody = safeParse(Types.SocialEventsControllersSetEventSeriesStatusInputSchema, body, 'request');

    const result = await this.client.request({
      method: 'POST',
      path: url,
      body: validatedBody,
      requiresAuth: true,
    });

    // Validate response
    if (result.ok) {
      const validatedData = safeParse(Types.SocialEventsContractsEventSeriesDtoSchema, result.data, 'response');
      return { ok: true, data: validatedData };
    }

    return result;
  }
}

export function createSocialEventsModule(client: ApiClient): SocialEventsModule {
  return new SocialEventsModule(client);
}
