"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  ShieldCheck,
  Save,
  LockKeyhole,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import {
  getAdminProfile,
  updateAdminProfile,
  updateAdminPassword,
  type AdminProfile,
} from "@/src/modules/admin/services/adminSettingsService";

export default function AdminSettingsPage() {
  const { translations } = useI18n();
  const t = translations.adminSettings;

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getAdminProfile();
        setProfile(data);
        setFullName(data.full_name);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : t.loadProfileError
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, [t.loadProfileError]);

  async function handleProfileSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!fullName.trim()) {
      setError(t.nameRequired);
      return;
    }

    setIsSavingProfile(true);

    try {
      await updateAdminProfile(fullName);
      setProfile((current) =>
        current ? { ...current, full_name: fullName.trim() } : current
      );
      setMessage(t.profileUpdated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.updateProfileError
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError(t.passwordMinLength);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }

    setIsSavingPassword(true);

    try {
      await updateAdminPassword(password);
      setPassword("");
      setConfirmPassword("");
      setMessage(t.passwordUpdated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.updatePasswordError
      );
    } finally {
      setIsSavingPassword(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500";

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-gray-500">
        {t.loading}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
        {error || t.profileLoadFailed}
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {t.subtitle}
        </p>
      </div>

      {(message || error) && (
        <div
          className={`rounded-lg p-4 text-sm ${
            error
              ? "bg-red-50 text-red-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {error || message}
        </div>
      )}

      <form
        onSubmit={handleProfileSubmit}
        className="rounded-xl border border-gray-200 bg-white p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <UserRound size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">
              {t.myProfile}
            </h2>
            <p className="text-sm text-gray-500">
              {t.profileDescription}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-gray-700">
              {t.fullName}
            </span>
            <input
              required
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-gray-700">
              {t.email}
            </span>
            <input
              value={profile.email}
              readOnly
              className={`${inputClass} bg-gray-50 text-gray-500`}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-gray-700">
              {t.role}
            </span>
            <input
              value={t.generalAdmin}
              readOnly
              className={`${inputClass} bg-gray-50 text-gray-500`}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-gray-700">
              {t.accountStatus}
            </span>
            <input
              value={profile.is_active ? t.active : t.inactive}
              readOnly
              className={`${inputClass} bg-gray-50 text-gray-500`}
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={isSavingProfile}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={16} />
            {isSavingProfile ? t.saving : t.saveProfile}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-xl border border-gray-200 bg-white p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <ShieldCheck size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">
              {t.security}
            </h2>
            <p className="text-sm text-gray-500">
              {t.securityDescription}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-gray-700">
              {t.newPassword}
            </span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t.passwordPlaceholder}
              className={inputClass}
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-gray-700">
              {t.confirmPassword}
            </span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder={t.confirmPasswordPlaceholder}
              className={inputClass}
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={isSavingPassword}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <LockKeyhole size={16} />
            {isSavingPassword
              ? t.updating
              : t.changePassword}
          </button>
        </div>
      </form>
    </div>
  );
}
