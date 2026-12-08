'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Badge } from '@game-guild/ui/components/badge';
import { Button } from '@game-guild/ui/components/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@game-guild/ui/components/card';
import { Input } from '@game-guild/ui/components/input';
import { Label } from '@game-guild/ui/components/label';
import { Textarea } from '@game-guild/ui/components/textarea';
import {
  castProposalVote,
  resolveChoiceCast,
  submitEventProposal,
  voidChoiceCast,
} from '@/lib/community-events/actions';
import type {
  CommunityEventCast,
  CommunityEventCastStatus,
  CommunityEventSeries,
} from '@/lib/community-events/types';
import { formatSocialDateTime } from '@/lib/feed/format';
import { Check, Trophy, Vote } from 'lucide-react';
import { resolveCommunityEventsError } from './error-text';

interface ChoiceCastCardProps {
  series: CommunityEventSeries;
  cast: CommunityEventCast;
  canManage: boolean;
}

function statusVariant(
  status: CommunityEventCastStatus,
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'Adopted':
      return 'default';
    case 'Voting':
      return 'secondary';
    case 'Void':
    case 'Cancelled':
      return 'destructive';
    default:
      return 'outline';
  }
}

export function ChoiceCastCard({ series, cast, canManage }: ChoiceCastCardProps) {
  const t = useTranslations('communityEvents');
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [showVoidForm, setShowVoidForm] = useState(false);
  const [voidReason, setVoidReason] = useState('');

  const isRunning = series.status === 'Published';
  const myActiveCount = cast.proposals.filter(
    (proposal) => proposal.isMine && proposal.status === 'Active',
  ).length;
  const canPropose = isRunning && cast.status === 'Open' && myActiveCount < series.maxProposalsPerMember;
  const canVote = isRunning && cast.status === 'Voting';
  const canHostClose = canManage && isRunning && (cast.status === 'Open' || cast.status === 'Voting');

  const handleProposalSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedMinutes = estimatedMinutes.trim() ? Number.parseInt(estimatedMinutes.trim(), 10) : null;
    startTransition(async () => {
      const result = await submitEventProposal({
        cycleId: cast.id,
        title,
        description,
        format,
        estimatedMinutes: Number.isFinite(parsedMinutes) ? parsedMinutes : null,
      });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      setTitle('');
      setDescription('');
      setFormat('');
      setEstimatedMinutes('');
      toast.success(t('cast.proposalSubmitted'));
    });
  };

  const handleVote = (proposalId: string) => {
    startTransition(async () => {
      const result = await castProposalVote({ cycleId: cast.id, proposalId });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      toast.success(t('cast.voteRecorded'));
    });
  };

  const handleResolve = () => {
    startTransition(async () => {
      const result = await resolveChoiceCast({ cycleId: cast.id });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      toast.success(t('cast.resolved'));
    });
  };

  const handleVoidSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await voidChoiceCast({ cycleId: cast.id, reason: voidReason });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      setVoidReason('');
      setShowVoidForm(false);
      toast.success(t('cast.voided'));
    });
  };

  return (
    <Card>
      <CardHeader className="border-b">
        <div>
          <CardTitle>{t('cast.title')}</CardTitle>
          <CardDescription>
            {t('cast.forWeek', { date: formatSocialDateTime(cast.weekStartsAtUtc) })}
          </CardDescription>
        </div>
        <CardAction>
          <Badge variant={statusVariant(cast.status)}>{t(`castStatus.${cast.status}`)}</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-6">
        <dl className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-3">
          <div className="rounded-lg border p-3">
            <dt className="font-medium text-foreground">{t('cast.proposalsOpenLabel')}</dt>
            <dd className="mt-1">{formatSocialDateTime(cast.proposalsOpenAt)}</dd>
          </div>
          <div className="rounded-lg border p-3">
            <dt className="font-medium text-foreground">{t('cast.votingOpensLabel')}</dt>
            <dd className="mt-1">{formatSocialDateTime(cast.votingOpensAt)}</dd>
          </div>
          <div className="rounded-lg border p-3">
            <dt className="font-medium text-foreground">{t('cast.votingClosesLabel')}</dt>
            <dd className="mt-1">{formatSocialDateTime(cast.votingClosesAt)}</dd>
          </div>
        </dl>

        {cast.resolutionNote && (
          <p className="rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            {cast.resolutionNote}
          </p>
        )}

        <section aria-label={t('cast.proposalsHeading')} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{t('cast.proposalsHeading')}</h3>
            <span className="text-xs text-muted-foreground">
              {t('cast.totalVotes', { count: cast.voteCount })}
            </span>
          </div>

          {cast.proposals.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              {t('cast.noProposals')}
            </p>
          ) : (
            <ul className="space-y-2">
              {cast.proposals.map((proposal) => {
                const isWinner =
                  cast.winningProposalId === proposal.id || proposal.status === 'Won';
                const isMyVote = cast.viewerVoteProposalId === proposal.id;
                return (
                  <li
                    key={proposal.id}
                    className="flex flex-wrap items-start justify-between gap-4 rounded-lg border p-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{proposal.title}</span>
                        {isWinner && (
                          <Badge variant="default">
                            <Trophy className="size-3" />
                            {t('cast.winnerBadge')}
                          </Badge>
                        )}
                        {proposal.isMine && (
                          <Badge variant="outline">{t('cast.yourProposalBadge')}</Badge>
                        )}
                        {proposal.format && (
                          <Badge variant="secondary">{proposal.format}</Badge>
                        )}
                        {proposal.estimatedMinutes && (
                          <span className="text-xs text-muted-foreground">
                            {t('cast.minutes', { count: proposal.estimatedMinutes })}
                          </span>
                        )}
                      </div>
                      {proposal.description && (
                        <p className="text-sm text-muted-foreground">{proposal.description}</p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-medium tabular-nums">
                        {t('cast.votes', { count: proposal.voteCount })}
                      </span>
                      {canVote && proposal.status === 'Active' && (
                        <Button
                          size="sm"
                          variant={isMyVote ? 'secondary' : 'default'}
                          disabled={isPending || isMyVote}
                          onClick={() => handleVote(proposal.id)}
                        >
                          {isMyVote ? (
                            <>
                              <Check className="size-4" />
                              {t('cast.voted')}
                            </>
                          ) : (
                            <>
                              <Vote className="size-4" />
                              {cast.viewerVoteProposalId ? t('cast.changeVote') : t('cast.vote')}
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {isRunning && cast.status === 'Open' && myActiveCount >= series.maxProposalsPerMember && (
          <p className="text-xs text-muted-foreground">
            {t('cast.proposalLimitReached', { count: series.maxProposalsPerMember })}
          </p>
        )}

        {canPropose && (
          <form onSubmit={handleProposalSubmit} className="space-y-4 rounded-lg border p-4">
            <h3 className="text-sm font-semibold">{t('cast.submitHeading')}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={`proposal-title-${cast.id}`}>{t('cast.proposalTitleLabel')}</Label>
                <Input
                  id={`proposal-title-${cast.id}`}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={t('cast.proposalTitlePlaceholder')}
                  maxLength={160}
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={`proposal-description-${cast.id}`}>
                  {t('cast.proposalDescriptionLabel')}
                </Label>
                <Textarea
                  id={`proposal-description-${cast.id}`}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t('cast.proposalDescriptionPlaceholder')}
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`proposal-format-${cast.id}`}>{t('cast.proposalFormatLabel')}</Label>
                <Input
                  id={`proposal-format-${cast.id}`}
                  value={format}
                  onChange={(event) => setFormat(event.target.value)}
                  placeholder={t('cast.proposalFormatPlaceholder')}
                  maxLength={80}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`proposal-minutes-${cast.id}`}>
                  {t('cast.proposalMinutesLabel')}
                </Label>
                <Input
                  id={`proposal-minutes-${cast.id}`}
                  type="number"
                  min={5}
                  max={480}
                  value={estimatedMinutes}
                  onChange={(event) => setEstimatedMinutes(event.target.value)}
                  placeholder="60"
                />
              </div>
            </div>
            <Button type="submit" disabled={isPending}>
              {t('cast.submitButton')}
            </Button>
          </form>
        )}

        {canHostClose && (
          <div className="space-y-3 border-t pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" disabled={isPending} onClick={handleResolve}>
                {t('cast.resolveNow')}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={isPending}
                onClick={() => setShowVoidForm((open) => !open)}
              >
                {t('cast.voidAction')}
              </Button>
            </div>
            {showVoidForm && (
              <form onSubmit={handleVoidSubmit} className="flex flex-wrap items-end gap-2">
                <div className="min-w-60 flex-1 space-y-1">
                  <Label htmlFor={`void-reason-${cast.id}`}>{t('cast.voidReasonLabel')}</Label>
                  <Input
                    id={`void-reason-${cast.id}`}
                    value={voidReason}
                    onChange={(event) => setVoidReason(event.target.value)}
                    placeholder={t('cast.voidReasonPlaceholder')}
                    required
                  />
                </div>
                <Button type="submit" size="sm" variant="destructive" disabled={isPending}>
                  {t('cast.confirmVoid')}
                </Button>
              </form>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
