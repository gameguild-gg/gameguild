# GameGuild Web Design System

GameGuild has two settings. On the **public site**, people discover games, read stories and decide where to participate. Artwork carries the personality. On the **workspace**, members manage projects, schedules and teams. Compact controls and predictable feedback keep the current task in view.

Use the [public theme](src/styles/globals.css) for the homepage and its editorial surfaces. Use the [shared UI theme](../../packages/ui/src/styles/globals.css) for workspace components, forms and overlays. Both share a 4px spacing scale, the configured sans and mono families, semantic HTML and keyboard behavior.

## Public site

### Color and depth

Use the `guild-*` utilities defined in the web theme. The public canvas stays dark across system themes. Keep the brightest colors in the artwork and reserve amber for hierarchy and interaction.

| Role | Tailwind example | Value | Use |
| --- | --- | --- | --- |
| Canvas | `bg-guild-canvas` | `#141416` | Masthead, page, playtest and membership banners |
| Raised surface | `bg-guild-panel` | `#1e1e21` | Featured job cards and consent controls |
| Footer | `bg-guild-footer` | `#0e0e10` | Navigation and legal line |
| Accent | `text-guild-accent` | `#ffc34e` | Links, categories, active indicators, focus outlines and primary fills |
| Hover | `hover:bg-guild-hover` | `#ffd67d` | Primary button under the pointer |
| Pressed | `active:bg-guild-pressed` | `#f2aa29` | Primary button during activation |

Use white headings, zinc 200–300 supporting text and zinc 950 text on amber. Separate rows with `border-white/10`. Keep ordinary project, guide and course captions directly on the canvas. Use `rounded-xl` for artwork and primary actions, `rounded-2xl` for the feature frame and job cards, and `rounded-lg` for small thumbnails. Follow the shared radius scale.

### Type and actions

Use the shared sans stack for reading and navigation. Reserve mono for code. Set titles in sentence case, balance short headings and allow long words, studio names and translated actions to wrap.

| Element | Small screens | Large screens | Treatment |
| --- | --- | --- | --- |
| Featured title | 30px | 60px | Bold, 1.07 line height, −0.04em tracking. Use 40px at `sm` and 48px at `md`. |
| Section heading | 26px | 40px | Bold, tight leading, −0.035em tracking. Step through 36px at `sm`. |
| Illustrated invitation | 30px | 48px | Bold, 1.08 line height, short lines |
| Supporting copy | 15–16px | 16–18px | Relaxed leading, readable line length |
| Byline and action links | 12–14px | 14px | Emphasize names and actions |
| Category | 12px | 12px | Semibold, use tracked capitals for the hero label |

A primary action uses an amber fill, dark text, a 48px minimum height and a small arrow. The masthead action is 44px high. Secondary actions use amber text, an underline on hover and a visible keyboard outline. Pair each main section heading with one short, concrete subtitle and a relevant destination when available. Let it wrap below the title on small screens.

### Frame and responsive layout

Center public sections with `mx-auto max-w-guild px-5 sm:px-6 lg:px-8`. The masthead starts at `px-3` and uses `px-4` from 360px. Space major sections 40px apart on phones, 56px at `sm` and 80px at `md`. After a heading and its action, leave 8–12px on phones and 24–32px at `sm`. Breakpoints below are CSS pixels at the default font size.

| Width | Layout |
| --- | --- |
| Below 640px | Keep the mark, wordmark, Sign in, Join us and hamburger together on a single 61px sticky row. The menu has a 44px trigger and all five destinations. Stack feature and invitation art above the copy. Show most of one project and a glimpse of the next. Use compact rows for course, job and volunteer previews. |
| 640px and up | Keep the compact header up to the desktop breakpoint. Place copy over the hero art. Show two project covers and two courses across. Keep jobs and volunteering in compact rows. |
| 768px and up | Move to three project covers. Split guides into a lead and a list. Place illustrated banner copy on the left and artwork on the right. Show the two featured job cards side by side above the list. Give each opportunity its own column. |
| 1024px and up | Expose all five navigation links in the sticky masthead. Put job cards to the left of the job list. Move the newsletter form beside its description. At 1120px the copyright fits beside the legal and site links. |
| 1472px through 4K | Keep the same centered frame for the masthead, artwork, galleries and footer. The frame uses `--container-guild: clamp(92rem, 72vw, 108rem)`. Cap banner art at 55rem with the same 2rem right gutter. Keep the feature text column at most 43rem on large desktops. |

