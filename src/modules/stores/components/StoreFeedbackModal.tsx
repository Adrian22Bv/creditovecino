"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

interface StoreFeedbackModalProps {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}

export default function StoreFeedbackModal({
  type,
  message,
  onClose,
}: StoreFeedbackModalProps) {
  const { translations } = useI18n();
  const t = translations.stores;
  const isSuccess = type === "success";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
      >
        <div className="flex flex-col items-center text-center">
          {isSuccess ? (
            <CheckCircle2 size={48} className="text-success" />
          ) : (
            <AlertCircle size={48} className="text-danger" />
          )}

          <h2 className="mt-4 text-xl font-bold text-text">
            {isSuccess ? t.successTitle : t.errorTitle}
          </h2>

          <p className="mt-2 text-sm text-secondary">{message}</p>

          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="mt-6 w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            {t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
