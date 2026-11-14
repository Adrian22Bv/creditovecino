import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@/src/shared/supabase/client";
import { getStoresData } from "../../services/storeService";

vi.mock("@/src/shared/supabase/client", () => ({
  createClient: vi.fn(),
}));

function createQuery(result: {
  data?: unknown;
  error?: { message: string } | null;
}) {
  const query: Record<string, any> = {};

  query.select = vi.fn(() => query);
  query.order = vi.fn(() => query);
  query.in = vi.fn(() => query);

  query.then = (resolve: (value: typeof result) => unknown) =>
    Promise.resolve(result).then(resolve);

  return query;
}

describe("StoreService", () => {
  const mockFrom = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(createClient).mockReturnValue({
      from: mockFrom,
    } as never);
  });

  it("returns stores with administrator names and customer counts", async () => {
    mockFrom
      .mockReturnValueOnce(
        createQuery({
          data: [
            {
              id: "store-1",
              owner_user_id: "user-1",
              name: "Bodega Los Olivos",
              type: "Bodega",
              ruc: "20999999991",
              is_active: true,
              created_at: "2026-01-01",
            },
          ],
        }),
      )
      .mockReturnValueOnce(
        createQuery({
          data: [{ id: "user-1", full_name: "Carlos Mendoza" }],
        }),
      )
      .mockReturnValueOnce(
        createQuery({
          data: [
            { store_id: "store-1" },
            { store_id: "store-1" },
          ],
        }),
      );

    const result = await getStoresData();

    expect(result.stores).toHaveLength(1);
    expect(result.stores[0]).toEqual({
      id: "store-1",
      ownerUserId: "user-1",
      name: "Bodega Los Olivos",
      type: "Bodega",
      ruc: "20999999991",
      isActive: true,
      administratorName: "Carlos Mendoza",
      customerCount: 2,
      createdAt: "2026-01-01",
    });

    expect(result.stats).toEqual({
      activeStores: 1,
      inactiveStores: 0,
      totalCustomers: 2,
    });
  });

  it("returns empty data when there are no stores", async () => {
    mockFrom.mockReturnValueOnce(
      createQuery({ data: [] }),
    );

    const result = await getStoresData();

    expect(result).toEqual({
      stores: [],
      stats: {
        activeStores: 0,
        inactiveStores: 0,
        totalCustomers: 0,
      },
    });
  });

  it("throws an error when a query fails", async () => {
    mockFrom.mockReturnValueOnce(
      createQuery({
        data: null,
        error: { message: "Database error" },
      }),
    );

    await expect(getStoresData()).rejects.toThrow("Database error");
  });
});
