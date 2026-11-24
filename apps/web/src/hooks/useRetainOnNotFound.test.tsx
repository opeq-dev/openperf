import { afterEach, describe, expect, it, vi } from "bun:test";

import { render, screen } from "@testing-library/react";
import { Component, type ReactNode } from "react";

import { createTestProviders } from "@/testing";

import { useRetainOnNotFound } from "./useRetainOnNotFound";

interface Detail {
  name: string;
}

interface ViewProps {
  entity: string;
  fetchDetail: (key: string) => Promise<Detail>;
  range: string;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? <p>failed</p> : this.props.children;
  }
}

const View = ({ entity, range, fetchDetail }: ViewProps) => {
  const { data, missing } = useRetainOnNotFound({
    entity: [entity],
    options: {
      queryKey: ["detail", entity, range],
      queryFn: () => fetchDetail(`${entity}:${range}`),
    },
  });

  return <p>{data ? `${data.name}${missing ? " (missing)" : ""}` : "loading"}</p>;
};

const notFound = { code: "HTTP_404", message: "missing" };

const renderView = (fetchDetail: ViewProps["fetchDetail"]) => {
  const { wrapper } = createTestProviders();
  const view = (entity: string, range: string) => (
    <Boundary>
      <View entity={entity} fetchDetail={fetchDetail} range={range} />
    </Boundary>
  );
  const rendered = render(view("checkout", "1h"), { wrapper });
  return { show: (entity: string, range: string) => rendered.rerender(view(entity, range)) };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useRetainOnNotFound", () => {
  it("should keep the loaded entity and mark it missing when a new window has no data", async () => {
    const { show } = renderView((key) =>
      key === "checkout:1h" ? Promise.resolve({ name: "checkout" }) : Promise.reject(notFound),
    );
    await screen.findByText("checkout");
    show("checkout", "24h");
    expect(await screen.findByText("checkout (missing)")).toBeTruthy();
  });

  it.each([
    {
      name: "an entity that was never loaded is not found",
      fetchDetail: (key: string) =>
        key === "checkout:1h" ? Promise.resolve({ name: "checkout" }) : Promise.reject(notFound),
      next: { entity: "cart", range: "1h" },
    },
    {
      name: "the request fails for another reason",
      fetchDetail: (key: string) =>
        key === "checkout:1h"
          ? Promise.resolve({ name: "checkout" })
          : Promise.reject({ code: "HTTP_500", message: "boom" }),
      next: { entity: "checkout", range: "24h" },
    },
  ])("should throw to the error boundary when $name", async ({ fetchDetail, next }) => {
    vi.spyOn(console, "error").mockReturnValue(undefined);
    const { show } = renderView(fetchDetail);
    await screen.findByText("checkout");
    show(next.entity, next.range);
    expect(await screen.findByText("failed")).toBeTruthy();
  });
});
