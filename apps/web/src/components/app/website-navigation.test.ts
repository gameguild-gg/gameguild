import { describe, expect, it } from 'vitest';
import { socialNavigationData } from '@/components/app/social-navigation';
import {
  WEBSITE_NAV_GROUP_LABEL,
  publicWebsiteDesktopNav,
  publicWebsiteNav,
  websiteNavigationGroup,
} from '@/components/app/website-navigation';
import { filterWorkspaceNavigation, workspaceNavigationData } from '@/components/console/workspace-sidebar';

type Destination = { readonly label: string; readonly href: string };
type Entry = Destination | { readonly label: string; readonly items: readonly Destination[] };

/** The pages a header lists, with its dropdown groups unfolded. */
function listedPages(entries: readonly Entry[]) {
  return entries.flatMap((entry) => ('items' in entry ? entry.items : [entry]));
}

/** Community pages the feed sidebar already lists as first-level sections. */
const communitySections = new Set(socialNavigationData[0]?.items.map((item) => item.url));

describe('public website header', () => {
  it('offers the same pages on desktop and on mobile', () => {
    const desktop = listedPages(publicWebsiteDesktopNav).map((page) => `${page.label} ${page.href}`).sort();

    expect(desktop).toEqual(publicWebsiteNav.map((page) => `${page.label} ${page.href}`).sort());
  });
});

describe('navigation between the public website and the signed-in shells (#1239)', () => {
  it('links every public website page from the community shell', () => {
    const reachable = new Set(socialNavigationData.flatMap((group) => group.items).map((item) => item.url));

    for (const { label, href } of publicWebsiteNav) {
      expect(reachable, `${label} (${href})`).toContain(href);
    }
  });

  it('lists the public website pages that are not community sections', () => {
    const websitePages = websiteNavigationGroup.items.map((item) => item.url);

    expect(websiteNavigationGroup.label).toBe(WEBSITE_NAV_GROUP_LABEL);
    expect(websitePages).toEqual(['/community', '/courses', '/programs', '/blogs', '/jobs', '/about']);
    for (const { label, href } of publicWebsiteNav) {
      if (communitySections.has(href)) continue;
      expect(websitePages, `${label} (${href})`).toContain(href);
    }
    expect(websitePages.some((href) => communitySections.has(href))).toBe(false);
  });

  it('gives the workspace shell the same Website group whatever the member may manage', () => {
    for (const capabilities of [[], ['Platform.ManageRoles'], ['Community.ManageMembers', 'Economy.ManagePayouts']]) {
      const navigation = filterWorkspaceNavigation(workspaceNavigationData, capabilities);

      expect(navigation.at(-1)).toEqual(websiteNavigationGroup);
    }
  });
});
