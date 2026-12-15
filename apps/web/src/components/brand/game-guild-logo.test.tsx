import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: ({ src, alt, width, height, className }: ComponentProps<"img">) => (
    <span
      data-testid="brand-mark"
      data-src={src}
      data-alt={alt}
      data-width={width}
      data-height={height}
      role="img"
      aria-label={alt}
      className={className}
    />
  ),
}));

import { GameGuildLogo } from "./game-guild-logo";

describe("GameGuildLogo", () => {
  it.each([
    ["en-US", "/"],
    ["pt-BR", "/pt-BR"],
  ])("links the reversed lockup to the canonical %s homepage", (locale, home) => {
    const { container } = render(
      <NextIntlClientProvider locale={locale} messages={{}}>
        <GameGuildLogo />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole("link", { name: "GameGuild" })).toHaveAttribute("href", home);
    const mark = screen.getByTestId("brand-mark");
    expect(mark).toHaveAttribute("data-src", "/assets/brand/gameguild-logo-reversed.svg");
    expect(mark).toHaveAttribute("data-alt", "GameGuild");
    expect(mark).toHaveAttribute("data-width", "186");
    expect(mark).toHaveAttribute("data-height", "43");
    expect(container).toContainElement(mark);
  });
});
