import type { Article } from "./data";
import { recentEpisodes } from "./listen";

// 推荐规则（原型用可解释的规则，不是真实算法，也没有真实热度数据）。
export const FOCUS_TOPICS = ["时事", "AI", "机器人"];

export interface ArticleRec {
  id: string;
  reason: string;
  score: number;
}

/** 推荐：不推荐已读完的文章，每篇都说明一个可解释的理由。 */
export function recommendArticles(i: { articles: Article[]; done: string[] }): ArticleRec[] {
  return i.articles
    .filter((a) => !i.done.includes(a.id))
    .map((a) => {
      const why: [number, string][] = [];
      if (FOCUS_TOPICS.includes(a.topic)) why.push([2, a.topic === "时事" ? "今日看世界" : `${a.topic} 新发现`]);
      if (a.daysAgo === 0) why.push([1, "今天更新"]);
      return { id: a.id, reason: why[0]?.[1] ?? "适合你的年级", score: why.reduce((n, w) => n + w[0], 0) };
    })
    .sort((x, y) => y.score - x.score);
}

/** 编辑预设精选，不依赖节目或阅读记录；原型每篇都有三档正文，可按任一年级打开。 */
export const FEATURED_ARTICLES = ["a9", "a11"];
export const FEATURED_EPISODE = "e16";
export function homePlan(i: { articles: Article[]; done: string[]; grade: number }) {
  const featured = FEATURED_ARTICLES.filter((id) => i.articles.some((a) => a.id === id));
  const recommended = recommendArticles(i).filter((r) => !featured.includes(r.id)).slice(0, 4)
    .map((r) => ({ ...r, reason: `按 L${i.grade} 打开 · ${r.reason}` }));
  const shown = new Set([...featured, ...recommended.map((r) => r.id)]);
  return { featured, recommended, more: i.articles.filter((a) => !shown.has(a.id)) };
}

/** 全局搜索：文章全文关键词与节目标题、简介、标签、文字稿；节目只返回最近一次排期。 */
export function searchContent(articles: Article[], q: string, today: string, anchor: string) {
  const kw = q.trim().toLocaleLowerCase();
  if (!kw) return { articles: [], episodes: [] };
  const matches = (text: string) => text.toLocaleLowerCase().includes(kw);
  return {
    articles: articles.filter((a) => matches([a.title, a.summary, a.topic, ...a.versions.flat()].join(" "))),
    episodes: recentEpisodes(today, anchor, 6).filter(({ ep }) => matches([
      ep.title, ep.hook, ...ep.tags, ep.talk, ...ep.segments.flatMap((s) => [s.title, s.script.low, s.script.high]),
    ].join(" "))),
  };
}

/** 读完后的「接着探索」：同话题优先，其次时事、AI、机器人；不含当前这篇和已读完的。 */
export function relatedArticles(articles: Article[], id: string, done: string[], n = 2): Article[] {
  const cur = articles.find((a) => a.id === id);
  const rank = (a: Article) => (a.topic === cur?.topic ? 2 : 0) + (FOCUS_TOPICS.includes(a.topic) ? 1 : 0);
  return articles.filter((a) => a.id !== id && !done.includes(a.id)).sort((x, y) => rank(y) - rank(x)).slice(0, n);
}

/** 文章搜索：按标题、摘要、话题找；可叠加话题筛选。 */
export function searchArticles(articles: Article[], q: string, topic: string | null): Article[] {
  const kw = q.trim();
  return articles.filter(
    (a) => (!topic || a.topic === topic) && (kw === "" || [a.title, a.summary, a.topic].some((t) => t.includes(kw))),
  );
}
