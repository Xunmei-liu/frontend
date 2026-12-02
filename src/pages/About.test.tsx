// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import About from "./About";

vi.mock("../lib/api", () => ({ publicFetch: vi.fn().mockResolvedValue({ provider: "openrouter", model: "openai/gpt-4o", configured: true, no_training_routing: true, account_privacy_confirmed: true }) }));
afterEach(cleanup);

it("presents the project and privacy information without requiring sign-in", async () => {
  render(<About />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("About Complex-Image-Accessibility");
  expect(screen.getByRole("heading", { name: "How it works" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Your materials and privacy" })).toBeTruthy();
  expect(await screen.findByText(/disabled for our account/)).toBeTruthy();
  expect(screen.getByText(/does not generate tactile/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "OpenRouter data policy" }).getAttribute("href")).toContain("openrouter.ai/docs/");
});
