'use client';

import { trackVerifiedConversion } from '@/lib/analytics/track-conversion';
import { submitLaunchPadApplication } from '@/lib/launch-pad/actions';
import type { TestingProjectVersionOption } from '@/lib/testing-lab/queries';
import { Button } from '@game-guild/ui/components/button';
import { Label } from '@game-guild/ui/components/label';
import { Textarea } from '@game-guild/ui/components/textarea';
import { useState } from 'react';
import { useTransition } from 'react';

export function LaunchPadApplicationForm({ eventId, versions, initialProjectId }: { eventId: string; versions: TestingProjectVersionOption[]; initialProjectId?: string }) {
  const [versionId, setVersionId] = useState(
    () => versions.find((version) => version.projectId === initialProjectId)?.id ?? '',
  );
  const [pending, startTransition] = useTransition();
  const selected = versions.find((version) => version.id === versionId);
  if (versions.length === 0) return <p className="text-sm text-muted-foreground">Create an accessible Project version before applying.</p>;

  // The result-returning action (instead of the void form wrapper) so the
  // authoritative application id lands here when the backend confirms (#1222).
  function handleAction(formData: FormData) {
    startTransition(async () => {
      const result = await submitLaunchPadApplication(formData);
      if (result.success && result.data?.id) {
        // Verified application_submitted conversion; consent-gated and
        // deduplicated inside the tracker, which never throws.
        trackVerifiedConversion({
          milestone: 'application_submitted',
          status: 'completed',
          authoritativeId: result.data.id,
        });
      }
    });
  }

  return (
    <form action={handleAction} className="space-y-4">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="projectId" value={selected?.projectId ?? ''} />
      <div className="space-y-2">
        <Label htmlFor="launch-project-version">Project version</Label>
        <select id="launch-project-version" name="projectVersionId" required value={versionId} onChange={(event) => setVersionId(event.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <option value="" disabled>Select a release</option>
          {versions.map((version) => <option key={version.id} value={version.id}>{version.projectTitle} · {version.versionNumber}</option>)}
        </select>
      </div>
      <div className="space-y-2"><Label htmlFor="launch-pitch">Pitch</Label><Textarea id="launch-pitch" name="pitch" rows={4} /></div>
      <Button type="submit" disabled={pending}>Submit Project application</Button>
    </form>
  );
}
