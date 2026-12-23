// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ClickTracker from "@/components/ClickTracker";

afterEach(() => {
  cleanup();
  delete window.gtag;
});

describe("ClickTracker", () => {
  it("sends the data-track event for a click inside a tracked element", () => {
    window.gtag = vi.fn();
    render(
      <>
        <ClickTracker />
        <a href="#email" data-track="email_click">
          <svg aria-label="Email" role="img" />
        </a>
        <a href="#other">Other</a>
      </>,
    );
    fireEvent.click(screen.getByRole("img"));
    fireEvent.click(screen.getByText("Other"));
    expect(window.gtag).toHaveBeenCalledTimes(1);
    expect(window.gtag).toHaveBeenCalledWith("event", "email_click", undefined);
  });
});
