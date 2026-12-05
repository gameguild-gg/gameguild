import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NewBlogPostForm } from "./new-blog-post-form";

const mocks = vi.hoisted(() => ({
  createPost: vi.fn(),
  replace: vi.fn(),
  push: vi.fn(),
  back: vi.fn(),
}));

vi.mock("@/lib/blogs/actions", () => ({
  createPost: mocks.createPost,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace, push: mocks.push, back: mocks.back }),
}));

const editUrl = "/blogs/alice/how-we-built-it/edit";

function editorChoices() {
  const group = screen.getByRole("radiogroup", { name: "Editor" });
  return {
    group,
    richText: within(group).getByRole("radio", { name: /Rich text/ }),
    markdown: within(group).getByRole("radio", { name: /Markdown/ }),
  };
}

describe("NewBlogPostForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createPost.mockResolvedValue({ success: true, data: {}, editUrl });
  });

  it("creates a rich-text post from a title alone", async () => {
    const user = userEvent.setup();
    render(<NewBlogPostForm />);

    const { richText, markdown } = editorChoices();
    expect(richText).toBeChecked();
    expect(markdown).not.toBeChecked();

    await user.type(screen.getByRole("textbox", { name: "Title" }), "How we built it");
    await user.click(screen.getByRole("button", { name: "Create post" }));

    await waitFor(() =>
      expect(mocks.createPost).toHaveBeenCalledWith({ title: "How we built it", format: "Lexical" }),
    );
    expect(mocks.replace).toHaveBeenCalledWith(editUrl);
  });

  it("offers Markdown as an explicit choice and sends it when picked", async () => {
    const user = userEvent.setup();
    render(<NewBlogPostForm />);

    const { richText, markdown } = editorChoices();
    await user.click(markdown);
    expect(markdown).toBeChecked();
    expect(richText).not.toBeChecked();

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Notes");
    await user.click(screen.getByRole("button", { name: "Create post" }));

    await waitFor(() =>
      expect(mocks.createPost).toHaveBeenCalledWith({ title: "Notes", format: "Markdown" }),
    );
  });

  it("moves the editor selection with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<NewBlogPostForm />);

    const { richText, markdown } = editorChoices();
    richText.focus();
    await user.keyboard("{ArrowDown}");
    expect(markdown).toBeChecked();
    await user.keyboard("{ArrowUp}");
    expect(richText).toBeChecked();
  });

  it("says that the editor cannot be changed later", () => {
    render(<NewBlogPostForm />);

    expect(
      screen.getByText("Rich text is selected for you. The editor can't be changed after the post is created."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/format is locked/i)).not.toBeInTheDocument();
  });

  it("shows a failed creation and lets the author retry", async () => {
    const user = userEvent.setup();
    mocks.createPost.mockResolvedValueOnce({ success: false, error: "Could not create the post." });
    render(<NewBlogPostForm />);

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Retry me");
    await user.click(screen.getByRole("button", { name: "Create post" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not create the post.");
    const create = screen.getByRole("button", { name: "Create post" });
    await waitFor(() => expect(create).toBeEnabled());

    await user.click(create);
    await waitFor(() => expect(mocks.createPost).toHaveBeenCalledTimes(2));
    expect(mocks.replace).toHaveBeenCalledWith(editUrl);
  });

  it("does not submit without a title", () => {
    render(<NewBlogPostForm />);

    expect(screen.getByRole("button", { name: "Create post" })).toBeDisabled();
  });

  it("gives the selected card the attribute its highlight looks for", async () => {
    // The highlight is a `has-data-checked:` style on each card. Base UI marks the
    // checked radio with `data-checked`, and sets no `data-state` on it.
    const user = userEvent.setup();
    render(<NewBlogPostForm />);

    const { richText, markdown } = editorChoices();
    for (const radio of [richText, markdown]) {
      expect(radio.closest("label")).toHaveClass("has-data-checked:border-primary");
    }
    expect(richText).toHaveAttribute("data-checked");
    expect(markdown).not.toHaveAttribute("data-checked");
    expect(richText).not.toHaveAttribute("data-state");

    await user.click(markdown);

    expect(markdown).toHaveAttribute("data-checked");
    expect(richText).not.toHaveAttribute("data-checked");
  });

  it("keeps the selected editor when the radio group reports one that does not exist", async () => {
    // The real radio group can only report its own values, so this one is replaced.
    vi.resetModules();
    vi.doMock("@game-guild/ui/components/radio-group", () => ({
      RadioGroup: ({ onValueChange }: { onValueChange: (value: string) => void }) => (
        <button type="button" onClick={() => onValueChange("Rich")}>
          report an unknown editor
        </button>
      ),
      RadioGroupItem: () => null,
    }));
    const { NewBlogPostForm: FormWithMockedGroup } = await import("./new-blog-post-form");
    const user = userEvent.setup();
    render(<FormWithMockedGroup />);

    await user.click(screen.getByRole("button", { name: "report an unknown editor" }));
    await user.type(screen.getByRole("textbox", { name: "Title" }), "Kept");
    await user.click(screen.getByRole("button", { name: "Create post" }));

    await waitFor(() =>
      expect(mocks.createPost).toHaveBeenCalledWith({ title: "Kept", format: "Lexical" }),
    );
    vi.doUnmock("@game-guild/ui/components/radio-group");
  });
});
