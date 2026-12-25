import { Check, Pause, Play, Search, Share2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ARTICLES, getArticle, gradeName, LEVELS, tierOf, toLevel, TOPICS, type Article, type Level } from "@/lib/proto/data";
import { FOCUS_TOPICS, relatedArticles } from "@/lib/proto/recommend";
import { activeChild, art, childDone, recordRead, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { Bar, Chips, Cover, Empty, Page, SectionTitle, Sheet, Tag } from "./ui";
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

/** 首页底部的「自己找找」：搜索 + 话题筛选。没在找东西时，不重复上面已经展示过的文章。 */
export function Discover({ exclude = [] }: { exclude?: string[] }) {
  const { state, push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const child = activeChild(state);
  const kw = q.trim();
  const browsing = topic === "全部" && kw === "";
  const items = ARTICLES.filter(
    (a) => (browsing ? !exclude.includes(a.id) : (topic === "全部" || a.topic === topic) && (kw === "" || a.title.includes(kw) || a.summary.includes(kw))),
  ).sort((a, b) => Number(child.topics.includes(b.topic)) - Number(child.topics.includes(a.topic)));
  return (
    <div>
      <div className="mx-4 mt-6 mb-1 flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-wider text-seal">想看别的话题</p>
          <h2 className="mt-1 font-display text-lg font-bold">自己找找</h2>
        </div>
        <span className="text-[10px] text-muted-foreground">{browsing ? `还有 ${items.length} 篇` : `${items.length} 篇`} · 分级可选</span>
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
  const [finished, setFinished] = useState(false);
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
  const related = relatedArticles(ARTICLES, id, childDone(state, child.id));

  // 读完后保存记录需要登录；取消登录时答案和位置都保留。
  const finish = () => requireLogin(() => {
    update((s) => recordRead(s, id));
    const list = listId ? state.lists.find((l) => l.id === listId) : undefined;
    const doneNow = [...childDone(state, activeChild(state).id), id];
    if (list && list.articleIds.every((aid) => doneNow.includes(aid))) replace({ s: "listDone", id: list.id });
    else setFinished(true);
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
      <Button onClick={finish}>完成阅读</Button>
    </div>
  );

  return (
    <Page
      title={a.topic}
      footer={footer}
      overlay={<>
        <Sheet open={finished} onClose={pop} title="读完啦">
          <p className="text-sm leading-6">已记入阅读记录。还想了解更多，可以接着看：</p>
          <div className="mt-2 overflow-hidden rounded-2xl border bg-card">
            {related.map((x) => <ArticleCard key={x.id} article={x} onClick={() => replace(art(x.id))} />)}
          </div>
          <Button variant="outline" className="mt-3 w-full" onClick={pop}>今天先读到这里</Button>
        </Sheet>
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
      </>}
    >
      <article className="px-5 pt-4 pb-8">
        <h2 className="font-display text-2xl leading-9 font-bold">{a.title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{a.date}</span>
          <span>·</span>
          <span>约 {a.minutes} 分钟</span>
        </div>
        {FOCUS_TOPICS.includes(a.topic) ? <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">示例内容，不是真实新闻。正式发布时在这里标注来源、事件日期和更新日期。</p> : null}

        <div className="mt-4 rounded-xl bg-muted p-2">
          <div className="mb-1.5 px-1 text-[11px] text-muted-foreground">
            {gradeName(child.grade)}默认读 L{child.level}，觉得轻松可以挑战更高等级
          </div>
          {level < 6 && <Button size="sm" variant="outline" className="mb-2 w-full" onClick={() => setLevel(toLevel(level + 1))}>挑战更高等级 · L{level + 1}</Button>}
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
          <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
            <span>L{level} · {gradeName(level)}版本{level > child.level ? " · 挑战中，不改变所在年级" : ""}</span>
            {level !== child.level ? <button type="button" className="shrink-0 font-medium text-primary" onClick={() => setLevel(child.level)}>回到 L{child.level}</button> : null}
          </div>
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
          <h3 className="font-display text-base font-semibold">想一想（可选）</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            不答也能完成阅读，不计分。{state.loggedIn ? `完成阅读后记到${child.name}的阅读记录。` : "想保存这次阅读时再登录。"}
          </p>
          {a.questions.map((qu, qi) => {
            const pick = answers[qi];
            return (
              <div key={qu.q} className="mt-4">
                <div className="text-sm font-medium">
                  {qi + 1}. {qu.q}
                </div>
                <div className="mt-2 space-y-2">
                  {qu.options.map((o, oi) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={pick === oi}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      className={cn(
                        "w-full rounded-xl border px-3 py-2.5 text-left text-sm",
                        pick !== undefined && oi === qu.answer && "border-primary bg-secondary font-medium",
                        pick === oi && oi !== qu.answer && "border-dashed bg-muted",
                      )}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                {pick !== undefined ? (
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {pick === qu.answer ? "想对了。" : `文章里说的是「${qu.options[qu.answer] ?? ""}」。回到文章找一找，是哪一句讲到的？`}
                  </p>
                ) : null}
              </div>
            );
          })}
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
        <Empty>还没有关注清单。在首页的「精选清单」里挑一份喜欢的，点进去关注。</Empty>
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
