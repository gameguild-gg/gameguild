import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FieldError } from "@game-guild/ui/components/field";
import { TurnstileWidget } from "@/components/antibot/turnstile-widget";

export function AccountVerification({ action, onToken }: {
  action: "sign-up" | "forgot-password" | "reset-password";
  onToken: (token: string | null) => void;
}) {
  const locale = useLocale();
  const t = useTranslations();
  const [failed, setFailed] = useState(false);

  return (
    <>
      <TurnstileWidget
        id={`${action}-turnstile`}
        action={action}
        responsive
        appearance="adaptive"
        theme="dark"
        language={locale.toLowerCase()}
        accessibleLabel={t("signIn.passwordForm.verification")}
        compactLabel={t("signIn.verificationProtection")}
        onToken={(token) => {
          onToken(token);
          if (token) setFailed(false);
        }}
        onError={() => setFailed(true)}
      />
      {failed && <FieldError className="text-red-300">{t("accountForm.verificationFailed")}</FieldError>}
    </>
  );
}
