# Blog Authoring Format: Evaluation and Design Proposal

Status: **Evaluated, and the contained change is implemented.** The new-post form starts every author in the rich-text editor and offers Markdown as an explicit choice. No format was removed, no content was converted and no existing post changed. Making the choice reversible needs an API change and is proposed below as a follow-up.
Issue: [#1240](https://github.com/gameguild-gg/gameguild/issues/1240). Related: [#126](https://github.com/gameguild-gg/gameguild/issues/126), [#434](https://github.com/gameguild-gg/gameguild/issues/434), [#96](https://github.com/gameguild-gg/gameguild/issues/96).
Audited against `develop` (`95b0f58e88`). Code references are `file:line`; API paths are under `apps/api/Source`, web paths under `apps/web/src` unless a `packages/` path is given.

## Summary

1. Creating a post asks for a permanent technical choice up front, and the default is the choice that presumes markup knowledge: Markdown in a code editor.
2. The permanence is a domain rule, not a web shortcut. `BlogPost.Format` is set once, in `Create`, and nothing changes it afterwards.
3. No Markdown to rich-text conversion exists in the repository, and the two editors do not represent the same content. Rich text has features with no Markdown equivalent.
4. The decision that can be settled now is therefore the moment of the choice, not its reversibility. The form starts in rich text and asks for nothing. Markdown is one explicit click away.
5. Reversibility is the next step, and it needs the API: allow the format to change while a draft has no body. That is proposed in Section 7 for maintainers to approve.

## 1. What exists today

### 1.1 Two editors, chosen once

The new-post form asked for a title and a format. Markdown was preselected, with the copy "The format is locked once the post is created". The choice decided which of two editors the post uses for the rest of its life:

- **Markdown** is a Monaco code editor beside a live preview (`components/blogs/editor/blog-body-editor.tsx`).
- **Rich text** is `LexicalSurface` from `packages/features/lexical-surface`, with a toolbar and features that include tables, images, equations, diagrams, layouts and collapsible sections.

### 1.2 The format is fixed in the domain

- `Format` has a private setter and is assigned in `Create` (`Modules/GameGuild.Social.Blog/Entities/BlogPost.cs:22`).
- The create command documents it as "fixed for the life of the post" (`Commands/BlogMutationCommands.cs:9`).
- A draft edit rejects a JSON body on any post that is not rich text (`Entities/BlogPost.cs:108`).
- The web app mirrors the rule. The editor's `edit` action cannot touch `format` (`lib/blogs/editor-state.ts:34`), and a test pins that the edit page has no format switcher.

A web-only change can therefore move the moment of the choice. It cannot make the choice reversible.

### 1.3 A post has two body fields

`Content` holds Markdown text and `JsonBody` holds the rich-text editor state. The format decides which one renders: a rich-text post with a JSON body renders that, any other post renders its content as Markdown (`components/blogs/blog-post-view.tsx:113`). Existing content is never reinterpreted, because the format never changes.

### 1.4 No conversion exists

- `@lexical/markdown` is not a dependency anywhere in the repository.
- `packages/features/lexical-surface` contains no Markdown import, export or input rules. Its `shortcuts` feature is keyboard shortcuts for formatting commands.
- The only converter in the blog module is Ghost HTML to Markdown, used by the Ghost import (`Services/GhostImportService.cs:154`).

Rich text to Markdown would be lossy by construction. Tables, images stored through the asset repository, diagrams, layouts and collapsible sections have no Markdown equivalent in this editor.

### 1.5 The shared architecture

Blog authoring was modeled on lesson authoring. The same pair of editors backs both, and both had Markdown as the default (`lib/learning/lesson-formats.ts:5`). Lessons are a separate surface with six formats. This evaluation changes nothing there; it is the natural next place to apply the same reasoning.

### 1.6 Import and export

Posts come in through the Ghost import, which creates Markdown posts. No feature exports a post body in another format. So import is not a reason to prefer either format for new posts, and no export depends on the default.

### 1.7 Accessibility

Both editors name their content: the code editor has an accessible label and `LexicalSurface` takes `accessibleLabel`. The format cards were the weak point. They were buttons with `role="radio"` but no arrow-key navigation and no roving tabindex, so each was a separate tab stop and the radio group did not behave as the pattern promises.

## 2. The problem, stated precisely

An author had to understand "Markdown or rich text", and accept that the answer is permanent, before writing a word. The default was the option that needs markup knowledge. An author who does not know what Markdown is was put in a code editor and kept there.

The issue asks how to let authors begin writing without that decision. It rules out two shortcuts: removing either format, or converting automatically, on the unproven assumption that technical writers prefer Markdown.

## 3. Options considered

| Option | What it gives | What it costs or requires | Verdict |
|---|---|---|---|
| A. A default that needs no knowledge, and an explicit choice for the others | Authors who want rich text never meet the choice. Authors who want Markdown find it in one click. | Web only. Reversible. | **Done** (Section 4) |
| B. Reversible while the draft is empty | An author who picked wrong can switch before writing anything. | A domain rule and an API change: allow `Format` to change while `Content` is empty, `JsonBody` is null and the post is a draft. Then a switcher on the edit page. | **Proposed follow-up** (Section 7) |
| C. One-way move from Markdown to rich text | An author can start in Markdown and change later. | A Markdown to rich-text converter, which does not exist, and loss tests for every construct. | Deferred |
| D. One canonical format, with existing posts migrated | One editor to maintain. | A product decision, a converter in both directions, and loss tests on every existing post. | Deferred. The issue names this a product decision. |
| E. A single editor for everyone | No choice at all. | Removes a format. | Ruled out by the issue. |

Option A does not depend on an assumption about what writers prefer. It only changes which answer is assumed when the author gives none.

## 4. What changed

`components/blogs/editor/new-blog-post-form.tsx`:

- **Rich text comes first and is selected by default.** An author types a title and creates the post.
- **Markdown stays available** as the second option, with its own description.
- **The choice is called an editor, not a format.** Authors know what an editor is.
- **The permanence is stated where the choice is made**, not in the page subtitle: "Rich text is selected for you. The editor can't be changed after the post is created."
- **The radio group is the UI library's `RadioGroup`**, the one the settings and Testing Lab forms already use. Arrow keys move the selection, the group is one tab stop, and each option is labelled by its card.

`new-blog-post-form.test.tsx` covers each of these: the default sent to the API, the Markdown choice, arrow-key navigation, the permanence note, a failed creation with a retry, and the disabled state without a title.

## 5. What did not change, and how existing content is preserved

Nothing in this change touches a stored post.

- No migration and no conversion. Both are absent, so there is no conversion to test for loss.
- The API, the two editors, the renderer and the Ghost import are untouched. Existing Markdown posts keep opening in the code editor and rendering as before; existing rich-text posts keep their JSON body.
- The format stays immutable, in the domain and in the web app.
- The blog test suites that cover the editor, the draft state and the API actions pass unchanged beside the new tests.

## 6. Why the default moved to rich text

The default should be the option that asks nothing of the author. Rich text formats with a toolbar, the way a document editor does. Markdown asks the author to know a syntax and to work in a code editor.

Two things make this safe to change. It affects new posts only. And an author who wants Markdown is an author who knows the word, so the option does not need to be the default in order to be found.

## 7. Follow-ups proposed

1. **Reversible while empty (option B).** The smallest honest fix for a wrong choice. It needs the API to accept a format change on a draft that has no body in either field, and the web app to offer the switch only in that state. Until it exists, an author who picked the wrong editor creates a new post.
2. **The same reasoning for lesson authoring.** `DEFAULT_LESSON_FORMAT` is Markdown, and lessons have six formats rather than two.
3. **A readable format name on the edit page.** The settings panel shows the stored enum, `Lexical`, where the rest of the product says rich text.
4. **Evidence before any decision about formats.** Record which editor new posts are created in. After a few months it will be known how many authors choose Markdown, and options C and D can be judged on that instead of on an assumption.
