import { beforeEach, describe, expect, it, vi } from "vitest";

const { createClientMock, redirectMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  redirectMock: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

import { redirect } from "next/navigation";
import { requireAdminRole } from "@/lib/supabase/permissions";

describe("dashboard authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows an admin role", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    createClientMock.mockResolvedValue({ rpc });

    await expect(requireAdminRole()).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("is_admin");
  });

  it("redirects when the session has no admin role", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    createClientMock.mockResolvedValue({ rpc });

    await expect(requireAdminRole()).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard/pedidos",
    );
    expect(redirect).toHaveBeenCalledWith("/dashboard/pedidos");
  });
});
