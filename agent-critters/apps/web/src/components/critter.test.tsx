import { afterEach, describe, expect, test } from "bun:test";

import { cleanup, render, screen } from "@testing-library/react";

import { Critter } from "./critter";

afterEach(() => {
  cleanup();
});

describe("Critter", () => {
  test("a working agent runs on a wheel", () => {
    render(
      <Critter
        agent={{ id: "agent-1", name: "researcher", status: "running" }}
        index={0}
      />,
    );

    expect(screen.getByText("researcher")).toBeTruthy();
    expect(screen.getByText("Running on wheel · worker running")).toBeTruthy();
    expect(screen.getByText(">>")).toBeTruthy();
  });

  test("a stopped agent sleeps at the bottom", () => {
    render(
      <Critter
        agent={{ id: "agent-2", name: "writer", status: "stopped" }}
        index={1}
      />,
    );

    expect(screen.getByText("writer")).toBeTruthy();
    expect(screen.getByText("Sleeping at the bottom · worker stopped")).toBeTruthy();
    expect(screen.getByText("Z z")).toBeTruthy();
  });
});
