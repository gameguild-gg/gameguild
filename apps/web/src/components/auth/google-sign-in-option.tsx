"use client";

import { useMemo, useRef, useState } from "react";
import { useAuth } from "@game-guild/client/react";
import { GoogleOneTap } from "@/components/google-one-tap";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { cn } from "@/lib/utils";

export function GoogleSignInOption({
  authenticated,
  locale,
  redirectTo,
  messages,
  signUpEmailDivider,
}: {
  authenticated: boolean;
  locale: string;
  redirectTo: string;
  signUpEmailDivider?: string;
  messages: {
    pending: string;
    rejected: string;
    unavailable: string;
    rateLimited: string;
  };
}) {
  const { signIn } = useAuth();
  const [state, setState] = useState<"pending" | "rejected" | "unavailable" | "rateLimited" | null>(null);
  const exchanging = useRef(false);
  const [buttonReady, setButtonReady] = useState(false);
  const isSignUp = signUpEmailDivider !== undefined;
  const buttonOptions = useMemo(() => isSignUp
    ? { text: "signup_with", locale } as const
    : { type: "icon", shape: "square", locale } as const, [isSignUp, locale]);

  async function exchangeCredential(idToken: string) {
    if (exchanging.current) return;
    exchanging.current = true;
    setState("pending");
    try {
      await signIn("google", { idToken, redirectTo });
      setState(null);
    } catch (error) {
      const status = error instanceof Error && "status" in error ? error.status : undefined;
      if (status === 429) setState("rateLimited");
      else setState(status === 400 || status === 401 || status === 403 ? "rejected" : "unavailable");
    } finally {
      exchanging.current = false;
    }
  }

  function handleCredential(credential: string) {
    void exchangeCredential(credential);
  }

  return (
    <>
      <GoogleOneTap
        authenticated={authenticated}
        enabled={buttonReady}
        locale={locale}
        onCredential={handleCredential}
      />
      <GoogleSignInButton
        className={isSignUp ? undefined : cn(
          "size-11 shrink-0 rounded-xl shadow-sm shadow-black/25 not-disabled:hover:shadow-md not-disabled:active:shadow-none motion-safe:active:translate-y-px transition-[background-color,box-shadow,translate] duration-150 motion-reduce:transition-none motion-reduce:active:not-aria-[haspopup]:translate-y-0",
          "items-center overflow-hidden focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sky-200 [&>div]:shrink-0 [&>div]:scale-110",
        )}
        options={buttonOptions}
        onCredential={handleCredential}
        onAvailabilityChange={setButtonReady}
      />
      {isSignUp && buttonReady && (
        <div className="mt-6 flex w-full items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-white/10" />
          <span>{signUpEmailDivider}</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>
      )}
      {state === "pending" && <p role="status" data-sign-in-provider className="order-last w-full text-center text-sm text-slate-300">{messages.pending}</p>}
      {state && state !== "pending" && <p role="alert" data-sign-in-provider className="order-last w-full text-center text-sm text-red-300">{messages[state]}</p>}
    </>
  );
}
