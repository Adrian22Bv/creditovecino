import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { getStoresData } from "../../services/storeService";
import { useStores } from "../../hooks/useStores";

vi.mock("../../services/storeService", () => ({
  getStoresData: vi.fn(),
}));

describe("useStores", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads stores successfully", async () => {
    vi.mocked(getStoresData).mockResolvedValue({
      stores: [
        {
          id: "store-1",
          ownerUserId: "user-1",
          name: "Bodega Los Olivos",
          type: "Bodega",
          ruc: "20999999991",
          isActive: true,
          administratorName: "Carlos Mendoza",
          customerCount: 3,
          createdAt: "2026-01-01",
        },
      ],
      stats: {
        activeStores: 1,
        inactiveStores: 0,
        totalCustomers: 3,
      },
    });

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.stores).toHaveLength(1);
    expect(result.current.data?.stats.activeStores).toBe(1);
    expect(result.current.error).toBeNull();
  });

  it("handles loading errors", async () => {
    vi.mocked(getStoresData).mockRejectedValue(
      new Error("Database error"),
    );

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe("Database error");
  });

  it("returns empty data when there are no stores", async () => {
    vi.mocked(getStoresData).mockResolvedValue({
      stores: [],
      stats: {
        activeStores: 0,
        inactiveStores: 0,
        totalCustomers: 0,
      },
    });

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.stores).toEqual([]);
    expect(result.current.data?.stats.totalCustomers).toBe(0);
  });
});
