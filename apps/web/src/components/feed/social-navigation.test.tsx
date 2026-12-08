import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
  usePathname: () => "/",
}));

import { SocialFeedTabs } from "./social-feed-tabs";
import { SocialRail } from "./social-rail";
import { socialNavigationData } from "@/components/app/social-navigation";

// The community sections; the trailing `Website` group is covered by
// website-navigation.test.ts.
const socialNavItems = socialNavigationData[0]?.items ?? [];

describe("social navigation", () => {
  afterEach(cleanup);

  it("keeps the community sections first and the public website after them", () => {
    expect(socialNavigationData.map((group) => group.label)).toEqual(["", "Website"]);
  });

  it("does not expose Messages and keeps Saved on the real saved stream", () => {
    expect(socialNavItems.some((item) => item.title === "Messages")).toBe(false);
    expect(socialNavItems.find((item) => item.title === "Saved")?.url).toBe(
      "/feed?tab=saved",
    );
  });

  it("exposes only implemented destinations and serves Testing Lab in the social shell", () => {
    expect(socialNavItems.map((item) => item.title)).toEqual([
      "Home",
      "Explore",
      "Blog",
      "Events",
      "Projects",
      "Testing Lab",
      "Launch Pad",
      "Saved",
    ]);
    expect(socialNavItems.find((item) => item.title === "Events")?.url).toBe(
      "/community/events",
    );
    expect(socialNavItems.find((item) => item.title === "Testing Lab")?.url).toBe(
      "/testing-lab",
    );
    expect(socialNavItems.find((item) => item.title === "Home")?.url).toBe(
      "/feed",
    );
    expect(socialNavItems.find((item) => item.title === "Explore")?.url).toBe(
      "/explore",
    );
  });

  it("gives Recent, Following, Community, and Saved distinct locale-aware destinations", () => {
    // #1381: the default tab is honestly "Recent" (timestamp-ordered feed —
    // no interest ranking) and tab labels arrive localized from SocialFeed.
    render(
      <SocialFeedTabs
        active="community"
        labels={{
          ariaLabel: "Social feed",
          tab: { foryou: "Recent", following: "Following", community: "Community", saved: "Saved" },
        }}
      />,
    );
    const destinations = [
      ["Recent", "/feed"],
      ["Following", "/feed?tab=following"],
      ["Community", "/feed?tab=community"],
      ["Saved", "/feed?tab=saved"],
    ];

    for (const [name, href] of destinations) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(new Set(destinations.map(([, href]) => href)).size).toBe(4);
  });

  it("builds the real public creator profile destination", () => {
    render(
      <SocialRail
        currentProfile={{
          id: "profile-1",
          userId: "user-1",
          handle: "lin",
          displayName: "Lin",
          avatarUrl: null,
          bannerUrl: null,
          bio: null,
          headline: null,
          location: null,
          timeZone: null,
          websiteUrl: null,
          availabilityStatus: null,
          isVerified: false,
          projectCount: 0,
          postCount: 0,
          followerCount: 0,
          followingCount: 0,
          isFollowing: false,
        }}
        sessions={[]}
        creators={[]}
        tags={[]}
        activeTab="foryou"
      />,
    );
    expect(screen.getByRole("link", { name: "View profile" })).toHaveAttribute(
      "href",
      "/social/profiles/lin",
    );
  });
});
