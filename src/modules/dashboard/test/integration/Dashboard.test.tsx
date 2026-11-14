import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useDashboard } from "../../hooks/useDashboard";
import { getDashboardData } from "../../services/dashboardService";
import type { DashboardData } from "../../types/dashboard.types";

vi.mock("../../services/dashboardService", () => ({
  getDashboardData: vi.fn(),
}));

const mockDashboardData: DashboardData = {
  stats: {
    activeStores: 1,
    customers: 3,
    credits: 3,
    pending: 328.6,
  },
  recentOperations: [
    {
      id: "purchase-001",
      purchaseDate: "2026-10-25",
      storeName: "Bodega Los Olivos",
      customerName: "Carlos Mendoza",
      amount: 300,
      status: "pending",
    },
  ],
};

describe("useDashboard integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts loading and then returns dashboard data", async () => {
    vi.mocked(getDashboardData).mockResolvedValue(mockDashboardData);

    const { result } = renderHook(() => useDashboard());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockDashboardData);
    expect(result.current.error).toBeNull();
  });

  it("returns an error when dashboard data cannot be loaded", async () => {
    vi.mocked(getDashboardData).mockRejectedValue(
      new Error("Dashboard connection failed")
    );

    const { result } = renderHook(() => useDashboard());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe(
      "Dashboard connection failed"
    );
  });

  it("returns an empty dashboard when there are no records", async () => {
    vi.mocked(getDashboardData).mockResolvedValue({
      stats: {
        activeStores: 0,
        customers: 0,
        credits: 0,
        pending: 0,
      },
      recentOperations: [],
    });

    const { result } = renderHook(() => useDashboard());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.stats.activeStores).toBe(0);
    expect(result.current.data?.recentOperations).toEqual([]);
    expect(result.current.error).toBeNull();
  });
});
