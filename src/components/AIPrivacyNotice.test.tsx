// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { publicFetch } from "../lib/api";
import AIPrivacyNotice from "./AIPrivacyNotice";

vi.mock("../lib/api", () => ({ publicFetch: vi.fn() }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

it("shows the actual provider and a qualified no-training notice", async () => {
  vi.mocked(publicFetch).mockResolvedValue({ provider: "openrouter", model: "openai/gpt-4o", configured: true, no_training_routing: true });
  render(<AIPrivacyNotice />);
  expect(await screen.findByText(/Images are sent through OpenRouter/)).toBeTruthy();
  expect(screen.getByText(/Some data may still be retained/)).toBeTruthy();
  expect(screen.queryByText("Data handling details")).toBeNull();
  expect(screen.queryByText(/OpenRouter also records request metadata/)).toBeNull();
  const notice = screen.getByRole("complementary", { name: "AI processing and instructor privacy" });
  const dataPolicy = screen.getByRole("link", { name: "OpenRouter data policy" });
  const retentionPolicy = screen.getByRole("link", { name: "Retention policy" });
  expect(dataPolicy.getAttribute("href")).toBe("https://openrouter.ai/docs/guides/privacy/data-collection");
  expect(retentionPolicy.getAttribute("href")).toBe("https://openrouter.ai/docs/guides/features/zdr");
  expect(dataPolicy.parentElement).toBe(notice.lastElementChild);
  expect(retentionPolicy.parentElement).toBe(notice.lastElementChild);
  expect(notice.querySelector("details")).toBeNull();
  expect(screen.getByText("Your materials remain yours.")).toBeTruthy();
  expect(screen.getByText(/does not transfer any intellectual property rights you hold/)).toBeTruthy();
  expect(screen.getByText(/We do not claim ownership of your uploaded images, slides, or course materials/)).toBeTruthy();
});

it("reports account settings only when the administrator has confirmed them", async () => {
  vi.mocked(publicFetch).mockResolvedValue({ provider: "openrouter", model: "openai/gpt-4o", configured: true, no_training_routing: true, account_privacy_confirmed: true });
  render(<AIPrivacyNotice />);
  expect(await screen.findByText(/disabled for our account/)).toBeTruthy();
  expect(screen.getByText(/not a local-only tool/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "OpenRouter data policy" })).toBeTruthy();
});

it("does not make an OpenRouter promise for a Gemini deployment", async () => {
  vi.mocked(publicFetch).mockResolvedValue({ provider: "gemini", configured: true, no_training_routing: false });
  render(<AIPrivacyNotice />);
  expect(await screen.findByText(/no no-training assurance/)).toBeTruthy();
  expect(screen.queryByText("Data handling details")).toBeNull();
});

it("falls back to a cautious notice when settings are unavailable", async () => {
  vi.mocked(publicFetch).mockRejectedValue(new Error("offline"));
  render(<AIPrivacyNotice />);
  expect(await screen.findByText(/could not be confirmed/)).toBeTruthy();
  expect(screen.queryByText(/restrict AI routing/)).toBeNull();
  expect(screen.getByText("Your materials remain yours.")).toBeTruthy();
});
