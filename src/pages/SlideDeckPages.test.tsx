// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axe from "axe-core";
import SlideDeckUploadPage from "./SlideDeckUploadPage";
import SlideDeckResultsPage from "./SlideDeckResultsPage";
import { apiFetch, apiUpload } from "../lib/api";
import type { DeckResult } from "../services/slideDecks";

vi.mock("../lib/api", () => ({ apiFetch: vi.fn(), apiUpload: vi.fn(), publicFetch: vi.fn().mockResolvedValue(null) }));
const fetchMock = vi.mocked(apiFetch);
const uploadMock = vi.mocked(apiUpload);

function renderPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/decks/new" element={<SlideDeckUploadPage />} />
        <Route path="/decks/:deckId" element={<SlideDeckResultsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

const result: DeckResult = {
  id: "deck",
  filename: "lecture.pdf",
  page_count: 2,
  job_status: "done",
  error: null,
  pages: [
    { status: "done", count: 1 },
    { status: "done", count: 0 },
  ],
  items: [
    {
      id: "item",
      title: "Example",
      kind: "flowchart",
      page_number: 1,
      position: 1,
      status: "awaiting_description",
      error: null,
      public_path: null,
      flowchart_id: "graph",
      graph: {
        nodes: [
          {
            id: "a",
            label: "Start",
            shape: "rectangle",
            coordinates: [
              [0, 0],
              [100, 50],
            ],
          },
        ],
        edges: [],
      },
    },
  ],
};

beforeEach(() => {
  vi.resetAllMocks();
});
afterEach(cleanup);

describe("slide deck screens", () => {
  it("shows the crop editor even when another slide failed detection", async () => {
    fetchMock.mockImplementation(async path => path.endsWith("/image")
      ? { image_data_url: "data:image/png;base64,eA==" }
      : { ...result, phase: "detect", pages: [result.pages[0], { status: "failed", error: "Invalid coordinates" }],
          items: [{ ...result.items[0], status: "review", flowchart_id: null, graph: null }] });
    renderPage("/decks/deck");
    await screen.findByRole("heading", { name: "Review diagram crops" });
    expect(await screen.findByRole("button", { name: /Move diagram 1/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Retry failed items" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    await screen.findByRole("img", { name: /Full slide 2/ });
    expect(screen.getByRole("button", { name: "Retry this slide" })).toBeTruthy();
  });

  it("uploads PowerPoint and announces conversion before showing crops", async () => {
    fetchMock.mockImplementation(async (path) => path === "/decks" ? [] : {
      ...result, filename: "biology.pptx", source_type: "pptx", conversion_status: "converting",
      job_status: "running", phase: "detect", items: [], pages: [{ status: "pending" }],
    });
    uploadMock.mockResolvedValue({ id: "deck" });
    renderPage("/decks/new");
    const input = screen.getByLabelText("PDF or PowerPoint slide deck");
    expect(input.getAttribute("accept")).toContain(".pptx");
    fireEvent.change(input, { target: { files: [new File(["test"], "biology.pptx")] } });
    fireEvent.click(screen.getByRole("button", { name: "Extract diagrams" }));
    await screen.findByText("Converting PowerPoint to PDF. Diagram detection will start automatically.");
    expect(screen.queryByText("Review diagram crops")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Slide 1" })).toBeNull();
    expect(uploadMock).toHaveBeenCalledTimes(1);
  });

  it("shows a conversion failure and lets the user retry", async () => {
    fetchMock.mockResolvedValue({ ...result, source_type: "pptx", conversion_status: "failed",
      job_status: "failed", phase: "detect", items: [], error: "PowerPoint conversion timed out." });
    renderPage("/decks/deck");
    await screen.findByText("PowerPoint conversion timed out.");
    fireEvent.click(screen.getByRole("button", { name: "Retry failed items" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/decks/deck/retry", { method: "POST" }));
  });

  it("validates and uploads a PDF, then navigates to results", async () => {
    fetchMock.mockImplementation(async (path) =>
      path === "/decks" ? [] : { ...result, items: [] },
    );
    uploadMock.mockResolvedValue({ id: "deck" });
    renderPage("/decks/new");
    fireEvent.click(screen.getByRole("button", { name: "Extract diagrams" }));
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Choose a PDF or PPTX slide deck.",
    );
    fireEvent.change(screen.getByLabelText("PDF or PowerPoint slide deck"), {
      target: {
        files: [
          new File(["%PDF-example"], "lecture.pdf", {
            type: "application/pdf",
          }),
        ],
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Extract diagrams" }));
    await screen.findByRole("heading", { name: "lecture.pdf" });
    expect(uploadMock).toHaveBeenCalledTimes(1);
    expect(uploadMock.mock.calls[0][1].get("file")).toBeInstanceOf(File);
  });

  it("restores focus to the reviewed diagram after returning to a deck", async () => {
    const scrollIntoView = vi.fn();
    const original = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    try {
      fetchMock.mockImplementation(async (path) => path.endsWith("/image")
        ? { image_data_url: "data:image/png;base64,eA==" }
        : { ...result, items: [{ ...result.items[0], status: "ready", public_path: "/p/abc" }] });
      renderPage("/decks/deck#diagram-graph");
      await screen.findByRole("link", { name: "Review and edit" });
      expect(scrollIntoView).toHaveBeenCalledWith({ block: "center" });
      expect(document.activeElement?.id).toBe("diagram-graph");
    } finally {
      HTMLElement.prototype.scrollIntoView = original;
    }
  });

  it("shows saved descriptions beside the image without browser finalization", async () => {
    fetchMock.mockImplementation(async (path) => {
      if (path.endsWith("/image"))
        return { image_data_url: "data:image/png;base64,eA==" };
      return {
            ...result,
            items: [
              {
                ...result.items[0],
                status: "ready",
                graph: null,
                public_path: "/p/abc",
                short_alt: "Antibodies bind antigens.",
                summary: "Antibodies bind antigens on the plate.\n\n## Transcribed text\n\nAntibodies",
              },
            ],
          };
    });
    renderPage("/decks/deck");
    const link = await screen.findByRole("link", {
      name: "Open description (new tab)",
    });
    expect(link.getAttribute("href")).toBe("/p/abc");
    expect(screen.getByRole("link", { name: "Review and edit" }).getAttribute("href")).toBe("/editor/graph?deck=deck");
    expect(screen.getByText("No diagrams detected.")).toBeTruthy();
    expect(
      fetchMock.mock.calls.filter(([path]) => path.endsWith("/finalize")),
    ).toHaveLength(0);
    expect(screen.getByText("Antibodies bind antigens.")).toBeTruthy();
    expect(screen.getByText("Antibodies bind antigens on the plate.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Transcribed text" })).toBeTruthy();
  });

  it("shows network errors with a reload action instead of an endless spinner", async () => {
    fetchMock.mockRejectedValue(new Error("Server unavailable"));
    renderPage("/decks/deck");
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      expect.stringContaining("Server unavailable"),
    );
    expect(screen.getByRole("button", { name: "Reload results" })).toBeTruthy();
  });

  it("shows a manual crop even when detection found nothing on that slide", async () => {
    fetchMock.mockImplementation(async path => path.endsWith("/image")
      ? { image_data_url: "data:image/png;base64,eA==" }
      : { ...result, page_count: 1, pages: [{ status: "done", count: 0 }],
          items: [{ ...result.items[0], kind: "manual", status: "ready", public_path: "/p/manual" }] });
    renderPage("/decks/deck");
    await screen.findByRole("link", { name: "Open description (new tab)" });
    expect(screen.queryByText("No diagrams detected.")).toBeNull();
  });

  it("has labelled controls and no detectable accessibility violations on upload", async () => {
    fetchMock.mockResolvedValue([]);
    const { container } = renderPage("/decks/new");
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const report = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(report.violations).toEqual([]);
  });
});
