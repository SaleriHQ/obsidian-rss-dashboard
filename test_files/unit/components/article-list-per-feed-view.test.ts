import { describe, it, expect } from "vitest";
import { buildArticle, createArticleListHarness } from "./article-list-harness";

describe("ArticleList per-feed view style", () => {
  it("renders the per-feed view style when one is supplied", () => {
    const { container, list, cleanup } = createArticleListHarness({
      settings: { viewStyle: "card" },
      viewStyle: "list",
      articles: [buildArticle({ guid: "a1" })],
    });

    try {
      list.render();
      const listEl = container.querySelector(".rss-dashboard-articles-list");
      expect(listEl?.className).toContain("rss-dashboard-list-view");
      expect(listEl?.className).not.toContain("rss-dashboard-card-view");
    } finally {
      cleanup();
    }
  });

  it("falls back to the global view style when no override is supplied", () => {
    const { container, list, cleanup } = createArticleListHarness({
      settings: { viewStyle: "card" },
    });

    try {
      list.render();
      const listEl = container.querySelector(".rss-dashboard-articles-list");
      expect(listEl?.className).toContain("rss-dashboard-card-view");
    } finally {
      cleanup();
    }
  });
});
