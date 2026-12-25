import type { Article } from "./data";

// 推荐规则（原型用可解释的规则，不是真实算法）。
export const FOCUS_TOPICS = ["时事", "AI", "机器人"];

export interface ArticleRec {
  id: string;
  reason: string;
  score: number;
}

/** 首页推荐：不重复推荐已读完的文章，每篇都说明推荐理由。 */
export function recommendArticles(i: { articles: Article[]; interests: string[]; done: string[]; today: string }): ArticleRec[] {
  return i.articles
    .filter((a) => !i.done.includes(a.id))
    .map((a) => {
      const why: [number, string][] = [];
      if (i.interests.includes(a.topic)) why.push([3, `因为喜欢「${a.topic}」`]);
      if (FOCUS_TOPICS.includes(a.topic)) why.push([2, a.topic === "时事" ? "今日看世界" : `${a.topic} 新发现`]);
      if (a.date === i.today) why.push([1, "今天更新"]);
      return { id: a.id, reason: why[0]?.[1] ?? "适合你的年级", score: why.reduce((n, w) => n + w[0], 0) };
    })
    .sort((x, y) => y.score - x.score);
}

/** 首页只给一个今日首选：优先是今天亲子听的同主题文章（听完读一篇），其余进「接着探索」，同一篇不出现两次。 */
export function homePlan(i: { articles: Article[]; interests: string[]; done: string[]; today: string; relatedId: string | null }) {
  const recs = recommendArticles(i);
  const linked = recs.find((r) => r.id === i.relatedId);
  const lead: ArticleRec | null = linked ? { ...linked, reason: "和今天的亲子听同一主题" } : recs[0] ?? null;
  return { lead, linked: Boolean(linked), next: recs.filter((r) => r.id !== lead?.id).slice(0, 4) };
}

/** 读完后的「接着探索」：同话题优先，其次时事、AI、机器人；不含当前这篇和已读完的。 */
export function relatedArticles(articles: Article[], id: string, done: string[], n = 2): Article[] {
  const cur = articles.find((a) => a.id === id);
  const rank = (a: Article) => (a.topic === cur?.topic ? 2 : 0) + (FOCUS_TOPICS.includes(a.topic) ? 1 : 0);
  return articles.filter((a) => a.id !== id && !done.includes(a.id)).sort((x, y) => rank(y) - rank(x)).slice(0, n);
}

// ---------- 阅读清单 ----------

interface PlazaList {
  id: string;
  title: string;
  desc: string;
  by: string;
  school?: string;
  followers: number;
}

/** 广场把清单分成三块：我关注的、名校名师署名的、平台编辑部的；同一份清单只出现一次，后两块按关注人数排。 */
export function plazaSections<T extends PlazaList>(lists: T[], following: string[]) {
  const rest = lists.filter((l) => !following.includes(l.id)).sort((a, b) => b.followers - a.followers);
  return {
    followed: lists.filter((l) => following.includes(l.id)),
    famous: rest.filter((l) => l.school),
    official: rest.filter((l) => !l.school),
  };
}

/** 首页精选清单：只放一份编辑部清单和一份名师清单，其余在「全部清单」里。 */
export function featuredLists<T extends PlazaList>(lists: T[], following: string[]): T[] {
  const { famous, official } = plazaSections(lists, following);
  return [official[0], famous[0]].flatMap((l) => (l ? [l] : []));
}

/** 清单搜索：同时找清单（标题、简介、署名老师、学校）和文章（标题、摘要、话题）。 */
export function searchPlaza<T extends PlazaList>(q: string, lists: T[], articles: Article[]) {
  const kw = q.trim();
  if (!kw) return { lists: [] as T[], articles: [] as Article[] };
  return {
    lists: lists.filter((l) => [l.title, l.desc, l.by, l.school ?? ""].some((t) => t.includes(kw))),
    articles: articles.filter((a) => [a.title, a.summary, a.topic].some((t) => t.includes(kw))),
  };
}
