import { setTooltip } from "obsidian";
import type { FeedItem } from "../../../types/types";
import { formatArticleDate } from "../../../utils/platform-utils";
import {
  getPubDateMs,
  resolveDisplayDate,
} from "../../../services/feed-parser/feed-retention";
import type { BaseViewContext, ViewDeps } from "./view-types";

function getCompactArticleClasses(
  article: FeedItem,
  selectedArticle: FeedItem | null,
): string {
  return (
    "rss-dashboard-article-item rss-dashboard-compact-article" +
    (selectedArticle &&
    article.guid === selectedArticle.guid &&
    article.feedUrl === selectedArticle.feedUrl
      ? " active"
      : "") +
    (article.read ? " read" : " unread") +
    (article.starred ? " starred" : " unstarred") +
    (article.saved ? " saved" : "") +
    (article.mediaType === "video" ? " video" : "") +
    (article.mediaType === "podcast" ? " podcast" : "")
  );
}

function renderCompactArticle(
  container: HTMLElement,
  article: FeedItem,
  ctx: BaseViewContext,
  deps: ViewDeps,
): void {
  const articleEl = container.createDiv({
    cls: getCompactArticleClasses(article, ctx.selectedArticle),
    attr: {
      id: `article-${article.guid}`,
      "data-feed-url": article.feedUrl,
    },
  });

  if (ctx.showFeedSource) {
    const sourceEl = articleEl.createDiv("rss-dashboard-compact-source");
    deps.renderFeedIcon(sourceEl, article.feedUrl, article.mediaType);
    const sourceSpan = sourceEl.createSpan("rss-dashboard-compact-source-name");
    sourceSpan.setText(article.feedTitle);
    setTooltip(sourceSpan, article.feedTitle);
  }

  const titleEl = articleEl.createDiv({
    cls: "rss-dashboard-article-title rss-dashboard-compact-title",
  });
  if (ctx.highlightService && ctx.settings.highlights.highlightInTitles) {
    ctx.highlightService.setHighlightedText(titleEl, article.title);
  } else {
    titleEl.textContent = article.title;
  }
  titleEl.dataset.articleTitle = article.title;
  deps.scheduleMathRendering?.(titleEl);

  const displayDate = resolveDisplayDate(
    article,
    ctx.settings.useFirstSeenDateFallback,
  );
  const dateInfo = formatArticleDate(
    displayDate,
    ctx.settings.display.articleDateStyle ?? "relative",
    {
      isFirstSeenFallback: getPubDateMs(article.pubDate) <= 0 && !!displayDate,
    },
  );
  const dateEl = articleEl.createDiv("rss-dashboard-compact-date");
  dateEl.textContent = dateInfo.text;
  setTooltip(dateEl, dateInfo.title);

  articleEl.addEventListener("click", () => {
    ctx.callbacks.onArticleClick(article);
  });
  articleEl.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    deps.showArticleContextMenu(e, article);
  });
}

export function renderCompactView(
  container: HTMLElement,
  articles: FeedItem[],
  ctx: BaseViewContext,
  deps: ViewDeps,
): void {
  for (const article of articles) {
    renderCompactArticle(container, article, ctx, deps);
  }
}
