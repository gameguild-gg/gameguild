/**
 * Plain view models of the community events API, already normalized for the UI: every field
 * is present, so components never handle the optional-and-nullable generated DTOs.
 */

export type CommunityEventSeriesStatus = 'Draft' | 'Published' | 'Paused' | 'Concluded';

export type CommunityEventCastStatus = 'Open' | 'Voting' | 'Adopted' | 'Void' | 'Cancelled';

export type CommunityEventWeekStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export type CommunityEventProposalStatus = 'Active' | 'Won' | 'Lost';

export interface CommunityEventSeries {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  hostUserId: string;
  status: CommunityEventSeriesStatus;
  timeZoneId: string;
  /** English weekday names, Monday first. */
  daysOfWeek: string[];
  intervalWeeks: number;
  durationMinutes: number;
  firstStartsAtUtc: string;
  proposalWindowDays: number;
  voteWindowDays: number;
  minProposals: number;
  maxProposalsPerMember: number;
}

export interface CommunityEventProposal {
  id: string;
  title: string;
  description: string | null;
  format: string | null;
  estimatedMinutes: number | null;
  status: CommunityEventProposalStatus;
  voteCount: number;
  isMine: boolean;
}

/** The cast of one week: what is being chosen, by whom, and where the tally stands. */
export interface CommunityEventCast {
  id: string;
  seriesId: string;
  occurrenceId: string;
  status: CommunityEventCastStatus;
  proposalsOpenAt: string;
  votingOpensAt: string;
  votingClosesAt: string;
  weekStartsAtUtc: string;
  winningProposalId: string | null;
  resolutionNote: string | null;
  voteCount: number;
  viewerVoteProposalId: string | null;
  proposals: CommunityEventProposal[];
}

export interface CommunityEventWeek {
  id: string;
  occurrenceNo: number;
  startsAtUtc: string;
  endsAtUtc: string;
  localStartDate: string;
  dstAdjusted: boolean;
  status: CommunityEventWeekStatus;
  title: string | null;
  description: string | null;
  adoptedProposalId: string | null;
  cancellationReason: string | null;
  castId: string | null;
  castStatus: CommunityEventCastStatus | null;
}

export interface CommunityEventsViewer {
  userId: string;
  isHost: boolean;
  isTenantAdmin: boolean;
}

/** Route of the community events page; every action of the feature revalidates it. */
export const COMMUNITY_EVENTS_PATH = '/community/events';

/** Failure sentinels the components translate themselves; any other failure carries the server's reason. */
export const COMMUNITY_EVENTS_SIGNED_OUT = 'community-events:signed-out';
export const COMMUNITY_EVENTS_MISSING_FIELDS = 'community-events:missing-fields';
export const COMMUNITY_EVENTS_INVALID_SCHEDULE = 'community-events:invalid-schedule';
