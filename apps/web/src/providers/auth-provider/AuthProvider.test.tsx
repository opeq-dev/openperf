import { afterEach, describe, expect, it, vi } from "bun:test";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { sessionQueryKey } from "@/libs/auth";
import { createTestProviders } from "@/testing";

import { AuthProvider } from "./AuthProvider";
import { useAuth } from "./useAuth";

const SignOutButton = () => {
  const { signOut, isSigningOut } = useAuth();

  return (
    <button onClick={() => void signOut()} type="button">
      {isSigningOut ? "Signing out" : "Sign out"}
    </button>
  );
};

const toUrl = (input: RequestInfo | URL) => (input instanceof Request ? input.url : String(input));
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("AuthProvider", () => {
  it("should show a loading state, sign out and redirect to root when signing out", async () => {
    const { queryClient, wrapper: TestWrapper } = createTestProviders();
    const fetchMock = vi.fn<(input: RequestInfo | URL) => Promise<Response>>(() =>
      Promise.resolve(Response.json({ success: true })),
    );
    globalThis.fetch = Object.assign(fetchMock, { preconnect: originalFetch.preconnect });

    queryClient.setQueryData(sessionQueryKey, {
      session: { id: "session-1" },
      user: { email: "test@example.com", id: "user-1", name: "Test" },
    });

    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const clear = vi.spyOn(queryClient, "clear");

    render(
      <TestWrapper>
        <AuthProvider>
          <SignOutButton />
        </AuthProvider>
      </TestWrapper>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(screen.getByLabelText("Loading")).toBeTruthy());
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(clear).toHaveBeenCalled();
    expect(fetchMock.mock.calls.map(([input]) => toUrl(input))).toContainEqual(
      expect.stringContaining("/api/auth/sign-out"),
    );
  });
});