### Homepage components in reading order

1. **Masthead and announcement.** Keep the header pinned with a clear offset for hash targets and keyboard focus. The logo returns home. Projects jumps to the populated gallery. Keep Stories, Guides, Courses and Community available to guests. Place Sign in and Join us at the end. When listings exist, align the dismissible studio notice with both edges of the hero. Keep the line free of taglines. On phones, show the thumbnail, jobs link and a separate dismiss button. Add the title and studio names at `sm`. Dismissing the notice moves focus to the active featured title so Tab continues to the reading action.
2. **Featured story.** Keep the masthead free of promotional copy. One full-width illustrated frame shows a category, title, available credits and date, a short summary, Read and a link to browse stories. Keep the subject on the right with a dark fade behind the copy. On phones use a 2:1 image above the text. Reserve space for the tallest slide so the page stays still when the selection changes.
3. **Related stories.** Inside the same frame, show three other stories as thumbnail links with a category and title. On phones, use three equal columns with the thumbnail above each title. Keep the category, byline and group heading accessible to screen readers. Omit the row when there are no other stories. Keep sign-up prompts out of this row.
4. **Member projects.** Lead with published work. If the first row has fewer than three cards, fill the remaining slots with distinct public guild repositories and label their source. Show a cover, source or category, project name and creator credit. Keep the featured project out of the gallery. Use the existing inline preview when a separate public detail page is unavailable. Slide one card at a time, with numbered controls only when the gallery overflows. At either end, leave the focused arrow in place and mark it unavailable with `aria-disabled`.
5. **Upcoming events.** Give meetups, coding dojos and game jams a single illustrated banner after the project gallery. Keep the member calendar link separate from public listings. Show up to three upcoming or ongoing events in date order, with localised dates, locations and a link to each organiser. Stack the listings on phones. Maintain verified dates in `home/events.ts` and hide expired entries. When the schedule runs out, retain the invitation and member calendar.
6. **Playtesting.** Show eligible sessions when registration is open. On phones, give a single game a wide cover. For several games, use thumbnail rows with availability and time. When none are open, use the illustrated playtest banner with Add your game and a public link to the Testing Lab. Explain a loading failure separately and offer recovery. Never imply a slot is available on the strength of a sample or a closed event.
7. **Guides and courses.** Pair a large illustrated guide with a short list of practical techniques. On phones, give each course a thumbnail, level and title. From `sm`, show a wide cover and include the course outcome. Hide the course section when the catalogue is empty. If loading fails, keep the section heading and a link to the catalogue.
8. **Studio jobs.** On phones, show one role per featured studio, up to three, with the studio mark, job title, studio and location. All jobs opens the full directory. At `lg`, use a 45/55 split with a 40–48px gap. Stack two featured studio cards on the left. Put up to four distinct compact listings on the right, separated by fine rules. Each card pairs a studio mark and name with a link to that studio’s filtered listings. The role and location link to the original posting. Use initials if a mark fails. Below the listings, center a quiet text link for studios to submit a live posting URL through Contact. Collapse unused columns when inventory is sparse and hide the section when empty.
9. **Community opportunities and membership.** Separate volunteer and open-source opportunities from studio jobs. On phones, pair each role with a small thumbnail and time commitment. Link to full role descriptions in the directory. Use the campfire illustration, a short invitation to join the guild and one Join us action. Blend both illustrated banners into the canvas.
10. **Newsletter.** Pair the winged letter with a short description and one labeled email field before the footer. Stack the illustration, message and form on phones. Place the Subscribe button beside the field from `sm` and keep the input text at 16px. Use the newsletter source in the public marketing intake. Keep account creation and tracking choices separate. Show pending, recoverable error and confirmed receipt in place. Keep the address available for a retry.
11. **Footer.** Use three groups of four destinations each. Keep Explore, Community and Contact & support beside the brand from `md` and use independent disclosure buttons on phones. Put Projects, Courses, Guides and Community events under Explore. Link to the code of ethics from Policies and the sitemap. Group Terms, Policies and Licenses with cookie preferences. Keep Sitemap, Status and language together. Place copyright below both groups until the whole row fits. Policies groups privacy and cookies. Use the shared shadcn/ui dropdown with radio items for language, a checkmark on the current language and a trigger that names the selection. Keep the path, query and fragment when switching.

