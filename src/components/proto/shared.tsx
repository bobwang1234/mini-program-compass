import { Check, Heart, Lock, Pause, Play, Search, Share2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  ARTICLES,
  getArticle,
  gradeName,
  LEVELS,
  SKILLS,
  tierOf,
  TOPICS,
  type Article,
  type Level,
} from "@/lib/proto/data";
import { CHALLENGE_TARGET, FREE_SELF_READS, freeReadsLeft, INVITE_BONUS, LISTEN_STREAK_BONUS, LISTEN_STREAK_DAYS, LISTEN_STREAK_LONG_BONUS, LISTEN_STREAK_LONG_DAYS, MEMBER_PLANS } from "@/lib/proto/rules";
import {
  accessFor,
  recordFamilyRead,
  activeChild,
  art,
  childDone,
  classStats,
  inClassList,
  useProto, bonusTotal } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { Bar, Card, Chips, Cover, Empty, Page, SectionTitle, Sheet, Stat, Tag } from "./ui";
import { ArticleCover } from "./article-cover";
import { TeacherPrompt } from "./verification";

// ---------- 文章卡片与发现 ----------

export function ArticleCard({
  article,
  onClick,
  extra,
}: {
  article: Article;
  onClick: () => void;
  extra?: React.ReactNode;
}) {
  const { state } = useProto();
  const family = state.role !== "teacher";
  const child = activeChild(state);
  const done = family && childDone(state, child.id).includes(article.id);
  const free = family && inClassList(state, child, article.id);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted/60"
    >
      <ArticleCover articleId={article.id} className="size-14 shrink-0 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[15px] font-semibold">{article.title}</span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{article.summary}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Tag>{article.topic}</Tag>
          <Tag>{article.minutes} 分钟</Tag>
          {free ? <Tag tone="primary">本班清单 · 免费</Tag> : null}
          {extra}
        </span>
      </span>
      {done ? (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3.5" />
        </span>
      ) : null}
    </button>
  );
}

