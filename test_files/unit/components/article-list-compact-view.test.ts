import { describe, it, expect } from "vitest";
import { buildArticle, createArticleListHarness } from "./article-list-harness";

describe("ArticleList compact view", () => {
  it("renders each article as one dense row with source, title and date", () => {
    const { container, list, cleanup } = createArticleListHarness({
      settings: { viewStyle: "compact" },
      articles: [
        buildArticle({
          guid: "a1",
          title: "A long title that should be truncated",
          feedTitle: "Example Feed",
        }),
      ],
    });

    try {
      list.render();

      const listEl = container.querySelector(".rss-dashboard-articles-list");
      expect(listEl?.className).toContain("rss-dashboard-compact-view");

      const item = container.querySelector(".rss-dashboard-compact-article");
      expect(item).toBeTruthy();
      expect(
        item?.querySelector(".rss-dashboard-compact-title")?.textContent,
      ).toContain("A long title");
      expect(
        item?.querySelector(".rss-dashboard-compact-source-name")?.textContent,
      ).toBe("Example Feed");
      expect(item?.querySelector(".rss-dashboard-compact-date")).toBeTruthy();
    } finally {
      cleanup();
    }
  });
});