### Course catalogue and details

Use a full-width illustrated hero. Give the title and actions space on the dark left edge and keep the subject visible on the right. At 768px and above, cap the artwork at 2048px and align the copy with the guild container. Stack artwork above copy on phones, with a shorter side-by-side layout for landscape screens up to 480px tall and at least 512px wide.

On `/courses`, show one active feature with four thumbnail buttons directly beneath it. Show all four across from 640px and two per row on smaller screens. Keep the current course title and action in the first 320 × 568 viewport. Selecting a thumbnail brings that course into the hero and returns the previous course to the strip. Use the [shared homepage carousel controls](src/app/%5Blocale%5D/%28public%29/use-featured-carousel.tsx). Place arrows at the sides of the artwork and one short, clickable indicator per slide at the bottom center. The active indicator is amber. Keep the selection steady until the reader uses a control, a horizontal swipe, the arrow keys, Home or End. Keyboard selection from the thumbnail strip moves focus to the new heading so Tab reaches the course action.

Use distinct courses, giving published records priority. Label syllabus previews explicitly. Link them to an outline and exercise without enrollment, pricing or availability claims. Fill the course section with two lead cards followed by three smaller cards, using the available syllabus previews when the catalogue is offline. Stack the smaller cards as thumbnail rows on phones. Keep the outage notice and retry above the results in All courses.

Give the course section the largest cards. Pair it with an All courses link to `/courses/all`, where search and filters belong. Open filters for a selected programme or category. Announce the result count and give no matches a clear reset action. Follow the cards with learning paths linking to `/courses/paths` and practical guides. Align both sections in two columns from 640px and one column on phones. Pair each path with a larger illustration and short summary. Give each guide a smaller thumbnail beside its topic and title. Close with an illustrated invitation to join the community and propose a course.

Following the featured course into its detail page and using Back restores the selected course and focuses its heading. A new visit starts with the first course.

On syllabus previews, link directly to the outline and the exercise. Open the first topic, and let the reader reveal a worked example after trying the exercise. Link to three other previews at the end. If a published detail lookup is temporarily unavailable, show its matching preview with a retry link when one exists. Keep missing pages distinct from outages.

Pin course navigation below the masthead. Underline the current section and keep hash targets and keyboard focus clear of both bars. Show availability and the main course action in the hero, with the public exercise as a secondary action. Place verified facts first, then learning goals and prerequisites. Show illustrated projects before the exercise and outline, including in syllabus previews. Keep the illustrated outline readable while prices, access and recommendations load. Show the module count, expand control and tools beside the lessons from 768px. On phones, move tools below the modules. Open the first week, keep published lesson order and let learners expand or collapse every module. Prefer the editor’s cover and use local artwork for missing or placeholder images.

Follow the outline with related courses where available. For published courses, give enrollment nearly a full viewport below the sticky headers. Pair course artwork with an offer panel showing verified facts, price and action. Promote the full learning path directly below the offer when the course belongs to a path. Keep F.A.Q. last. After the hero scrolls out, use a fixed Enroll or Continue link to focus this card. Hide the shortcut while the card’s action is visible. Open a guest review with Enroll. Show verified offers before sign-in and return to the localized enrollment card with the selected offer ID. Recheck the current storefront and course access before confirmation. Only show confirmed prices and bundles. Use Free for a confirmed zero price or direct self-enrollment.

### Public account pages

Keep the four-color mark and wordmark above a single charcoal panel. Sign-in starts with an email code and offers a password switch. Keep the entered email when switching. Show provider tiles only when available and hide the divider when none are available.

Use the shared [account card](src/components/auth/account-card.tsx) for sign-in, sign-up, password recovery and email verification. Cap it at 360px, with 44px fields and a 48px amber primary action. On phones up to 640px tall, tighten the gaps and use 40px controls. Keep input text at 16px. For reset and verification on landscape screens up to 480px tall, reduce the brand gap and allow a 448px card so instructions wrap less. Place the link to switch forms below the card. Allow vertical scrolling when the keyboard opens, verification appears or errors need space.

