import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...props }: ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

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
  it("uses the approved dark-background lockup and links to the selected locale", () => {
    const { container } = render(<GameGuildLogo locale="pt-BR" />);

    expect(screen.getByRole("link", { name: "GameGuild" })).toHaveAttribute("href", "/pt-BR");
    const mark = screen.getByTestId("brand-mark");
    expect(mark).toHaveAttribute("data-src", "/assets/brand/gameguild-logo-reversed.svg");
    expect(mark).toHaveAttribute("data-alt", "GameGuild");
    expect(mark).toHaveAttribute("data-width", "186");
    expect(mark).toHaveAttribute("data-height", "43");
    expect(container).toContainElement(mark);
  });
});
