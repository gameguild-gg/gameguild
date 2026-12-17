import type { WorkspaceNavGroup } from '@/components/app/app-shell-sidebar';
import type { PublicNavEntry } from '@/components/app/public-website-nav';
import { BriefcaseBusiness, GraduationCap, Info, Newspaper, UsersRound } from 'lucide-react';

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
 * so a member can always step out to the public site: exactly the public
 * header pages that are not community sections, which the feed sidebar lists
 * on its own, in the header's order. They are served by the public shell, so
 * they only count as the current page on their exact path; the default suffix
 * match would light `Courses` up on `/workspace/learning/courses`.
 */
export const websiteNavigationGroup: WorkspaceNavGroup = {
  label: WEBSITE_NAV_GROUP_LABEL,
  items: [
    { title: 'Community', url: '/community', icon: UsersRound, activeOnExactPath: true },
    { title: 'Blogs', url: '/blogs', icon: Newspaper, activeOnExactPath: true },
    { title: 'Courses', url: '/courses', icon: GraduationCap, activeOnExactPath: true },
    { title: 'Jobs', url: '/jobs', icon: BriefcaseBusiness, activeOnExactPath: true },
    { title: 'About', url: '/about', icon: Info, activeOnExactPath: true },
  ],
};
