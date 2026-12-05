"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@game-guild/ui/components/button";
import { Input } from "@game-guild/ui/components/input";
import { Label } from "@game-guild/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@game-guild/ui/components/radio-group";
import { Loader2 } from "lucide-react";
import { createPost } from "@/lib/blogs/actions";
import type { BlogContentFormat } from "@/lib/blogs/types";
import { cn } from "@/lib/utils";

/**
 * Editor choice for a new post (#1240). Rich text comes first and is the
 * default, because it asks for no knowledge of a markup syntax. Markdown
 * stays for authors who want a code editor. The choice is permanent
 * (`BlogPost.Format` is fixed at creation), so each option says what it is
 * in plain words, and the note under the group says that it cannot be undone.
 */
const EDITORS: ReadonlyArray<{
  value: BlogContentFormat;
  label: string;
  description: string;
}> = [
  {
    value: "Lexical",
    label: "Rich text",
    description: "Format as you write with a toolbar, as in a document editor.",
  },
  {
    value: "Markdown",
    label: "Markdown",
    description: "Write Markdown in a code editor, with a live preview.",
  },
];

const DEFAULT_FORMAT: BlogContentFormat = "Lexical";

export function NewBlogPostForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<BlogContentFormat>(DEFAULT_FORMAT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    const result = await createPost({ title: title.trim(), format });
    if (!result.success) {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    if (result.editUrl) {
      router.replace(result.editUrl);
      return;
    }
    router.push("/blogs");
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">New blog post</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Add a title and start writing.
      </p>

      <div className="mt-8 space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="blog-new-title">Title</Label>
          <Input
            id="blog-new-title"
            value={title}
            placeholder="How we built it"
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void submit();
              }
            }}
            autoFocus
          />
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Editor</legend>
          <RadioGroup
            value={format}
            onValueChange={(next: string) => {
              const option = EDITORS.find((editor) => editor.value === next);
              if (option) setFormat(option.value);
            }}
            aria-label="Editor"
            className="mt-2 grid gap-3 sm:grid-cols-2"
          >
            {EDITORS.map((option) => (
              <Label
                key={option.value}
                htmlFor={`blog-new-editor-${option.value}`}
                className={cn(
                  "flex min-h-20 cursor-pointer flex-col items-start gap-1 rounded-lg border p-4 font-normal transition-colors",
                  "has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5",
                )}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="text-sm font-medium">{option.label}</span>
                  <RadioGroupItem
                    id={`blog-new-editor-${option.value}`}
                    value={option.value}
                  />
                </span>
                <span className="block text-sm text-muted-foreground">
                  {option.description}
                </span>
              </Label>
            ))}
          </RadioGroup>
          <p className="mt-2 text-xs text-muted-foreground">
            Rich text is selected for you. The editor can&apos;t be changed after
            the post is created.
          </p>
        </fieldset>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex items-center gap-2">
          <Button disabled={!title.trim() || submitting} onClick={() => void submit()}>
            {submitting ? <Loader2 className="animate-spin" /> : null}
            Create post
          </Button>
          <Button variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
