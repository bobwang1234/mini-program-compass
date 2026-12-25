import { SKILLS, type Article } from "./data";

// 推荐规则（原型用可解释的规则，不是真实算法）。
export type Skill = (typeof SKILLS)[number];
export const FOCUS_TOPICS = ["时事", "AI", "机器人"];
export const REC_LIST_SIZE = 4;

/** 三项理解能力里正确率最低的一项。 */
export function weakestSkill(accs: [number, number, number][]): { skill: Skill; avg: number } | null {
  if (accs.length === 0) return null;
  const avgs = SKILLS.map((skill, i) => ({
    skill,
    avg: Math.round(accs.reduce((n, a) => n + (a[i] ?? 0), 0) / accs.length),
  }));
  return avgs.reduce<{ skill: Skill; avg: number } | null>((low, x) => (!low || x.avg < low.avg ? x : low), null);
}

export interface ArticleRec {
  id: string;
  reason: string;
  score: number;
}

/** 家庭端自选推荐：不重复推荐已读完和老师已布置的文章，每篇都说明推荐理由。 */
export function recommendArticles(i: {
  articles: Article[];
  interests: string[];
  done: string[];
  assigned: string[];
  weakSkill: Skill | null;
  today: string;
}): ArticleRec[] {
  return i.articles
    .filter((a) => !i.done.includes(a.id) && !i.assigned.includes(a.id))
    .map((a) => {
      const why: [number, string][] = [];
      if (i.interests.includes(a.topic)) why.push([3, `因为喜欢「${a.topic}」`]);
      if (FOCUS_TOPICS.includes(a.topic)) why.push([2, a.topic === "时事" ? "今日看世界" : `${a.topic} 新发现`]);
      if (i.weakSkill && a.questions.some((q) => q.skill === i.weakSkill)) why.push([1, `练一练「${i.weakSkill}」`]);
      if (a.date === i.today) why.push([1, "今天更新"]);
      return {
        id: a.id,
        reason: why[0]?.[1] ?? "同年级都在读",
        score: why.reduce((n, w) => n + w[0], 0),
      };
    })
    .sort((x, y) => y.score - x.score);
}

export interface ListRec {
  key: string;
  source: string;
  title: string;
  desc: string;
  reason: string;
  articleIds: string[];
}

const gradeThemes = (grade: number): string[] =>
  grade <= 2 ? ["动物", "自然"] : grade <= 4 ? ["自然", "科技", "太空"] : ["历史", "时事", "科技"];

/** 教师端清单推荐：按班级给现成清单；不含本班已布置的文章，每份最多 4 篇，方便一周内读完。 */
export function recommendLists(i: {
  grade: number;
  gradeLabel: string;
  articles: Article[];
  assigned: string[];
  weak: { skill: Skill; avg: number } | null;
  peers: { id: string; title: string; desc: string; teacher: string; followers: number; articleIds: string[] }[];
}): ListRec[] {
  const pick = (ids: string[]) => ids.filter((id) => !i.assigned.includes(id)).slice(0, REC_LIST_SIZE);
  const byTopic = (topics: string[]) => i.articles.filter((a) => topics.includes(a.topic)).map((a) => a.id);
  const recs: ListRec[] = [];
  if (i.weak) {
    const { skill, avg } = i.weak;
    recs.push({
      key: "skill",
      source: "学情补弱",
      title: `补一补「${skill}」`,
      desc: `读后题侧重${skill}，课堂上可以追问“你是从哪里看出来的”。`,
      reason: `全班「${skill}」正确率 ${avg}%，是三项里最低的`,
      articleIds: pick(i.articles.filter((a) => a.questions.some((q) => q.skill === skill)).map((a) => a.id)),
    });
  }
  recs.push({
    key: "news",
    source: "时事热点",
    title: "本周看世界 · 时事与 AI",
    desc: "时事、AI、机器人方向的新文章，用孩子听得懂的话讲清楚。",
    reason: "本周新上的时事、AI、机器人文章，已按 L1–L6 分级",
    articleIds: pick(byTopic(FOCUS_TOPICS)),
  });
  recs.push({
    key: "unit",
    source: "教材同步",
    title: `${i.gradeLabel} · 课文延伸阅读`,
    desc: `围绕${gradeThemes(i.grade).join("、")}主题，配合本学期课文做延伸。`,
    reason: `按${i.gradeLabel}本学期教材主题匹配（示例）`,
    articleIds: pick(byTopic(gradeThemes(i.grade))),
  });
  for (const p of [...i.peers].sort((a, b) => b.followers - a.followers).slice(0, 2)) {
    recs.push({
      key: `peer-${p.id}`,
      source: "同年级老师在用",
      title: p.title,
      desc: p.desc,
      reason: `${p.teacher}发布 · ${p.followers} 个家庭关注`,
      articleIds: pick(p.articleIds),
    });
  }
  return recs.filter((r) => r.articleIds.length > 0);
}

// ---------- 家庭端清单广场 ----------

interface PlazaList {
  title: string;
  desc: string;
  teacher: string;
  published: boolean;
  classId: string | null;
  followers: number;
  kind?: "famous" | "official";
  school?: string;
}

/** 广场把清单分成三块：本班老师留的作业、其他学校与名师的清单（名师排前）、平台推荐的清单。 */
export function plazaSections<T extends PlazaList>(lists: T[], classId: string | null) {
  const live = lists.filter((l) => l.published);
  const homework = classId ? live.filter((l) => l.classId === classId) : [];
  const official = live.filter((l) => l.kind === "official");
  const teachers = live
    .filter((l) => l.kind !== "official" && !homework.includes(l))
    .sort((a, b) => Number(b.kind === "famous") - Number(a.kind === "famous") || b.followers - a.followers);
  return { homework, teachers, official };
}

/** 广场搜索：同时找清单（标题、简介、老师、学校）和文章（标题、摘要、话题）。 */
export function searchPlaza<T extends PlazaList>(q: string, lists: T[], articles: Article[]) {
  const kw = q.trim();
  if (!kw) return { lists: [] as T[], articles: [] as Article[] };
  return {
    lists: lists.filter((l) => l.published && [l.title, l.desc, l.teacher, l.school ?? ""].some((t) => t.includes(kw))),
    articles: articles.filter((a) => [a.title, a.summary, a.topic].some((t) => t.includes(kw))),
  };
}
