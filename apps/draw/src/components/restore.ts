import { exportToCanvas, restoreElements } from "@excalidraw/excalidraw";
import type {
  ExcalidrawElement,
  ExcalidrawTextElement,
} from "@excalidraw/excalidraw/element/types";

const isLiveText = (el: ExcalidrawElement): el is ExcalidrawTextElement =>
  el.type === "text" && !el.isDeleted;

/**
 * Prepare stored elements for the editor, sizing text with its real font.
 * Excalidraw clips text to the element's width, and it neither waits for fonts
 * before measuring nor measures again once they load. Elements that match
 * `local` are returned as the local object, which keeps its cached drawing.
 */
export async function restoreMeasured(
  elements: readonly ExcalidrawElement[],
  local: readonly ExcalidrawElement[] = []
) {
  const localById = new Map(local.map((el) => [el.id, el]));
  const unchanged = (el: ExcalidrawElement) => {
    const mine = localById.get(el.id);
    return mine?.version === el.version && mine.versionNonce === el.versionNonce
      ? mine
      : undefined;
  };

  const text = elements.filter((el) => isLiveText(el) && !unchanged(el));
  if (text.length) {
    // Exporting is the only public call that loads Excalidraw's own fonts.
    await exportToCanvas({
      elements: text as ExcalidrawTextElement[],
      files: null,
      getDimensions: () => ({ height: 1, width: 1 }),
    });
  }
  return restoreElements(elements, null, {
    // Excalidraw ignores refreshDimensions unless repairBindings is on.
    refreshDimensions: true,
    repairBindings: true,
  }).map((el) => unchanged(el) ?? el);
}
