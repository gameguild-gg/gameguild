import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Checkbox } from "@game-guild/ui/components/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@game-guild/ui/components/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@game-guild/ui/components/dropdown-menu";
import {
  RadioGroup,
  RadioGroupItem,
} from "@game-guild/ui/components/radio-group";
import { Tabs, TabsList, TabsTrigger } from "@game-guild/ui/components/tabs";

/**
 * The app styles component states with the attributes Base UI 1.9 emits
 * (`has-data-checked:` on radios/checkboxes, `group-data-panel-open` on
 * collapsibles, `data-popup-open:` on menu triggers, `data-active:` on tabs).
 * Base UI does not emit the Radix-era `data-state`, so these tests pin the
 * attributes on the real UI-library wrappers: a library upgrade that renames
 * an attribute must fail here instead of silently unstyling the UI.
 */
describe("base UI state attributes", () => {
  it("marks the checked radio with data-checked and no data-state", () => {
    render(
      <RadioGroup aria-label="Contract radios" defaultValue="one">
        <RadioGroupItem value="one" aria-label="One" />
        <RadioGroupItem value="two" aria-label="Two" />
      </RadioGroup>,
    );

    const one = screen.getByRole("radio", { name: "One" });
    const two = screen.getByRole("radio", { name: "Two" });

    expect(one).toHaveAttribute("data-checked");
    expect(one).not.toHaveAttribute("data-state");
    expect(two).not.toHaveAttribute("data-checked");
  });

  it("marks the checked checkbox with data-checked and no data-state", () => {
    render(
      <>
        <Checkbox aria-label="Checked contract checkbox" defaultChecked />
        <Checkbox aria-label="Unchecked contract checkbox" />
      </>,
    );

    const checked = screen.getByRole("checkbox", {
      name: "Checked contract checkbox",
    });
    const unchecked = screen.getByRole("checkbox", {
      name: "Unchecked contract checkbox",
    });

    expect(checked).toHaveAttribute("data-checked");
    expect(checked).not.toHaveAttribute("data-state");
    expect(unchecked).not.toHaveAttribute("data-checked");
    expect(unchecked).not.toHaveAttribute("data-state");
  });

  it("puts data-panel-open on the collapsible trigger only while open", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible>
        <CollapsibleTrigger aria-label="Contract collapsible">
          Toggle
        </CollapsibleTrigger>
        <CollapsibleContent>Panel</CollapsibleContent>
      </Collapsible>,
    );

    const trigger = screen.getByRole("button", { name: "Contract collapsible" });
    expect(trigger).not.toHaveAttribute("data-panel-open");

    await user.click(trigger);

    expect(trigger).toHaveAttribute("data-panel-open");
    expect(trigger).not.toHaveAttribute("data-state");
  });

  it("puts data-popup-open on the menu trigger while the menu is open", async () => {
    // Base UI's menu cancels a synthetic mouse open on mouseup because jsdom
    // reports no element bounds, so activate the trigger with the keyboard;
    // the pinned attribute is the same runtime `data-popup-open` a click sets.
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Contract menu">Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Contract menu" });
    expect(trigger).not.toHaveAttribute("data-popup-open");

    await user.tab();
    await user.keyboard("{Enter}");

    expect(trigger).toHaveAttribute("data-popup-open");
    expect(trigger).not.toHaveAttribute("data-state");
  });

  it("marks the selected tab with data-active and no data-state", () => {
    render(
      <Tabs defaultValue="one">
        <TabsList aria-label="Contract tabs">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    const one = screen.getByRole("tab", { name: "One" });
    const two = screen.getByRole("tab", { name: "Two" });

    expect(one).toHaveAttribute("data-active");
    expect(one).not.toHaveAttribute("data-state");
    expect(two).not.toHaveAttribute("data-active");
  });
});
