// Keep deck context in the URL so returning still works after an editor reload.
export function deckEditorPath(flowchartId: string, deckId: string) {
  return `/editor/${encodeURIComponent(flowchartId)}?deck=${encodeURIComponent(deckId)}`;
}

export function deckReturnPath(search: string, flowchartId?: string) {
  const deckId = new URLSearchParams(search).get("deck");
  if (!deckId || !/^[a-zA-Z0-9_-]+$/.test(deckId)) return null;
  return `/decks/${deckId}${flowchartId ? `#diagram-${encodeURIComponent(flowchartId)}` : ""}`;
}
