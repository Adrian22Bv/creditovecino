
"use client";

import { useI18n } from "@/src/shared/i18n";
import { StoreSettingsForm } from "@/src/modules/settings";

export default function SettingsPage() {
  const { translations } = useI18n();
  const t = translations.settings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{t.description}</p>
      </div>

      <StoreSettingsForm />
    </div>
  );
}
