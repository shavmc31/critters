import { afterEach, describe, expect, test } from "bun:test";

import { cleanup, render, screen } from "@testing-library/react";

import { Critter } from "./critter";

afterEach(() => {
  cleanup();
});

describe("Critter", () => {
  test("a running agent boxes", () => {
    render(
      <Critter
        agent={{ id: "agent-1", name: "researcher", status: "running" }}
        index={0}
      />,
    );

    expect(screen.getByText("researcher")).toBeTruthy();
    expect(screen.getByText("Boxing · worker running")).toBeTruthy();
    expect(screen.getByText("POW!")).toBeTruthy();
  });

  test("a stopped agent is knocked down", () => {
    render(
      <Critter
        agent={{ id: "agent-2", name: "writer", status: "stopped" }}
        index={1}
      />,
    );

    expect(screen.getByText("writer")).toBeTruthy();
    expect(screen.getByText("Knocked down · worker stopped")).toBeTruthy();
    expect(screen.getByText("★ ★")).toBeTruthy();
  });
});
