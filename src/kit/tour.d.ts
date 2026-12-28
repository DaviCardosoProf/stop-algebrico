export type GuideAction = { label: string; run: () => void };
export function openGuide(
  guide: typeof import("./guide.json"),
  folder: string,
  close: () => void,
  action?: GuideAction,
): () => void;
