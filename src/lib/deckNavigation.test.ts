import { expect, it } from "vitest";
import { deckEditorPath, deckReturnPath } from "./deckNavigation";

it("preserves the source deck in the editor URL and returns to its diagram", () => {
  expect(deckEditorPath("image-1", "deck-2")).toBe("/editor/image-1?deck=deck-2");
  expect(deckReturnPath("?deck=deck-2", "image-1")).toBe("/decks/deck-2#diagram-image-1");
});

it("does not invent a deck for standalone images or accept arbitrary destinations", () => {
  expect(deckReturnPath("", "image-1")).toBeNull();
  expect(deckReturnPath("?deck=https://example.com", "image-1")).toBeNull();
  expect(deckReturnPath("?deck=../other", "image-1")).toBeNull();
});
