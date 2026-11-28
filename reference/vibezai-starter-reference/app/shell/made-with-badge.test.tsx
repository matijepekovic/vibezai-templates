// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MADE_WITH } from "../made-with";
import { MadeWithBadge } from "./MadeWithBadge";

afterEach(cleanup);

describe("made with badge", () => {
  it("links to the platform in a new tab", () => {
    render(<MadeWithBadge />);

    const link = screen.getByRole("link", { name: MADE_WITH.label });

    expect(link.getAttribute("href")).toBe(MADE_WITH.href);
    expect(link.getAttribute("target")).toBe("_blank");
  });
});
