
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getStoresData } from "../../services/storeService";
import { useStores } from "../../hooks/useStores";
import type { StoresData } from "../../types/store.types";

vi.mock("../../services/storeService", () => ({
  getStoresData: vi.fn(),
}));

const mockStoresData: StoresData = {
  stores: [],
  stats: {
    activeStores: 2,
    inactiveStores: 1,
    totalCustomers: 10,
  },
};

describe("useStores", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads stores successfully", async () => {
    vi.mocked(getStoresData).mockResolvedValue(mockStoresData);

    const { result } = renderHook(() => useStores());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockStoresData);
    expect(result.current.error).toBeNull();
  });

  it("sets an error when the initial load fails", async () => {
    vi.mocked(getStoresData).mockRejectedValue(
      new Error("Database error"),
    );

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.error).toBe("Database error");
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeNull();
  });

  it("uses the fallback error when the initial rejection is not an Error", async () => {
    vi.mocked(getStoresData).mockRejectedValue("Unexpected error");

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.error).toBe("STORES_LOAD_ERROR");
    });

    expect(result.current.isLoading).toBe(false);
  });

  it("refreshes stores successfully", async () => {
    vi.mocked(getStoresData)
      .mockResolvedValueOnce(mockStoresData)
      .mockResolvedValueOnce({
        ...mockStoresData,
        stats: {
          activeStores: 3,
          inactiveStores: 0,
          totalCustomers: 15,
        },
      });

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.refreshStores();
    });

    expect(result.current.data?.stats.activeStores).toBe(3);
    expect(result.current.data?.stats.totalCustomers).toBe(15);
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("sets an error when refreshing fails", async () => {
    vi.mocked(getStoresData)
      .mockResolvedValueOnce(mockStoresData)
      .mockRejectedValueOnce(new Error("Refresh failed"));

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.refreshStores();
    });

    expect(result.current.error).toBe("Refresh failed");
    expect(result.current.isLoading).toBe(false);
  });

  it("uses the fallback error when refreshing rejects with a non-Error", async () => {
    vi.mocked(getStoresData)
      .mockResolvedValueOnce(mockStoresData)
      .mockRejectedValueOnce("Unexpected error");

    const { result } = renderHook(() => useStores());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.refreshStores();
    });

    expect(result.current.error).toBe("STORES_LOAD_ERROR");
    expect(result.current.isLoading).toBe(false);
  });

  it("does not update state after unmounting during the initial load", async () => {
    let resolveRequest!: (value: StoresData) => void;

    vi.mocked(getStoresData).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const { unmount } = renderHook(() => useStores());

    unmount();

    await act(async () => {
      resolveRequest(mockStoresData);
      await Promise.resolve();
    });

    expect(getStoresData).toHaveBeenCalledTimes(1);
  });
});
