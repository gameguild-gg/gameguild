# Navigation Surfaces

How a visitor and a signed-in member move between the public website, the
community feed and the workspace (issues #1233 and #1239). The rules below are
enforced by `apps/web/src/components/app/website-navigation.test.ts`,
`social-app-shell.test.tsx`, `workspace-user-menu.test.tsx` and the root page
tests; change them together.

## The three surfaces

| Surface | Shell | Routes | Signed in |
| --- | --- | --- | --- |
| Public website | `PublicWebsiteShell` (`components/app/app-shell.tsx`) | `(public)` group: `/`, `/about`, `/blogs`, `/community`, `/courses`, `/jobs`, … | optional |
| Community | `SocialAppShell` (`components/feed/social-app-shell.tsx`) | `(social)` group: `/feed`, `/explore`, `/community/blog`, `/projects`, `/testing-lab`, `/launch-pad` | required |
| Workspace | `WorkspaceShell` (`components/console/workspace-shell.tsx`) | `(dashboards)` group: `/workspace`, `/console`, legacy `/dashboard` redirects | required |

Some pages exist in two groups. `/projects`, `/testing-lab` and
`/launch-pad` are public pages for a visitor and community pages for a member:
the same URL changes shell with the session.

## Rules

1. **One account menu.** `WorkspaceUserMenu` is the only account menu. Every
   shell shows the same trigger, the same initials and the same three actions:
   `My Workspace`, `Account settings`, `Sign out`. `/dashboard` is a legacy
   redirect to `/workspace` and is not offered as a second destination.
2. **The `Website` pages are one step away from both signed-in shells.** The
   `Website` group in `website-navigation.ts` is appended to the community
   (`socialNavigationData`) and workspace (`workspaceNavigationData`) sidebars
   and is not capability-gated. It lists the public header pages that are not
   community sections, so every page in the public header (`publicWebsiteNav`)
   is reachable from the community shell: the community sections directly, the
   rest through the `Website` group.
3. **Community and workspace switch with the context toggle.** The header
   action in `AppShellHeaderMenu` opens the feed from the workspace and the
   workspace from the feed.
4. **The public website is reachable back from the app by those `Website`
   links; the app is reachable from the public website by the brand and the
   account menu.**
5. **Responsive.** The community header keeps a `SidebarTrigger` below `lg`,
   where its desktop navigation is hidden and the sidebar is a sheet. Following
   a sidebar link closes the sheet (`AppShellSidebar`).

## The root route stays contextual (#1233)

`/` is the marketing landing for a visitor and redirects a signed-in member to
`/feed`, keeping a valid `tab` and the `tag` filter and dropping everything
else. The brand link points to `/` for everyone.

Signed-in members do not get a second route to the landing page. The landing is
the acquisition page; what a member needs from the public site is its content,
which the `Website` group provides. A separate route can be revisited when a
concrete need appears (for example reviewing the landing without signing out).
