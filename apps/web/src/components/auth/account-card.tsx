import type { ComponentProps, ReactNode, Ref } from "react";
import { Card, CardContent, CardDescription, CardHeader } from "@game-guild/ui/components/card";
import { cn } from "@/lib/utils";

export const accountLinkClassName =
  "inline-flex min-h-7 items-center rounded-sm text-guild-accent underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent";

type AccountCardProps = ComponentProps<"div"> & {
  screen: "sign-in" | "sign-up" | "forgot-password" | "reset-password" | "verify";
  heading: string;
  headingRef?: Ref<HTMLHeadingElement>;
  description?: ReactNode;
  footer?: ReactNode;
};

export function AccountCard({ screen, heading, headingRef, description, footer, children, className, ...props }: AccountCardProps) {
  return (
    <div className={cn("@container flex flex-col gap-2 sm:gap-6", className)} data-auth-screen={screen} {...props}>
      <Card className="gap-7 bg-guild-panel text-white ring-white/10 [--card-spacing:max(var(--card-min-inset),calc((100cqw_-_300px)/2))] [--card-min-inset:0.875rem] [@media(max-width:639px)_and_(max-height:640px)]:gap-3 [@media(max-width:639px)_and_(max-height:640px)]:[--card-min-inset:0.75rem]">
        <CardHeader className="min-w-0 gap-2 sm:text-center">
          <h1
            ref={headingRef}
            tabIndex={headingRef ? -1 : undefined}
            className="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight text-balance outline-none sm:text-3xl"
          >
            {heading}
          </h1>
          {description && (
            <CardDescription className="text-pretty text-zinc-300 [overflow-wrap:anywhere]">{description}</CardDescription>
          )}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
      {footer && <div className="text-center text-sm text-zinc-300">{footer}</div>}
    </div>
  );
}
