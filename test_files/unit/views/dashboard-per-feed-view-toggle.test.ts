import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from "vitest";
import { App, WorkspaceLeaf } from "obsidian";
import { installObsidianDomPolyfills } from "../test-dom-polyfills";
import { RssDashboardView } from "../../../src/views/dashboard-view";
import {
  DEFAULT_SETTINGS,
  type Feed,
  type RssDashboardSettings,
} from "../../../src/types/types";
import type RssDashboardPlugin from "../../../main";

vi.mock("../../../src/utils/platform-utils", () => ({
  robustFetch: vi.fn(),
  ensureUtf8Meta: (html: string) => html,
  shouldUseMobileSidebarLayout: () => false,
}));

vi.mock("../../../src/components/article-list", () => ({
  ArticleList: class ArticleListMock {},
}));

vi.mock("../../../src/components/sidebar", () => ({
  Sidebar: class SidebarMock {},
}));

vi.mock("../../../src/views/reader-view", () => ({
  ReaderView: class ReaderViewMock {},
  RSS_READER_VIEW_TYPE: "rss-reader-view",
}));

interface PrivateView {
  settings: RssDashboardSettings;
  currentFeed: Feed | null;
}

describe("dashboard per-feed view style toggle", () => {
  let view: RssDashboardView;
  let privateView: PrivateView;
  let saveSettings: Mock;

  beforeEach(() => {
    installObsidianDomPolyfills();
    document.body.empty();
    const app = {
      workspace: {
        on: vi.fn(),
        getLeavesOfType: vi.fn().mockReturnValue([]),
        setActiveLeaf: vi.fn(),
        getActiveViewOfType: vi.fn(),
      },
      vault: { on: vi.fn() },
    } as unknown as App;
    const leaf = {
      app,
      view: null,
      onClose: vi.fn(),
      onContextMenu: vi.fn(),
    } as unknown as WorkspaceLeaf;
    saveSettings = vi.fn();
    const plugin = {
      app,
      settings: structuredClone(DEFAULT_SETTINGS),
      saveSettings,
      queueArticleStateSave: vi.fn(),
    } as unknown as RssDashboardPlugin;
    view = new RssDashboardView(leaf, plugin);
    privateView = view as unknown as PrivateView;
    vi.spyOn(view, "render").mockImplementation(() => {});
  });

  afterEach(() => {
    document.body.empty();
    vi.restoreAllMocks();
  });

  it("writes the toggle to the open feed's override, not the global view", () => {
    const feed: Feed = {
      title: "Example",
      url: "https://example.com/feed.xml",
      folder: "RSS",
      items: [],
      lastUpdated: 0,
    };
    privateView.settings.feeds = [feed];
    privateView.settings.viewStyle = "card";
    privateView.currentFeed = feed;

    view.actionSetViewStyle("list");

    expect(feed.viewStyle).toBe("list");
    expect(privateView.settings.viewStyle).toBe("card");
    expect(saveSettings).toHaveBeenCalled();
  });

  it("writes the toggle to the global view in the aggregate view", () => {
    privateView.currentFeed = null;
    privateView.settings.viewStyle = "card";

    view.actionSetViewStyle("feed");

    expect(privateView.settings.viewStyle).toBe("feed");
  });
});
