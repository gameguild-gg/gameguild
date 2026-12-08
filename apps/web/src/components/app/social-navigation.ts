import type { WorkspaceNavGroup } from '@/components/app/app-shell-sidebar';
import type { PublicNavEntry } from '@/components/app/public-website-nav';
import { websiteNavigationGroup } from '@/components/app/website-navigation';
import { Bookmark, CalendarDays, Compass, FlaskConical, FolderKanban, Home, Newspaper, Rocket } from 'lucide-react';

/**
 * Social sidebar navigation in the shared `WorkspaceNavGroup[]` shape so the
 * community shell renders through the same `AppShellSidebar` as the workspace.
 * `match` preserves the social active-state rules (query-param tabs, prefixes).
 * The trailing `Website` group is the one every signed-in shell lists, so the
 * public site stays one step away (#1239).
 */
export const socialNavigationData: WorkspaceNavGroup[] = [
  {
    label: '',
    items: [
      {
        title: 'Home',
        url: '/feed',
        icon: Home,
        activeOnTab: '',
      },
      {
        title: 'Explore',
        url: '/explore',
        icon: Compass,
        activeOnPath: '/explore',
      },
      {
        title: 'Blog',
        url: '/community/blog',
        icon: Newspaper,
        activeOnPath: '/community/blog',
      },
      {
        title: 'Events',
        url: '/community/events',
        icon: CalendarDays,
        activeOnPath: '/community/events',
      },
      {
        title: 'Projects',
        url: '/projects',
        icon: FolderKanban,
        activeOnPath: '/projects',
      },
      {
        title: 'Testing Lab',
        url: '/testing-lab',
        icon: FlaskConical,
        activeOnPath: '/testing-lab',
      },
      {
        title: 'Launch Pad',
        url: '/launch-pad',
        icon: Rocket,
        activeOnPath: '/launch-pad',
      },
      {
        title: 'Saved',
        url: '/feed?tab=saved',
        icon: Bookmark,
        activeOnTab: 'saved',
      },
    ],
  },
  websiteNavigationGroup,
];

/**
 * Desktop header navigation rendered in the social shell's `AppShellHeader`.
 * Only public header pages: `/programs` was dropped here because it is a
 * legacy redirect to `/courses`, the entry right above it.
 */
export const socialDesktopNav = [
  { label: 'Community', href: '/community' },
  {
    label: 'Learn',
    items: [{ label: 'Courses', href: '/courses' }],
  },
] as const satisfies readonly PublicNavEntry[];
