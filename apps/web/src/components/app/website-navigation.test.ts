import { describe, expect, it } from 'vitest';
import { socialDesktopNav, socialNavigationData } from '@/components/app/social-navigation';
import {
  WEBSITE_NAV_GROUP_LABEL,
  publicWebsiteDesktopNav,
  publicWebsiteNav,
  websiteNavigationGroup,
} from '@/components/app/website-navigation';
import {
  filterWorkspaceNavigation,
  flattenWorkspaceNavigationItems,
  workspaceNavigationData,
} from '@/components/console/workspace-sidebar';

type Destination = { readonly label: string; readonly href: string };
type Entry = Destination | { readonly label: string; readonly items: readonly Destination[] };

/** The pages a header lists, with its dropdown groups unfolded. */
function listedPages(entries: readonly Entry[]) {
  return entries.flatMap((entry) => ('items' in entry ? entry.items : [entry]));
}

/** Routes that only redirect elsewhere, so they are never offered as a destination. */
const LEGACY_REDIRECTS = new Set(['/dashboard', '/programs']);

/** Community pages the feed sidebar already lists as first-level sections. */
const communitySections = new Set(socialNavigationData[0]?.items.map((item) => item.url));

const websitePages = websiteNavigationGroup.items.map((item) => item.url);

describe('public website header', () => {
  it('offers the same pages on desktop and on mobile', () => {
    const desktop = listedPages(publicWebsiteDesktopNav).map((page) => `${page.label} ${page.href}`).sort();

    expect(desktop).toEqual(publicWebsiteNav.map((page) => `${page.label} ${page.href}`).sort());
  });

  it('shares its Learn destinations with the community header', () => {
    const learn = (entries: readonly Entry[]) =>
      listedPages(entries.filter((entry) => 'items' in entry && entry.label === 'Learn')).map((page) => page.href);

    expect(learn(socialDesktopNav)).toEqual(learn(publicWebsiteDesktopNav));
    for (const { href } of listedPages(socialDesktopNav)) {
      expect(publicWebsiteNav.map((page) => page.href)).toContain(href);
    }
  });
});

describe('navigation between the public website and the signed-in shells (#1239)', () => {
  it('links every public website page from the community shell', () => {
    const reachable = new Set(socialNavigationData.flatMap((group) => group.items).map((item) => item.url));

    for (const { label, href } of publicWebsiteNav) {
      expect(reachable, `${label} (${href})`).toContain(href);
    }
  });

  it('makes the Website group exactly the public header pages that are not community sections', () => {
    const outsideTheCommunity = publicWebsiteNav
      .filter((page) => !communitySections.has(page.href))
      .map((page) => page.href);

    expect(websiteNavigationGroup.label).toBe(WEBSITE_NAV_GROUP_LABEL);
    expect(websitePages).toEqual(outsideTheCommunity);
    // Served by the public shell, they are only the current page on their exact path.
    expect(websiteNavigationGroup.items.every((item) => item.activeOnExactPath)).toBe(true);
  });

  it('gives the workspace shell the same Website group whatever the member may manage', () => {
    for (const capabilities of [[], ['Platform.ManageRoles'], ['Community.ManageMembers', 'Economy.ManagePayouts']]) {
      const navigation = filterWorkspaceNavigation(workspaceNavigationData, capabilities);

      expect(navigation.at(-1)).toEqual(websiteNavigationGroup);
    }
  });

  it('offers no legacy redirect as a destination', () => {
    const destinations = [
      ...publicWebsiteNav,
      ...listedPages(publicWebsiteDesktopNav),
      ...listedPages(socialDesktopNav),
    ]
      .map((page) => page.href.split('?')[0])
      .concat(socialNavigationData.flatMap((group) => group.items).map((item) => item.url.split('?')[0]))
      .concat(flattenWorkspaceNavigationItems(workspaceNavigationData).map((item) => item.url.split('?')[0]));

    expect(destinations.some((href) => LEGACY_REDIRECTS.has(href))).toBe(false);
  });
});