export function Discover() {
  const { state, push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const child = activeChild(state);
  const kw = q.trim();
  const items = ARTICLES.filter(
    (a) =>
      (topic === "全部" || a.topic === topic) &&
      (kw === "" || a.title.includes(kw) || a.summary.includes(kw)),
  );
  // 教师端未搜索、未筛选时，顶部用跑马灯轮播 5 篇：时事、AI、机器人排在前面。
  const leads = state.role === "teacher" && kw === "" && topic === "全部"
    ? [...items.filter((a) => MARQUEE_FIRST.includes(a.topic)), ...items.filter((a) => !MARQUEE_FIRST.includes(a.topic))].slice(0, MARQUEE_SIZE)
    : [];
  const rest = items.filter((a) => !leads.includes(a));
  if (state.role === "family") {
    items.sort((a, b) => Number(child.topics.includes(b.topic)) - Number(child.topics.includes(a.topic)));
  }
  return (
    <div>
      <div className="px-4 pt-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input
            aria-label="搜索文章"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索文章，例如“太空”"
            className="rounded-full bg-card pl-9"
          />
        </div>
      </div>
      <Chips label="按话题筛选" options={["全部", ...TOPICS]} value={topic} onChange={setTopic} />
      {state.role === "teacher" && state.teacherStatus !== "verified" ? <button type="button" className="mx-4 mt-3 flex w-[calc(100%-2rem)] items-center justify-between rounded-xl bg-secondary p-3 text-left" onClick={() => push({ s: "teacherVerify" })}><span className="text-xs font-semibold text-secondary-foreground">认证教师，所有内容免费读</span><span className="text-xs text-primary">去认证 →</span></button> : null}
      <div className="mx-4 mt-4 mb-3 flex items-end justify-between"><div><p className="text-[10px] tracking-wider text-seal">{state.role === "family" ? "想读什么，自己找" : "每天，发现一个新世界"}</p><h2 className="mt-1 font-display text-lg font-bold">{state.role === "family" ? "继续发现" : "今日好奇心"}</h2></div><span className="text-[10px] text-muted-foreground">{items.length} 篇 · 分级可选</span></div>
      {items.length === 0 ? <Empty>没有找到相关文章，换个关键词试试。</Empty> : <>{leads.length > 0 ? <ArticleMarquee label="今日好奇心轮播" items={leads.map((article) => ({ article, reason: "今日导读 · 适合课堂上带着读" }))} /> : null}<div className="mx-4 grid grid-cols-2 gap-2.5">{rest.map((a) => <DiscoveryCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</div></>}
      {state.role === "teacher" ? <TeacherPrompt /> : null}
      <div className="h-6" />
    </div>
  );
}

const BADGE = "rounded-full bg-card/90 px-1.5 py-0.5 text-foreground shadow-sm";
/** 家庭端在卡片上直接标出这篇是免费、已解锁还是需要会员。 */
function AccessBadge({ id }: { id: string }) {
  const { state } = useProto();
  if (state.role !== "family") return <span className={BADGE}>L1–L6 分级</span>;
  const access = accessFor(state, id);
  if (access === "class") return <span className={BADGE}>本班免费</span>;
  if (access === "member") return <span className={BADGE}>会员畅读</span>;
  if (access === "paywall") return <span className="inline-flex items-center gap-0.5 rounded-full bg-foreground/80 px-1.5 py-0.5 text-background"><Lock className="size-2.5" />会员</span>;
  return <span className={BADGE}>{state.selfReads.includes(id) ? "已解锁" : "免费"}</span>;
}
export function FeaturedArticleCard({ article: a, onClick, reason }: { article: Article; onClick: () => void; reason: string }) {
  return <button data-testid="featured-recommendation" type="button" onClick={onClick} className="group mx-4 block w-[calc(100%-2rem)] overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md" aria-label={`阅读推荐：${a.title}`}>
    <span className="relative block aspect-[16/10] overflow-hidden bg-muted">
      <ArticleCover articleId={a.id} priority className="transition-transform duration-500 group-hover:scale-[1.025]" />
      <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-semibold text-foreground shadow-sm">{a.topic}</span>
      <span className="absolute bottom-3 right-3 text-[9px]"><AccessBadge id={a.id} /></span>
    </span>
    <span className="block p-4">
      <span className="block text-[10px] font-semibold tracking-wide text-seal">{reason}</span>
      <span className="mt-2 block font-display text-xl font-bold leading-7">{a.title}</span>
      <span className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{a.summary}</span>
      <span className="mt-3 flex items-center justify-between gap-3 text-[10px] text-muted-foreground"><span>{a.date ? `${a.date} · ` : ""}L1–L6 分级 · 约 {a.minutes} 分钟</span><span className="font-semibold text-primary">开始阅读 →</span></span>
    </span>
  </button>;
}

const MARQUEE_SIZE = 5;
const MARQUEE_FIRST = ["时事", "AI", "机器人"];
const MARQUEE_MS = 5000;
/** 跑马灯：大卡自动轮播，可暂停；点圆点切换后也会停下。教师端「今日好奇心」和家庭端「为孩子推荐」共用。 */
export function ArticleMarquee({ items, label }: { items: { article: Article; reason: string }[]; label: string }) {
  const { push } = useProto();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), MARQUEE_MS);
    return () => clearInterval(t);
  }, [playing, items.length]);
  const cur = items[index % items.length];
  if (!cur) return null;
  const a = cur.article;
  const [head, ...tail] = cur.reason.split(" · ");
  const reason = items.length > 1 ? [`${head} ${(index % items.length) + 1}/${items.length}`, ...tail].join(" · ") : cur.reason;
  return (
    <section aria-label={label} className="mb-4">
      <FeaturedArticleCard article={a} reason={reason} onClick={() => push(art(a.id))} />
      {items.length > 1 ? <div className="mx-4 mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {items.map(({ article: x }, i) => (
            <button
              key={x.id}
              type="button"
              aria-label={`第 ${i + 1} 篇：${x.title}`}
              aria-current={i === index}
              onClick={() => { setIndex(i); setPlaying(false); }}
              className="flex h-6 items-center"
            >
              <span className={cn("block h-1.5 rounded-full transition-all", i === index ? "w-5 bg-primary" : "w-1.5 bg-border")} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setPlaying((v) => !v)} className="flex items-center gap-1 rounded-full border bg-card px-2.5 py-1 text-[11px] text-muted-foreground">
          {playing ? <Pause className="size-3" /> : <Play className="size-3" />}
          {playing ? "暂停轮播" : "继续轮播"}
        </button>
      </div> : null}
    </section>
  );
}

