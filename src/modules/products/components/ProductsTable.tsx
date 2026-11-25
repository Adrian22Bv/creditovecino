
"use client";

import { Eye, Pencil, Power, Package, Trash2 } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { Product } from "../types/product.types";
import ProductStatusBadge from "./ProductStatusBadge";

interface ProductsTableProps {
  products: Product[];
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export default function ProductsTable({
  products,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: ProductsTableProps) {
  const { translations } = useI18n();
  const t = translations.products.table;

  const formatPrice = (price: number) => `S/ ${price.toFixed(2)}`;

  const purchaseModeLabel = (mode: Product["purchase_mode"]) => {
    switch (mode) {
      case "cash":
        return t.cash;
      case "credit":
        return t.credit;
      case "both":
        return t.both;
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[950px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-table-header text-secondary">
            <th className="px-4 py-3 font-semibold">{t.product}</th>
            <th className="px-4 py-3 font-semibold">{t.category}</th>
            <th className="px-4 py-3 font-semibold">{t.brand}</th>
            <th className="px-4 py-3 font-semibold">{t.cashPrice}</th>
            <th className="px-4 py-3 font-semibold">{t.creditPrice}</th>
            <th className="px-4 py-3 font-semibold">{t.purchaseMode}</th>
            <th className="px-4 py-3 font-semibold">{t.status}</th>
            <th className="px-4 py-3 font-semibold">{t.actions}</th>
          </tr>
        </thead>

        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-secondary">
                {t.empty}
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr
                key={product.id}
                className="border-b border-border last:border-0 hover:bg-background/60"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="size-11 shrink-0 rounded-lg border border-border object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Package size={20} />
                      </div>
                    )}

                    <span className="font-semibold text-text">
                      {product.name}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-3 text-secondary">
                  {product.category || "—"}
                </td>

                <td className="px-4 py-3 text-secondary">
                  {product.brand || "—"}
                </td>

                <td className="px-4 py-3 text-text">
                  {formatPrice(product.cash_price)}
                </td>

                <td className="px-4 py-3 text-text">
                  {formatPrice(product.list_price)}
                </td>

                <td className="px-4 py-3 text-secondary">
                  {purchaseModeLabel(product.purchase_mode)}
                </td>

                <td className="px-4 py-3">
                  <ProductStatusBadge isActive={product.is_active} />
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView(product)}
                      title={t.view}
                      aria-label={`${t.view}: ${product.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-primary/10 hover:text-primary-dark"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      title={t.edit}
                      aria-label={`${t.edit}: ${product.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-primary/10 hover:text-primary-dark"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(product)}
                      title={product.is_active ? t.deactivate : t.activate}
                      aria-label={`${product.is_active ? t.deactivate : t.activate}: ${product.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-danger/10 hover:text-danger"
                    >
                      <Power size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      title="Eliminar producto"
                      aria-label={`Eliminar: ${product.name}`}
                      className="rounded-md p-2 text-secondary transition hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 size={17} />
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
