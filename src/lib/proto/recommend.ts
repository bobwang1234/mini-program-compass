import type { Article } from "./data";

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

/** 首页只给一个今日首选：优先是今天亲子听的同主题文章（听完读一篇）；已读完就换下一篇。其余进「接着探索」，同一篇不出现两次。 */
export function homePlan(i: { articles: Article[]; done: string[]; relatedId: string | null }) {
  const recs = recommendArticles(i);
  const linked = recs.find((r) => r.id === i.relatedId);
  const lead: ArticleRec | null = linked ? { ...linked, reason: "和今天的亲子听同一主题" } : recs[0] ?? null;
  return { lead, linked: Boolean(linked), next: recs.filter((r) => r.id !== lead?.id) };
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