export function DiscoveryCard({ article: a, onClick, reason, className }: { article: Article; onClick: () => void; reason?: string; className?: string }) {
  return <button type="button" onClick={onClick} className={cn("group min-w-0 overflow-hidden rounded-xl border bg-card text-left transition-shadow hover:shadow-md", className)} aria-label={`阅读：${a.title}`}>
    <span className="relative block aspect-[4/3] overflow-hidden bg-muted">
      <ArticleCover articleId={a.id} className="transition-transform duration-300 group-hover:scale-[1.03]" />
      <span className="absolute left-2 top-2 rounded-full bg-card/90 px-2 py-1 text-[9px] font-semibold text-foreground shadow-sm">{a.topic}</span>
      {a.date ? <span className="absolute right-2 top-2 rounded-full bg-card/90 px-2 py-1 text-[9px] text-muted-foreground shadow-sm">{a.date}</span> : null}
      <span className="absolute bottom-2 right-2 text-[9px]"><AccessBadge id={a.id} /></span>
    </span>
    <span className="block p-2.5">{reason ? <span title={reason} className="mb-1 block truncate text-[10px] font-medium text-seal">{reason}</span> : null}<span className="line-clamp-2 block min-h-10 font-display text-[14px] leading-5 font-bold">{a.title}</span><span className="mt-1 line-clamp-2 block min-h-8 text-[10px] leading-4 text-muted-foreground">{a.summary}</span><span className="mt-2 flex justify-between gap-1 text-[10px] text-muted-foreground"><span>{a.minutes} 分钟 · {a.topic}</span><span className="shrink-0 font-medium text-primary">读一读 ↗</span></span></span>
  </button>;
}

// ---------- 阅读页 ----------