Stack sign-up fields in one column. Put the password requirement below the first password field and give each visibility toggle a distinct label. Focus the first invalid field and associate it with its error. After a password reset request, focus the confirmation heading and let long email addresses wrap. Keep the address on retry. Preserve the language and return destination across steps. For reset password and email verification, focus the heading after a successful submission or when the visitor needs a new link. Keep the email link as the main verification path and offer token entry as a fallback.

### Editorial and interaction rules

- Write for the action people can take. Use **Read** / **Ler** on the feature and **Join us** / **Participe** in the masthead and final invitation. Avoid repeating the community name or explaining self-evident links. The project subtitle in Portuguese is “Conheça jogos e protótipos criados pela comunidade.”
- Show only public, credited work with a usable destination. If no eligible post exists, lead with a published project when available. Fill remaining feature slots with clearly labeled design stories. Keep editorial examples distinct from member work.
- Describe studio jobs as links to the original postings. Omit promotional totals, recruitment claims and promises about the application process. Keep author names, project titles and studio names intact across locales.
- Public reading and browsing stay open. General sign-up returns to the localized Feed. Contextual sign-up preserves the exact article comments, event schedule or new project form through sign-in and verification. The member confirms any submission. Respect cookie choices before recording homepage interactions.
- Change the hero only on request. Use subtle edge chevrons, horizontal swipe, Left/Right, Home and End. Center equal 24 × 6px indicators inside 44px square controls on phones and 36 × 44px controls on larger screens. Mark the current item with amber and `aria-current`, announce changes politely and keep inactive content out of the tab order. Preserve vertical scrolling and pinch zoom.
- Keep the page free of horizontal overflow. Limit horizontal scrolling to the project gallery. Respect reduced motion, show focus on every link and control, and return focus to the menu trigger on Escape. Choosing Projects or Guides moves focus to the section heading below the sticky masthead. The next Tab must reach the first link in that section, even when the jobs notice is visible. Keep text readable over every crop. Decorative art gets empty alt text when the adjacent link already names the item.

Implementation references include the [masthead](src/components/app/masthead.tsx), [homepage composition](src/app/%5Blocale%5D/%28public%29/home/showcase.tsx), [story carousel](src/app/%5Blocale%5D/%28public%29/home/story-carousel.tsx), [project gallery](src/app/%5Blocale%5D/%28public%29/home/project-gallery.tsx) and [footer](src/components/app/app-shell.tsx).

### Review checklist

Run `pnpm exec playwright test homepage-responsive.spec.ts` from `apps/web` with `PUBLIC_E2E_BASE_URL` set to the local preview. The check visits both locales, measures the layout around the breakpoints and tests keyboard navigation to Projects and Guides with the announcement shown and dismissed when available.

Check localized titles, descriptions and canonical URLs for the homepage and catalogue. Check English and Brazilian Portuguese at 320, 390, 978, 1440 and 3840 CSS pixels. Check just below and at each Tailwind breakpoint (640, 768, 1024, 1280 and 1536px). Include landscape at 844 × 390 and the 1472px artwork transition. Include a long title, missing artwork, one or several items, empty results and failed requests. Use Tab, Shift+Tab, arrow keys, Enter and Escape. Verify focus, reading order, banner alignment, gallery boundaries, ordinary Join and each contextual return path.

## Workspace

Workspace screens prioritize useful information, clear status and safe editing. Use semantic tokens from `@game-guild/ui/globals.css` so controls follow the active theme.

### Color

| Role | Tokens | Use |
| --- | --- | --- |
| Canvas and panels | `background`, `card`, `popover` | Page, persistent panel and elevated overlay |
| Text | `foreground`, `muted-foreground` | Main content and supporting context |
| Primary action | `primary`, `primary-foreground` | Button and its label |
| Status | `destructive`, `success` | Pair color with explicit text or an icon |
| Separation | `border`, `input`, `ring` | Dividers, fields and keyboard focus |

Keep concrete color values in the theme. Use existing card and popover surfaces, semantic borders and the shared sheet or modal shadow.

### Typography

The application uses the configured Geist Sans and Geist Mono stacks exposed as `font-sans` and `font-mono` by `@game-guild/ui`.

| Level | Tailwind usage | Weight | Usage |
| --- | --- | --- | --- |
| Page title | `text-2xl` | `font-semibold` | Top-level workflow titles |
| Section title | `text-lg` | `font-semibold` | Drawer and panel headings |
| Body | `text-sm` | Regular | Forms, actions, and descriptions |
| Metadata | `text-sm text-muted-foreground` | Regular | Supporting context |
| Label | `text-sm` | `font-medium` | Form controls |

