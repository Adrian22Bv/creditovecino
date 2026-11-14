"use client";

import { Eye, Pencil, Power } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { StoreListItem } from "../types/store.types";
import StoreStatusBadge from "./StoreStatusBadge";

interface StoresTableProps {
  stores: StoreListItem[];
  onView: (store: StoreListItem) => void;
  onEdit: (store: StoreListItem) => void;
  onToggleStatus: (store: StoreListItem) => void;
}

export default function StoresTable({
  stores,
  onView,
  onEdit,
  onToggleStatus,
}: StoresTableProps) {
  const { translations } = useI18n();
  const t = translations.stores.table;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-table-header text-secondary">
            <th className="px-4 py-3 font-semibold">{t.id}</th>
            <th className="px-4 py-3 font-semibold">{t.store}</th>
            <th className="px-4 py-3 font-semibold">{t.type}</th>
            <th className="px-4 py-3 font-semibold">{t.ruc}</th>
            <th className="px-4 py-3 font-semibold">{t.administrator}</th>
            <th className="px-4 py-3 font-semibold">{t.customers}</th>
            <th className="px-4 py-3 font-semibold">{t.status}</th>
            <th className="px-4 py-3 font-semibold">{t.actions}</th>
          </tr>
        </thead>

        <tbody>
          {stores.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-secondary">
                {t.empty}
              </td>
            </tr>
          ) : (
            stores.map((store) => (
              <tr
                key={store.id}
                className="border-b border-border last:border-0 hover:bg-background/60"
              >
                <td className="px-4 py-3 font-medium text-secondary">
                  {store.id.slice(0, 8).toUpperCase()}
                </td>

                <td className="px-4 py-3 font-semibold text-text">
                  {store.name}
                </td>

                <td className="px-4 py-3 text-secondary">
                  {store.type}
                </td>

                <td className="px-4 py-3 text-secondary">{store.ruc}</td>

                <td className="px-4 py-3 text-secondary">
                  {store.administratorName}
                </td>

                <td className="px-4 py-3 text-text">
                  {store.customerCount}
                </td>

                <td className="px-4 py-3">
                  <StoreStatusBadge isActive={store.isActive} />
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView(store)}
                      title={t.view}
                      aria-label={`${t.view}: ${store.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-primary/10 hover:text-primary-dark"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(store)}
                      title={t.edit}
                      aria-label={`${t.edit}: ${store.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-primary/10 hover:text-primary-dark"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(store)}
                      title={store.isActive ? t.deactivate : t.activate}
                      aria-label={`${store.isActive ? t.deactivate : t.activate}: ${store.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-danger/10 hover:text-danger"
                    >
                      <Power size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}