export function Reader({
  id,
  listId,
  guide,
  auto,
}: {
  id: string;
  listId: string | null;
  guide: boolean;
  auto: boolean;
}) {
  const { state, update, pop, replace, familyAction } = useProto();
  const role = state.role;
  const child = activeChild(state);
  const a = getArticle(id);
  const [level, setLevel] = useState<Level>(role === "teacher" ? 3 : child.level);
  const [sheet, setSheet] = useState<"pdf" | "addList" | "share" | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [playing, setPlaying] = useState(auto);
  const [progress, setProgress] = useState(0);
  const [continuous, setContinuous] = useState(auto);
  const assigned = listId ? state.lists.some((l) => l.id === listId && l.classId && l.published && l.liveIds.includes(id)) : false;
  const access = role === "family" && assigned ? "class" : accessFor(state, id);

  const opened = state.selfReads.includes(id);
  const freeLeft = freeReadsLeft(state.selfReads.length, bonusTotal(state));

  useEffect(() => {
    if (access !== "trial" || opened) return;
    update((s) => (s.selfReads.includes(id) ? s : { ...s, selfReads: [...s.selfReads, id] }));
    if (freeLeft === 1) toast.info("这是本月最后 1 篇免费自选文章", { id: "last-free" });
  }, [access, id, update, opened, freeLeft]);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProgress((p) => Math.min(100, p + 4)), 300);
    return () => clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (progress < 100 || !playing) return;
    setPlaying(false);
    if (!continuous) return;
    const idx = ARTICLES.findIndex((x) => x.id === id);
    const next = ARTICLES[(idx + 1) % ARTICLES.length];
    if (next) replace(art(next.id, null, false, true));
  }, [progress, playing, continuous, id, replace]);

  if (!a) {
    return (
      <Page title="文章">
        <Empty>这篇文章不存在。</Empty>
      </Page>
    );
  }

  const locked = access === "paywall";
  const paragraphs = a.versions[tierOf(level)];
  const fav = state.favorites.includes(id);
  const alreadyDone = childDone(state, child.id).includes(id);
  const allAnswered = a.questions.every((_, i) => answers[i] !== undefined);
  const correct = a.questions.filter((qu, i) => answers[i] === qu.answer).length;

  const finish = () => familyAction(listId ? "submit" : "save", () => {
    update((s) => recordFamilyRead(s, id, listId));
    toast.success(listId ? "作业已提交给老师（演示）" : "读完啦，已记入阅读记录");
    const list = listId ? state.lists.find((l) => l.id === listId) : undefined;
    const doneNow = [...childDone(state, activeChild(state).id), id];
    if (list && list.liveIds.every((aid) => doneNow.includes(aid))) replace({ s: "listDone", id: list.id });
    else pop();
  });

  const footer = locked ? null : role === "teacher" ? (
    <div className="grid grid-cols-3 gap-2">
      <Button
        variant="outline"
        onClick={() => {
          update((s) => ({
            ...s,
            favorites: fav ? s.favorites.filter((x) => x !== id) : [...s.favorites, id],
          }));
          toast.success(fav ? "已取消收藏" : "已收藏，可在「我的 - 我的收藏」找到");
        }}
      >
        <Heart className={cn(fav && "fill-seal text-seal")} />
        {fav ? "已收藏" : "收藏"}
      </Button>
      <Button variant="outline" onClick={() => setSheet("pdf")}>
        导出 PDF
      </Button>
      <Button onClick={() => setSheet("addList")}>加入清单</Button>
    </div>
  ) : (
    <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-2">
      <Button variant="outline" onClick={() => setPlaying((p) => !p)}>
        {playing ? <Pause /> : <Play />}
        {playing ? "暂停播放" : progress > 0 && progress < 100 ? "继续播放" : "播放音频"}
      </Button>
      <Button variant="outline" onClick={() => setSheet("share")}>
        <Share2 />
        分享
      </Button>
      {submitted ? (
        <Button onClick={finish}>完成阅读</Button>
      ) : (
        <Button disabled={!allAnswered} onClick={() => listId ? familyAction("submit", () => setSubmitted(true)) : setSubmitted(true)}>
          提交答案
        </Button>
      )}
    </div>
  );

  return (
    <Page
      title={a.topic}
      footer={footer}
      overlay={
        <>
          <Sheet open={sheet === "pdf"} onClose={() => setSheet(null)} title="导出 PDF 预览">
            <div className="rounded-lg border bg-background p-4 shadow-sm">
              <div className="text-[10px] text-muted-foreground">知世少年 · L{level} 版本</div>
              <div className="mt-1 font-display text-base font-bold">{a.title}</div>
              {paragraphs.map((p) => (
                <p key={p} className="mt-2 font-display text-xs leading-6">
                  {p}
                </p>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">保留文章原有版式，可在电脑上打开讲解或打印。</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSheet(null);
                  toast.success("已转发给微信联系人（演示）");
                }}
              >
                转发给联系人
              </Button>
              <Button
                onClick={() => {
                  setSheet(null);
                  toast.success("已发送到文件传输助手（演示）");
                }}
              >
                文件传输助手
              </Button>
            </div>
          </Sheet>
          <Sheet open={sheet === "addList"} onClose={() => setSheet(null)} title="加入阅读清单">
            <div className="space-y-2">
              {state.lists
                .filter((l) => l.mine)
                .map((l) => {
                  const has = l.articleIds.includes(id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      disabled={has}
                      onClick={() => {
                        update((s) => ({
                          ...s,
                          lists: s.lists.map((x) =>
                            x.id === l.id ? { ...x, articleIds: [...x.articleIds, id] } : x,
                          ),
                        }));
                        setSheet(null);
                        toast.success(
                          l.published ? `已加入《${l.title}》，发布更新后学生可见` : `已加入《${l.title}》`,
                        );
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-3 text-left text-sm hover:bg-muted disabled:opacity-50"
                    >
                      <span className="min-w-0 truncate font-medium">{l.title}</span>
                      <Tag tone={l.published ? "primary" : "muted"}>
                        {has ? "已在清单中" : l.published ? "已发布" : "草稿"}
                      </Tag>
                    </button>
                  );
                })}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  const newId = `l${Date.now()}`;
                  update((s) => ({
                    ...s,
                    lists: [
                      {
                        id: newId,
                        title: "新的阅读清单",
                        desc: "",
                        teacher: "王老师",
                        mine: true,
                        classId: null,
                        articleIds: [id],
                        liveIds: [],
                        published: false,
                        followers: 0,
                        newIds: [],
                      },
                      ...s.lists,
                    ],
                  }));
                  setSheet(null);
                  replace({ s: "listEdit", id: newId });
                }}
              >
                新建清单并加入
              </Button>
            </div>
          </Sheet>
          <Sheet open={sheet === "share"} onClose={() => setSheet(null)} title="预览分享卡片">
            <div className="rounded-2xl border bg-background p-4">
              <div className="flex items-center gap-3">
                <Cover topic={a.topic} />
                <div className="min-w-0">
                  <div className="truncate font-display font-semibold">{a.title}</div>
                  <div className="truncate text-xs text-muted-foreground">{a.summary}</div>
                </div>
              </div>
              <div className="mt-3 text-[11px] text-muted-foreground">知世少年 · 适合 1–6 年级的分级阅读</div>
            </div>
            <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
              <li>· 卡片只包含文章标题和简介</li>
              <li>· 不包含孩子的作答、班级信息和入班码</li>
            </ul>
            <Button
              className="mt-3 w-full"
              onClick={() => {
                setSheet(null);
                toast.success("已发送给朋友（演示）");
              }}
            >
              发送给朋友
            </Button>
          </Sheet>
        </>
      }
    >
      <article className="px-5 pt-4 pb-8">
        {guide ? (
          <div className="mb-4 rounded-xl bg-seal/10 p-3 text-xs leading-5 text-seal">
            试读引导：点下面的等级，看看同一篇文章在不同阅读等级下的版本有什么不同。
          </div>
        ) : null}
        <h2 className="font-display text-2xl leading-9 font-bold">{a.title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{a.date}</span>
          <span>·</span>
          <span>约 {a.minutes} 分钟</span>
          {access === "class" ? <Tag tone="primary">本班清单 · 免费</Tag> : null}
          {access === "member" ? <Tag tone="primary">会员</Tag> : null}
          {access === "trial" ? <Tag>免费自选</Tag> : null}
          {access === "guest" ? <Tag>游客试读 · 无需登录</Tag> : null}
          {access === "teacher" ? <Tag tone="primary">已认证教师 · 全部免费</Tag> : null}
        </div>

        <div className="mt-4 rounded-xl bg-muted p-2">
          <div className="mb-1.5 px-1 text-[11px] text-muted-foreground">
            {role === "family" ? `${child.name}的阅读等级 L${child.level}，也可以换个难度试试` : "切换阅读等级，对照不同版本"}
          </div>
          <div role="group" aria-label="阅读等级" className="grid grid-cols-6 gap-1">
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === level}
                onClick={() => setLevel(l)}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-semibold",
                  l === level ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground",
                )}
              >
                L{l}
              </button>
            ))}
          </div>
          <div className="mt-1.5 px-1 text-[11px] text-muted-foreground">L{level} ≈ {gradeName(level)}水平</div>
        </div>

        {role === "family" && !locked ? (
          <div className="mt-4 rounded-xl border bg-card p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium">{playing ? "正在播放" : progress >= 100 ? "播放结束" : "音频"}</span>
              <label className="flex items-center gap-2 text-muted-foreground">
                连续播放
                <Switch aria-label="连续播放" checked={continuous} onCheckedChange={setContinuous} />
              </label>
            </div>
            <div className="mt-2">
              <Bar value={progress} />
            </div>
          </div>
        ) : null}

        <div className="relative mt-5 space-y-4 font-display text-[17px] leading-9">
          {(locked ? paragraphs.slice(0, 1) : paragraphs).map((p) => (
            <p key={p}>{p}</p>
          ))}
          {locked ? <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-background" /> : null}
        </div>

        {locked ? (
          <Paywall />
        ) : role === "family" ? (
          <section className="mt-8">
            <h3 className="font-display text-base font-semibold">读后想一想</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {state.familyLoggedIn ? `当前档案：${child.name}。完成阅读后才保存记录；只看或只听不计入。` : listId ? "作业免费阅读，提交时再登录并确认孩子姓名，不用先测评。" : "先读先答，想保存这次进步时再登录。"}
            </p>
            {alreadyDone && !submitted ? (
              <p className="mt-1 text-xs text-muted-foreground">这篇你已经读完了，可以再答一次。</p>
            ) : null}
            {a.questions.map((qu, qi) => (
              <div key={qu.q} className="mt-4">
                <div className="text-sm font-medium">
                  {qi + 1}. {qu.q}
                </div>
                <div className="mt-2 space-y-2">
                  {qu.options.map((o, oi) => {
                    const picked = answers[qi] === oi;
                    const right = submitted && oi === qu.answer;
                    const wrong = submitted && picked && oi !== qu.answer;
                    return (
                      <button
                        key={o}
                        type="button"
                        disabled={submitted}
                        aria-pressed={picked}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                        className={cn(
                          "w-full rounded-xl border px-3 py-2.5 text-left text-sm",
                          picked && !submitted && "border-primary bg-secondary",
                          right && "border-primary bg-secondary font-medium",
                          wrong && "border-destructive bg-destructive/10",
                        )}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {submitted ? (
              <p className="mt-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                答对 {correct} / {a.questions.length} 题。{correct === a.questions.length ? "真棒！" : "再看看文章，你能找到答案。"}
              </p>
            ) : null}
          </section>
        ) : (
          <section className="mt-8 rounded-xl border border-dashed p-3">
            <h3 className="text-sm font-semibold">读后题（孩子阅读时作答）</h3>
            <ol className="mt-2 space-y-1.5 text-xs text-muted-foreground">
              {a.questions.map((qu, qi) => (
                <li key={qu.q}>
                  {qi + 1}. {qu.q}（{qu.skill}）
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </Page>
  );
}

/** 两种解锁方式：家长开通会员，或邀请新家庭换免费篇数。 */
export function MemberOffer() {
  const { state, update, familyAction } = useProto();
  const [planId, setPlanId] = useState<(typeof MEMBER_PLANS)[number]["id"]>("year");
  const plan = MEMBER_PLANS.find((p) => p.id === planId) ?? MEMBER_PLANS[0];
  if (state.isMember) {
    return <p className="rounded-xl bg-secondary p-3 text-center text-sm text-secondary-foreground">已是会员，全部文章和往期亲子听都可以畅读。</p>;
  }
  return (
    <div className="space-y-2">
      <div role="group" aria-label="会员方案" className="grid grid-cols-2 gap-2">
        {MEMBER_PLANS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === planId}
            onClick={() => setPlanId(p.id)}
            className={cn("rounded-xl border p-3 text-left", p.id === planId && "border-primary bg-secondary")}
          >
            <span className="block text-xs font-medium">{p.name}</span>
            <span className="mt-1 block font-display text-xl font-bold">¥{p.price}</span>
            <span className="block text-[10px] text-muted-foreground">{p.note}</span>
          </button>
        ))}
      </div>
      <Button
        className="w-full"
        onClick={() => {
          familyAction("member", () => {
            update((s) => ({ ...s, isMember: true }));
            toast.success(`已开通${plan.name}（演示，未扣款），可以继续阅读`);
          });
        }}
      >
        家长确认开通{plan.name} · ¥{plan.price}
      </Button>
      <Button
        variant="outline"
        className="w-full"
        onClick={() => {
          familyAction("invite", () => {
            update((s) => ({ ...s, bonusReads: s.bonusReads + INVITE_BONUS }));
            toast.success(`已有 1 个新家庭通过邀请加入（演示），解锁 ${INVITE_BONUS} 篇`);
          });
        }}
      >
        邀请 1 个新家庭，免费解锁 {INVITE_BONUS} 篇
      </Button>
      <p className="text-center text-[11px] leading-5 text-primary">
        不花钱也可以：每天听亲子听，连听 {LISTEN_STREAK_DAYS} 天多 {LISTEN_STREAK_BONUS} 篇，连到 {LISTEN_STREAK_LONG_DAYS} 天再多 {LISTEN_STREAK_LONG_BONUS} 篇。
      </p>
      <p className="text-center text-[10px] text-muted-foreground">价格为示例。会员含全部文章和往期亲子听；老师布置的清单始终免费。</p>
    </div>
  );
}

function Paywall() {
  const { state } = useProto();
  const limit = FREE_SELF_READS + bonusTotal(state);
  return (
    <div className="mt-6 rounded-2xl border bg-card p-4 text-center">
      <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-seal/12 text-seal">
        <Lock className="size-5" />
      </div>
      <h3 className="mt-2 font-display text-base font-semibold">本月免费自选的 {limit} 篇已读完</h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        老师布置的阅读清单始终免费。想继续读清单以外的文章，可以选择下面任意一种方式解锁
        {state.role === "family" ? "，付款由家长确认。" : "。"}
      </p>
      <div className="mt-3 text-left">
        <MemberOffer />
      </div>
    </div>
  );
}

// ---------- 阅读清单 ----------

export function ListCard({ id, onClick }: { id: string; onClick: () => void }) {
  const { state } = useProto();
  const l = state.lists.find((x) => x.id === id);
  if (!l) return null;
  const followed = state.following.includes(id);
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl border bg-card p-4 text-left hover:bg-muted/50"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0 font-display text-[15px] font-semibold">{l.title}</span>
        {l.newIds.length > 0 ? <Tag tone="seal">新增 {l.newIds.length} 篇</Tag> : null}
      </span>
      <span className="mt-1 block text-xs text-muted-foreground">{l.desc}</span>
      <span className="mt-2 flex flex-wrap items-center gap-1.5">
        <Tag>{l.teacher}</Tag>
        <Tag>{l.liveIds.length} 篇</Tag>
        <Tag>{l.followers + (followed ? 1 : 0)} 人关注</Tag>
        {followed ? <Tag tone="primary">已关注</Tag> : null}
      </span>
    </button>
  );
}

export function Plaza() {
  const { state, push } = useProto();
  const lists = state.lists.filter((l) => l.published);
  return (
    <div className="space-y-3 p-4">
      <p className="text-xs text-muted-foreground">所有老师发布的阅读清单，都可以免费查看和关注。</p>
      {lists.map((l) => (
        <ListCard key={l.id} id={l.id} onClick={() => push({ s: "list", id: l.id })} />
      ))}
    </div>
  );
}

export function Following() {
  const { state, push } = useProto();
  const lists = state.lists.filter((l) => l.published && state.following.includes(l.id));
  return (
    <Page title="我的关注">
      {lists.length === 0 ? (
        <Empty>还没有关注清单，去「阅读清单广场」看看吧。</Empty>
      ) : (
        <div className="space-y-3 p-4">
          {lists.map((l) => (
            <ListCard key={l.id} id={l.id} onClick={() => push({ s: "list", id: l.id })} />
          ))}
        </div>
      )}
    </Page>
  );
}

export function ListDetail({ id }: { id: string }) {
  const { state, update, push } = useProto();
  const l = state.lists.find((x) => x.id === id);
  const child = activeChild(state);
  if (!l || !l.published) {
    return (
      <Page title="阅读清单">
        <Empty>这份清单还没有发布。</Empty>
      </Page>
    );
  }
  const family = state.role !== "teacher";
  const ownClass = family && l.classId !== null && (l.classId === child.classId || !state.familyLoggedIn);
  const followed = state.following.includes(id);
  const done = childDone(state, child.id);
  const doneCount = l.liveIds.filter((a) => done.includes(a)).length;
  return (
    <Page
      title="阅读清单"
      footer={
        family && !ownClass ? (
          <Button
            className="w-full"
            variant={followed ? "outline" : "default"}
            onClick={() => {
              update((s) => ({
                ...s,
                following: followed ? s.following.filter((x) => x !== id) : [...s.following, id],
              }));
              toast.success(followed ? "已取消关注" : "已关注，可在「我的关注」查看更新");
            }}
          >
            {followed ? "已关注" : "关注"}
          </Button>
        ) : state.role === "teacher" && l.mine ? (
          <Button className="w-full" onClick={() => push({ s: "listEdit", id })}>
            编辑清单
          </Button>
        ) : undefined
      }
    >
      <div className="bg-primary px-5 py-5 text-primary-foreground">
        <h2 className="font-display text-xl font-bold">{l.title}</h2>
        <p className="mt-1 text-xs opacity-85">{l.desc}</p>
        <div className="mt-3 flex items-center gap-3 text-xs opacity-90">
          <span>{l.teacher}</span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" />
            {l.followers + (followed ? 1 : 0)} 人关注
          </span>
        </div>
      </div>
      {ownClass ? (
        <div className="mx-4 mt-4 rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{child.name}的完成进度</span>
            <span className="text-muted-foreground">
              已读 {doneCount} / {l.liveIds.length} 篇
            </span>
          </div>
          <div className="mt-2">
            <Bar value={l.liveIds.length ? (doneCount / l.liveIds.length) * 100 : 0} />
          </div>
        </div>
      ) : null}
      <SectionTitle>文章目录</SectionTitle>
      <div className="mx-4 mb-6 overflow-hidden rounded-2xl border bg-card">
        {l.liveIds.map((aid) => {
          const a = getArticle(aid);
          if (!a) return null;
          return (
            <ArticleCard
              key={aid}
              article={a}
              onClick={() => push(art(aid, family && l.classId ? id : null))}
              extra={l.newIds.includes(aid) ? <Tag tone="seal">新</Tag> : undefined}
            />
          );
        })}
      </div>
    </Page>
  );
}

// ---------- 班级阅读挑战（教师、孩子、家长共用） ----------

export function Challenge({ id }: { id: string }) {
  const { state } = useProto();
  const st = classStats(state, id);
  const child = activeChild(state);
  const family = state.role !== "teacher";
  if (!st.cls) {
    return (
      <Page title="班级阅读挑战">
        <Empty>还没有加入班级。</Empty>
      </Page>
    );
  }
  const mine = childDone(state, child.id).filter((a) => st.articleIds.includes(a)).length;
  const pct = Math.round(st.rate * 100);
  return (
    <Page title="班级阅读挑战">
      <div className="p-4">
        <Card>
          <div className="text-xs text-muted-foreground">{st.cls.name} · 12 月</div>
          <div className="mt-1 font-display text-lg font-bold">
            {st.met ? "本月挑战已达标" : "全班一起读完老师布置的文章"}
          </div>
          <div className="mt-3 flex items-end justify-between text-sm">
            <span>
              全班已读 <b className="font-display text-xl">{st.done}</b> / {st.total} 篇次
            </span>
            <span className="text-muted-foreground">目标 {Math.round(CHALLENGE_TARGET * 100)}%</span>
          </div>
          <div className="mt-2">
            <Bar value={pct} tone={st.met ? "primary" : "seal"} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            当前完成 {pct}%。{st.met ? "老师布置的文章，全班都读完了。" : "每读完一篇，全班进度就前进一步。"}
          </p>
        </Card>

        {family ? (
          <Card className="mt-3">
            <div className="text-sm font-medium">{child.name}的贡献</div>
            <div className="mt-1 text-xs text-muted-foreground">
              本月为全班读完 <b className="text-foreground">{mine}</b> 篇，占全班进度的{" "}
              {st.done ? Math.round((mine / st.done) * 100) : 0}%。
            </div>
          </Card>
        ) : null}

        <SectionTitle>本月布置情况</SectionTitle>
        <div className="flex gap-2">
          <Stat label="本月已发布" value={`${st.used} 篇`} />
          <Stat label="发布篇数" value="不限" sub="老师全部免费" />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          老师发布清单不限篇数，发布的文章全班免费读。挑战只看老师布置的文章有没有读完。
        </p>
      </div>
    </Page>
  );
}

// ---------- 成长报告（孩子、家长共用） ----------

export function Growth() {
  const { state, push } = useProto();
  const child = activeChild(state);
  const doneCount = childDone(state, child.id).length;
  const trend = [Math.max(1, child.level - 1), Math.max(1, child.level - 1), child.level, child.level];
  const months = ["9月", "10月", "11月", "12月"];
  const week = [1, 0, 1, 1, 0, 1, doneCount > 1 ? 1 : 0];
  const skills = [82, 70, 66];
  const delta = [4, 9, -2];
  return (
    <Page
      title={`${child.name}的成长报告`}
      footer={
        state.role === "family" ? (
          <Button className="w-full" onClick={() => push({ s: "shareAchievement" })}>
            <Share2 />
            分享阅读成果
          </Button>
        ) : undefined
      }
    >
      <div className="p-4">
        <Card>
          <div className="text-sm font-semibold">阅读水平</div>
          <div className="mt-1 text-xs text-muted-foreground">
            {child.level > 1 ? `从 L${child.level - 1} 升到了 L${child.level}，能读懂以前觉得难的文章了。` : `当前等级 L${child.level}。`}
          </div>
          <div className="mt-3 flex h-24 items-end gap-3">
            {trend.map((l, i) => (
              <div key={months[i]} className="flex flex-1 flex-col items-center gap-1">
                <div className="text-[11px] font-semibold text-primary">L{l}</div>
                <div className="w-full rounded-t-lg bg-primary/80" style={{ height: `${l * 12}px` }} />
                <div className="text-[11px] text-muted-foreground">{months[i]}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="mt-3">
          <div className="text-sm font-semibold">阅读习惯</div>
          <div className="mt-2 flex gap-2">
            <Stat label="累计读完" value={`${doneCount + 22} 篇`} sub={`本月 ${doneCount} 篇`} />
            <Stat label="本周阅读" value={`${week.filter(Boolean).length} 天`} sub="比上周多 1 天" />
          </div>
          <div className="mt-3 flex justify-between">
            {["一", "二", "三", "四", "五", "六", "日"].map((d, i) => (
              <div key={d} className="flex flex-col items-center gap-1">
                <div className={cn("size-6 rounded-full", week[i] ? "bg-primary" : "bg-muted")} />
                <div className="text-[11px] text-muted-foreground">{d}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="mt-3">
          <div className="text-sm font-semibold">理解能力</div>
          <div className="mt-3 space-y-3">
            {SKILLS.map((sk, i) => (
              <div key={sk}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{sk}</span>
                  <span className="text-muted-foreground">
                    {skills[i]}%（{(delta[i] ?? 0) >= 0 ? "+" : ""}
                    {delta[i]}）
                  </span>
                </div>
                <Bar value={skills[i] ?? 0} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">括号内是和上个月相比的变化。报告数据为示例。</p>
        </Card>
      </div>
    </Page>
  );
}