Body text is never smaller than `text-sm`. Wrap long labels to keep the page within the viewport.

### Spacing & Layout

The base unit is 4px. Existing Tailwind scale values map to these roles.

| Token | Tailwind | Usage |
| --- | --- | --- |
| Tight | `gap-2` / `p-2` | Icon-to-label and compact actions |
| Default | `gap-3` / `p-3` | Dense panels and grouped controls |
| Form | `gap-4` / `p-4` | Field rhythm and drawer sections |
| Section | `gap-5` / `p-6` | Major form regions |
| Page | `gap-8` | Independent content regions |

The dashboard uses a fixed navigation shell with a fluid main region. All grids use intrinsic or responsive columns (`sm:grid-cols-2` where two related fields fit), and forms collapse to one column on narrow viewports. Let the overlay body scroll while its footer stays available.

### Components

#### Workflow Drawer

- **Structure** · `Sheet` → header → scrollable form body → fixed footer.
- **Variants** · create and edit.
- **Spacing** · `p-6` content regions, `gap-4` field groups, `gap-5` form sections.
- **States** · closed, clean open, dirty open, submitting, success, recoverable error.
- **Accessibility** · labelled Sheet title/description, keyboard escape and close affordance, a dirty dismissal opens an `AlertDialog` that keeps focus within the confirmation until the manager decides.
- **Motion** · existing Sheet transform and opacity transition. Reduced-motion users receive the primitive's non-essential animation fallback.
- **Layout** · right-side `sidebar` overlay, the form body is the scroll owner and footer remains available.

#### Event Schedule Fields

- **Structure** · application window, event window, recurrence disclosure, feedback requirement.
- **Variants** · one-off event, daily, weekly, and monthly recurrence.
- **States** · default, valid, invalid server response, disabled while submitting.
- **Accessibility** · each control has an explicit label. Recurrence fields remain keyboard reachable and the selected days use named checkbox labels.
- **Layout** · intrinsic two-column grid on sufficient width and one column otherwise.

#### Discard Confirmation

- **Structure** · `AlertDialog` with continue editing and discard actions.
- **States** · hidden, open, dismiss to editing, discard draft.
- **Accessibility** · modal focus trap, explicit consequence copy, safe action first in DOM order.

#### Project Scope Header

- **Structure** · compact secondary header → scope context → dropdown trigger → all-projects and Team-project links.
- **Variants** · all accessible Projects, Projects related to one active Team.
- **Spacing** · `gap-3` within the header, `px-3 py-2` within the switcher trigger, and semantic borders separating it from the Project grid.
- **States** · closed, open, all selected, Team selected, no Teams available, and an invalid URL scope falling back to all Projects.
- **Accessibility** · the trigger names the current scope. Every menu option is a real link with `aria-current` on the selected scope. Keyboard focus and dismissal come from the shared dropdown primitive.
- **Layout** · a wrapping cluster on wide surfaces and a full-width trigger on narrow surfaces, with no horizontal overflow at 390px.

### Motion & Interaction

- Micro feedback uses the existing UI primitive transitions (100-300ms) and only `opacity` or `transform`.
- Opening a Sheet and dismissing a confirmation must be interruptible. Controls remain available as soon as their state changes.
- No layout-property animation is introduced.
- Change the recurrence disclosure only when the manager makes a selection.

### Depth & Surface

Use semantic card and popover surfaces, semantic borders and the shared modal or sheet shadow. Reuse those primitives for Testing Lab screens.

### Accessibility Constraints & Accepted Debt

- Target WCAG 2.2 AA, visible focus rings, full keyboard access, and semantic labels for every form control.
- A dirty event draft is never discarded by overlay click, Escape, close control, or Cancel without explicit confirmation.
- Form submission and server errors use a polite live region.
- Primary content must remain horizontally scroll-free at 390px.

| Item | Location | Why accepted | Owner / Exit |
| --- | --- | --- | --- |
| React diagnostic tooling is not wired in this package | `apps/web` | Existing app tooling does not include `react-scan`, `react-grab`, or `react-doctor`. Adding them is outside this focused workflow change. | Platform tooling before the next web-wide performance audit |
