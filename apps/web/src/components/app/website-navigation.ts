import type { WorkspaceNavGroup } from '@/components/app/app-shell-sidebar';
import type { PublicNavEntry } from '@/components/app/public-website-nav';
import { BriefcaseBusiness, GraduationCap, Info, Layers, Newspaper, UsersRound } from 'lucide-react';

/**
 * Destinations of the public website header, in display order (#1239). The
 * mobile sheet lists them flat; the desktop bar folds the tail into menus.
 */
export const publicWebsiteNav = [
  { label: 'Community', href: '/community' },
  { label: 'Blogs', href: '/blogs' },
  { label: 'Courses', href: '/courses' },
  { label: 'Projects', href: '/projects' },
  { label: 'Testing Lab', href: '/testing-lab' },
  { label: 'Launch Pad', href: '/launch-pad' },
  { label: 'Jobs', href: '/jobs' },
  { label: 'About', href: '/about' },
] as const satisfies readonly PublicNavEntry[];

export const publicWebsiteDesktopNav = [
  { label: 'Community', href: '/community' },
  {
    label: 'Learn',
    items: [{ label: 'Courses', href: '/courses' }],
  },
  { label: 'Projects', href: '/projects' },
  { label: 'Testing Lab', href: '/testing-lab' },
  { label: 'Launch Pad', href: '/launch-pad' },
  {
    label: 'More',
    items: [
      { label: 'Jobs', href: '/jobs' },
      { label: 'Blogs', href: '/blogs' },
      { label: 'About', href: '/about' },
    ],
  },
] as const satisfies readonly PublicNavEntry[];

export const WEBSITE_NAV_GROUP_LABEL = 'Website';

/**
 * The public-website pages linked from the sidebar of every signed-in shell,
 * so a member can always step out to the public site. Community pages the feed
 * sidebar already lists (Projects, Testing Lab, Launch Pad) are omitted there
 * and reached through the feed.
 */
export const websiteNavigationGroup: WorkspaceNavGroup = {
  label: WEBSITE_NAV_GROUP_LABEL,
  items: [
    { title: 'Community', url: '/community', icon: UsersRound },
    { title: 'Courses', url: '/courses', icon: GraduationCap },
    { title: 'Programs', url: '/programs', icon: Layers },
    { title: 'Blogs', url: '/blogs', icon: Newspaper },
    { title: 'Jobs', url: '/jobs', icon: BriefcaseBusiness },
    { title: 'About', url: '/about', icon: Info },
  ],
};
