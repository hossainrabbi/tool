import type { PointerEvent } from "react";

/** Put on a container: tells the `.spot` card under the pointer where the pointer is. */
export function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const card = (e.target as Element).closest<HTMLElement>(".spot");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - box.left}px`);
  card.style.setProperty("--my", `${e.clientY - box.top}px`);
}
