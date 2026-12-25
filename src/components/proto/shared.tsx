import { Check, Pause, Play, Search, Share2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ARTICLES, getArticle, gradeName, LEVELS, SKILLS, tierOf, TOPICS, type Article, type Level } from "@/lib/proto/data";
import { activeChild, art, childDone, recordRead, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { Bar, Card, Chips, Cover, Empty, Page, SectionTitle, Sheet, Stat, Tag } from "./ui";
import { ArticleCover } from "./article-cover";

// ---------- 文章卡片与发现 ----------

export function ArticleCard({ article, onClick, extra }: { article: Article; onClick: () => void; extra?: React.ReactNode }) {
  const { state } = useProto();
  const done = childDone(state, activeChild(state).id).includes(article.id);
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

/** 首页底部的「继续发现」：搜索 + 话题筛选，孩子感兴趣的话题排在前面。 */
export function Discover() {
  const { state, push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const child = activeChild(state);
  const kw = q.trim();
  const items = ARTICLES.filter(
    (a) => (topic === "全部" || a.topic === topic) && (kw === "" || a.title.includes(kw) || a.summary.includes(kw)),
  ).sort((a, b) => Number(child.topics.includes(b.topic)) - Number(child.topics.includes(a.topic)));
  return (
    <div>
      <div className="mx-4 mt-6 mb-1 flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-wider text-seal">想读什么，自己找</p>
          <h2 className="mt-1 font-display text-lg font-bold">继续发现</h2>
        </div>
        <span className="text-[10px] text-muted-foreground">{items.length} 篇 · 分级可选</span>
      </div>
      <div className="px-4 pt-2 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input aria-label="搜索文章" value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索文章，例如“太空”" className="rounded-full bg-card pl-9" />
        </div>
      </div>
      <Chips label="按话题筛选" options={["全部", ...TOPICS]} value={topic} onChange={setTopic} />
      {items.length === 0 ? (
        <Empty>没有找到相关文章，换个关键词试试。</Empty>
      ) : (
        <div className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
          {items.map((a) => <DiscoveryCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}
        </div>
      )}
      <div className="h-6" />
    </div>
  );
}

/** 卡片角标：每篇文章都有 L1–L6 版本。 */
function LevelBadge() {
  return <span className="rounded-full bg-card/90 px-1.5 py-0.5 text-foreground shadow-sm">L1–L6 分级</span>;
}
export function FeaturedArticleCard({ article: a, onClick, reason }: { article: Article; onClick: () => void; reason: string }) {
  return <button data-testid="featured-recommendation" type="button" onClick={onClick} className="group mx-4 block w-[calc(100%-2rem)] overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md" aria-label={`阅读推荐：${a.title}`}>
    <span className="relative block aspect-[16/10] overflow-hidden bg-muted">
      <ArticleCover articleId={a.id} priority className="transition-transform duration-500 group-hover:scale-[1.025]" />
      <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-semibold text-foreground shadow-sm">{a.topic}</span>
      <span className="absolute bottom-3 right-3 text-[9px]"><LevelBadge /></span>
    </span>
    <span className="block p-4">
      <span className="block text-[10px] font-semibold tracking-wide text-seal">{reason}</span>
      <span className="mt-2 block font-display text-xl font-bold leading-7">{a.title}</span>
      <span className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{a.summary}</span>
      <span className="mt-3 flex items-center justify-between gap-3 text-[10px] text-muted-foreground"><span>{a.date ? `${a.date} · ` : ""}L1–L6 分级 · 约 {a.minutes} 分钟</span><span className="font-semibold text-primary">开始阅读 →</span></span>
    </span>
  </button>;
}

const MARQUEE_MS = 5000;
/** 跑马灯：大卡自动轮播，可暂停；点圆点切换后也会停下。 */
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
      <span className="absolute bottom-2 right-2 text-[9px]"><LevelBadge /></span>
    </span>
    <span className="block p-2.5">{reason ? <span title={reason} className="mb-1 block truncate text-[10px] font-medium text-seal">{reason}</span> : null}<span className="line-clamp-2 block min-h-10 font-display text-[14px] leading-5 font-bold">{a.title}</span><span className="mt-1 line-clamp-2 block min-h-8 text-[10px] leading-4 text-muted-foreground">{a.summary}</span><span className="mt-2 flex justify-between gap-1 text-[10px] text-muted-foreground"><span>{a.minutes} 分钟 · {a.topic}</span><span className="shrink-0 font-medium text-primary">读一读 ↗</span></span></span>
  </button>;
}

// ---------- 阅读页 ----------

export function Reader({ id, listId, auto }: { id: string; listId: string | null; auto: boolean }) {
  const { state, update, pop, replace, requireLogin } = useProto();
  const child = activeChild(state);
  const a = getArticle(id);
  const [level, setLevel] = useState<Level>(child.level);
  const [sharing, setSharing] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [playing, setPlaying] = useState(auto);
  const [progress, setProgress] = useState(0);
  const [continuous, setContinuous] = useState(auto);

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
    if (next) replace(art(next.id, null, true));
  }, [progress, playing, continuous, id, replace]);

  if (!a) {
    return (
      <Page title="文章">
        <Empty>这篇文章不存在。</Empty>
      </Page>
    );
  }

  const paragraphs = a.versions[tierOf(level)];
  const alreadyDone = childDone(state, child.id).includes(id);
  const allAnswered = a.questions.every((_, i) => answers[i] !== undefined);
  const correct = a.questions.filter((qu, i) => answers[i] === qu.answer).length;

  // 读完后保存记录需要登录；取消登录时答案和位置都保留。
  const finish = () => requireLogin(() => {
    update((s) => recordRead(s, id));
    toast.success("读完啦，已记入阅读记录");
    const list = listId ? state.lists.find((l) => l.id === listId) : undefined;
    const doneNow = [...childDone(state, activeChild(state).id), id];
    if (list && list.articleIds.every((aid) => doneNow.includes(aid))) replace({ s: "listDone", id: list.id });
    else pop();
  });

  const footer = (
    <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-2">
      <Button variant="outline" onClick={() => setPlaying((p) => !p)}>
        {playing ? <Pause /> : <Play />}
        {playing ? "暂停播放" : progress > 0 && progress < 100 ? "继续播放" : "播放音频"}
      </Button>
      <Button variant="outline" onClick={() => setSharing(true)}>
        <Share2 />
        分享
      </Button>
      {submitted ? (
        <Button onClick={finish}>完成阅读</Button>
      ) : (
        <Button disabled={!allAnswered} onClick={() => setSubmitted(true)}>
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
        <Sheet open={sharing} onClose={() => setSharing(false)} title="预览分享卡片">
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
            <li>· 不包含孩子的姓名和作答</li>
          </ul>
          <Button
            className="mt-3 w-full"
            onClick={() => {
              setSharing(false);
              toast.success("已发送给朋友（演示）");
            }}
          >
            发送给朋友
          </Button>
        </Sheet>
      }
    >
      <article className="px-5 pt-4 pb-8">
        <h2 className="font-display text-2xl leading-9 font-bold">{a.title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{a.date}</span>
          <span>·</span>
          <span>约 {a.minutes} 分钟</span>
        </div>

        <div className="mt-4 rounded-xl bg-muted p-2">
          <div className="mb-1.5 px-1 text-[11px] text-muted-foreground">
            {child.name}的阅读等级 L{child.level}，也可以换个难度试试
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

        <div className="relative mt-5 space-y-4 font-display text-[17px] leading-9">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <section className="mt-8">
          <h3 className="font-display text-base font-semibold">读后想一想</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {state.loggedIn ? `当前档案：${child.name}。完成阅读后才保存记录；只看或只听不计入。` : "先读先答，想保存这次进步时再登录。"}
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
      </article>
    </Page>
  );
}

// ---------- 阅读清单 ----------

export function ListCard({ id, onClick }: { id: string; onClick: () => void }) {
  const { state } = useProto();
  const l = state.lists.find((x) => x.id === id);
  if (!l) return null;
  const followed = state.following.includes(id);
  const done = childDone(state, activeChild(state).id);
  const n = l.articleIds.filter((a) => done.includes(a)).length;
  return (
    <button type="button" onClick={onClick} className="w-full rounded-2xl border bg-card p-4 text-left hover:bg-muted/50">
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0 font-display text-[15px] font-semibold">{l.title}</span>
        {l.newIds.length > 0 ? <Tag tone="seal">新增 {l.newIds.length} 篇</Tag> : null}
      </span>
      <span className="mt-1 block text-xs text-muted-foreground">{l.desc}</span>
      <span className="mt-2 flex flex-wrap items-center gap-1.5">
        {l.school ? <><Tag>{l.by}</Tag><Tag tone="seal">{l.school}</Tag></> : null}
        <Tag>{l.articleIds.length} 篇</Tag>
        {n > 0 ? <Tag tone="primary">已读 {n}/{l.articleIds.length}</Tag> : null}
        <Tag>{l.followers + (followed ? 1 : 0)} 人关注</Tag>
        {followed ? <Tag tone="primary">已关注</Tag> : null}
      </span>
    </button>
  );
}

export function Following() {
  const { state, push } = useProto();
  const lists = state.lists.filter((l) => state.following.includes(l.id));
  return (
    <Page title="我的关注">
      {lists.length === 0 ? (
        <Empty>还没有关注清单，去「清单广场」看看吧。</Empty>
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
  if (!l) {
    return (
      <Page title="阅读清单">
        <Empty>这份清单不存在。</Empty>
      </Page>
    );
  }
  const followed = state.following.includes(id);
  const done = childDone(state, child.id);
  const doneCount = l.articleIds.filter((a) => done.includes(a)).length;
  return (
    <Page
      title="阅读清单"
      footer={
        <Button
          className="w-full"
          variant={followed ? "outline" : "default"}
          onClick={() => {
            update((s) => ({ ...s, following: followed ? s.following.filter((x) => x !== id) : [...s.following, id] }));
            toast.success(followed ? "已取消关注" : "已关注，可在「我的关注」查看更新");
          }}
        >
          {followed ? "已关注" : "关注"}
        </Button>
      }
    >
      <div className="bg-primary px-5 py-5 text-primary-foreground">
        <h2 className="font-display text-xl font-bold">{l.title}</h2>
        <p className="mt-1 text-xs opacity-85">{l.desc}</p>
        <div className="mt-3 flex items-center gap-3 text-xs opacity-90">
          <span>{l.school ? `${l.by} · ${l.school}` : l.by}</span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" />
            {l.followers + (followed ? 1 : 0)} 人关注
          </span>
        </div>
      </div>
      <div className="mx-4 mt-4 rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{state.loggedIn ? `${child.name}的阅读进度` : "阅读进度"}</span>
          <span className="text-muted-foreground">
            已读 {doneCount} / {l.articleIds.length} 篇
          </span>
        </div>
        <div className="mt-2">
          <Bar value={l.articleIds.length ? (doneCount / l.articleIds.length) * 100 : 0} />
        </div>
        {!state.loggedIn ? <p className="mt-2 text-[11px] text-muted-foreground">不登录也能读；登录后才会记下读到第几篇。</p> : null}
      </div>
      <SectionTitle>文章目录</SectionTitle>
      <div className="mx-4 mb-6 overflow-hidden rounded-2xl border bg-card">
        {l.articleIds.map((aid) => {
          const a = getArticle(aid);
          if (!a) return null;
          return <ArticleCard key={aid} article={a} onClick={() => push(art(aid, id))} extra={l.newIds.includes(aid) ? <Tag tone="seal">新</Tag> : undefined} />;
        })}
      </div>
    </Page>
  );
}

// ---------- 成长报告 ----------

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
        <Button className="w-full" onClick={() => push({ s: "shareAchievement" })}>
          <Share2 />
          分享阅读成果
        </Button>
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
