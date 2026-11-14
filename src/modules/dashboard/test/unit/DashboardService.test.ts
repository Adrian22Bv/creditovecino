import { describe, it, expect, vi, beforeEach } from "vitest";
import { getDashboardData } from "../../services/dashboardService";
import { createClient } from "@/src/shared/supabase/client";

vi.mock("@/src/shared/supabase/client", () => ({
  createClient: vi.fn(),
}));

function createQuery(result: {
  data?: unknown;
  count?: number | null;
  error?: { message: string } | null;
}) {
  const query: Record<string, any> = {};

  query.select = vi.fn(() => query);
  query.eq = vi.fn(() => query);
  query.order = vi.fn(() => query);
  query.limit = vi.fn(() => query);

  query.then = (
    resolve: (value: typeof result) => unknown,
    reject?: (reason: unknown) => unknown
  ) => Promise.resolve(result).then(resolve, reject);

  return query;
}

describe("getDashboardData", () => {
  const mockFrom = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(createClient).mockReturnValue({
      from: mockFrom,
    } as any);
  });

  it("returns dashboard statistics and recent operations", async () => {
    mockFrom
      .mockReturnValueOnce(createQuery({ count: 1 }))
      .mockReturnValueOnce(createQuery({ count: 3 }))
      .mockReturnValueOnce(createQuery({ count: 3 }))
      .mockReturnValueOnce(
        createQuery({
          data: [
            { capital: 300, interest: 10 },
            { capital: 18.6, interest: 0 },
          ],
        })
      )
      .mockReturnValueOnce(
        createQuery({
          data: [
            {
              id: "purchase-001",
              purchase_date: "2026-10-25",
              total: "300.00",
              status: "pending",
              customers: {
                full_name: "Carlos Mendoza",
                stores: {
                  name: "Bodega Los Olivos",
                },
              },
            },
          ],
        })
      );

    const result = await getDashboardData();

    expect(result.stats).toEqual({
      activeStores: 1,
      customers: 3,
      credits: 3,
      pending: 328.6,
    });

    expect(result.recentOperations).toEqual([
      {
        id: "purchase-001",
        purchaseDate: "2026-10-25",
        storeName: "Bodega Los Olivos",
        customerName: "Carlos Mendoza",
        amount: 300,
        status: "pending",
      },
    ]);

    expect(mockFrom).toHaveBeenCalledTimes(5);
  });

  it("returns zero values when tables have no records", async () => {
    mockFrom
      .mockReturnValueOnce(createQuery({ count: 0 }))
      .mockReturnValueOnce(createQuery({ count: 0 }))
      .mockReturnValueOnce(createQuery({ count: 0 }))
      .mockReturnValueOnce(createQuery({ data: [] }))
      .mockReturnValueOnce(createQuery({ data: [] }));

    const result = await getDashboardData();

    expect(result.stats).toEqual({
      activeStores: 0,
      customers: 0,
      credits: 0,
      pending: 0,
    });

    expect(result.recentOperations).toEqual([]);
  });

  it("throws an error when a Supabase query fails", async () => {
    mockFrom
      .mockReturnValueOnce(
        createQuery({
          count: null,
          error: { message: "Database connection failed" },
        })
      )
      .mockReturnValueOnce(createQuery({ count: 3 }))
      .mockReturnValueOnce(createQuery({ count: 3 }))
      .mockReturnValueOnce(createQuery({ data: [] }))
      .mockReturnValueOnce(createQuery({ data: [] }));

    await expect(getDashboardData()).rejects.toThrow(
      "Database connection failed"
    );
  });
});
