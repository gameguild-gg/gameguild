import type { ApiError } from '@game-guild/client';
import type {
  SocialEventsContractsChoiceCycleDto,
  SocialEventsContractsEventOccurrenceDto,
  SocialEventsContractsEventProposalDto,
  SocialEventsContractsEventSeriesDto,
} from '@game-guild/client';
import type {
  CommunityEventCast,
  CommunityEventProposal,
  CommunityEventSeries,
  CommunityEventWeek,
} from './types';

function text(value: string | null | undefined, fallback = ''): string {
  return value?.trim() || fallback;
}

function optionalText(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

function count(value: number | null | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function identifier(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

/** A series needs an identifier before anything can be done with it. */
export function hasIdentity(dto: { id?: string | null }): boolean {
  return Boolean(dto.id?.trim());
}

export function mapSeries(dto: SocialEventsContractsEventSeriesDto): CommunityEventSeries {
  return {
    id: text(dto.id),
    slug: text(dto.slug),
    title: text(dto.title),
    description: optionalText(dto.description),
    hostUserId: text(dto.hostUserId),
    status: dto.status ?? 'Draft',
    timeZoneId: text(dto.timeZoneId, 'UTC'),
    daysOfWeek: dto.daysOfWeek ?? [],
    intervalWeeks: count(dto.intervalWeeks, 1),
    durationMinutes: count(dto.durationMinutes, 60),
    firstStartsAtUtc: text(dto.firstStartsAtUtc),
    proposalWindowDays: count(dto.proposalWindowDays, 10),
    voteWindowDays: count(dto.voteWindowDays, 7),
    minProposals: count(dto.minProposals, 2),
    maxProposalsPerMember: count(dto.maxProposalsPerMember, 1),
  };
}

export function mapProposal(dto: SocialEventsContractsEventProposalDto): CommunityEventProposal {
  return {
    id: text(dto.id),
    title: text(dto.title),
    description: optionalText(dto.description),
    format: optionalText(dto.format),
    estimatedMinutes: count(dto.estimatedMinutes, 0) || null,
    status: dto.status ?? 'Active',
    voteCount: count(dto.voteCount, 0),
    isMine: dto.isMine === true,
  };
}

export function mapCast(dto: SocialEventsContractsChoiceCycleDto): CommunityEventCast {
  return {
    id: text(dto.id),
    seriesId: text(dto.seriesId),
    occurrenceId: text(dto.occurrenceId),
    status: dto.status ?? 'Open',
    proposalsOpenAt: text(dto.proposalsOpenAt),
    votingOpensAt: text(dto.votingOpensAt),
    votingClosesAt: text(dto.votingClosesAt),
    weekStartsAtUtc: text(dto.occurrenceStartsAtUtc),
    winningProposalId: identifier(dto.winningProposalId),
    resolutionNote: optionalText(dto.resolutionNote),
    voteCount: count(dto.voteCount, 0),
    viewerVoteProposalId: identifier(dto.viewerVoteProposalId),
    proposals: (dto.proposals ?? []).map(mapProposal),
  };
}

export function mapWeek(dto: SocialEventsContractsEventOccurrenceDto): CommunityEventWeek {
  return {
    id: text(dto.id),
    occurrenceNo: count(dto.occurrenceNo, 0),
    startsAtUtc: text(dto.startsAtUtc),
    endsAtUtc: text(dto.endsAtUtc),
    localStartDate: text(dto.localStartDate),
    dstAdjusted: dto.dstAdjusted === true,
    status: dto.status ?? 'Scheduled',
    title: optionalText(dto.title),
    description: optionalText(dto.description),
    adoptedProposalId: identifier(dto.adoptedProposalId),
    cancellationReason: optionalText(dto.cancellationReason),
    castId: identifier(dto.choiceCycleId),
    castStatus: dto.choiceCycleStatus ?? null,
  };
}

/** Roles the API accepts as a tenant administrator (the same set its ActorContext uses). */
const TENANT_ADMINISTRATOR_ROLES: ReadonlySet<string> = new Set(['owner', 'admin', 'tenantadmin', 'systemadmin']);

export function isTenantAdministrator(roles: readonly string[] | null | undefined): boolean {
  return roles?.some((role) => TENANT_ADMINISTRATOR_ROLES.has(role.trim().toLowerCase())) ?? false;
}

function readMessage(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'message' in value && typeof value.message === 'string') {
    return value.message;
  }
  return null;
}

/** The first field message of a validation error, whichever shape the API sent it in. */
function firstValidationMessage(error: ApiError): string | null {
  if (error.code !== 'VALIDATION_ERROR' || !('fieldErrors' in error)) return null;
  const fieldErrors: unknown = error.fieldErrors;
  if (Array.isArray(fieldErrors)) {
    for (const entry of fieldErrors) {
      const message = readMessage(entry);
      if (message) return message;
    }
    return null;
  }
  if (!fieldErrors || typeof fieldErrors !== 'object') return null;
  for (const messages of Object.values(fieldErrors)) {
    const message = Array.isArray(messages) ? readMessage(messages[0]) : null;
    if (message) return message;
  }
  return null;
}

/** The message an action shows for a failed call: the server's own reason when it gave one. */
export function readApiError(error: ApiError): string {
  return firstValidationMessage(error) || error.detail?.trim() || error.message;
}
