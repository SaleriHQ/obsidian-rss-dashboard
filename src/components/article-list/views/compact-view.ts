import type { FeedItem } from "../../../types/types";
import type { BaseViewContext, ViewDeps } from "./view-types";
import { renderCompactView as renderCompactViewImplementation } from "./compact-view-renderer";

export function renderCompactView(
  container: HTMLElement,
  articles: FeedItem[],
  ctx: BaseViewContext,
  deps: ViewDeps,
): void {
  renderCompactViewImplementation(container, articles, ctx, deps);
}
