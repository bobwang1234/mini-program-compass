import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState } from "react";

import { ARTICLES, getArticle } from "@/lib/proto/data";
import { episodeOn, recentEpisodes } from "@/lib/proto/listen";
import { FEATURED_EPISODE, homePlan, searchArticles } from "@/lib/proto/recommend";
import { activeChild, art, childDone, useProto } from "@/lib/proto/store";

import { ArticleCover } from "./article-cover";
import { ListenHero } from "./listen";
import { ArticleCard, DiscoveryCard } from "./shared";
import { TalkSection } from "./talk";
import { Chips, SectionTitle } from "./ui";

export function FamilyRecs() {
  const { state, today, push } = useProto();
  const child = activeChild(state);
  const plan = homePlan({ articles: ARTICLES, done: childDone(state, child.id), grade: child.grade });
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [topic, setTopic] = useState("全部");
  const moreTopics = ["全部", ...new Set(plan.more.map((a) => a.topic))];
  const more = searchArticles(plan.more, "", topic === "全部" ? null : topic);
  const featuredListen = recentEpisodes(today, state.anchor, 6).find(({ ep }) => ep.id === FEATURED_EPISODE);
  const items = [
    ...plan.featured.flatMap((id) => { const a = getArticle(id); return a ? [{ key: id, title: a.title, summary: a.summary, label: `文章 · ${a.topic} · L${child.level}`, cover: id, open: () => push(art(id)) }] : []; }),
    ...(featuredListen ? [{ key: FEATURED_EPISODE, title: featuredListen.ep.title, summary: featuredListen.ep.hook, label: "亲子听 · 文字稿 · 音频未接入", cover: "a11", open: () => push({ s: "listen", date: featuredListen.date }) }] : []),
  ];
  const current = items[index % items.length];
  const ep = episodeOn(today, state.anchor);
  return <div className="pb-5">
    <div className="sticky top-0 z-10 bg-background/95 px-4 py-2">
      <button type="button" aria-label="全局搜索" onClick={() => push({ s: "search" })} className="flex h-10 w-full items-center gap-2 rounded-full border bg-card px-3 text-left text-xs text-muted-foreground shadow-xs active:bg-muted">
        <Search className="size-4 shrink-0" />搜索文章、主题、亲子听内容...
      </button>
    </div>
    <ListenHero />
    <section aria-label="今日精选" className="mx-4 mt-1">
      <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-base font-bold">今日精选</h2><div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <button type="button" aria-label="上一条精选" onClick={() => setIndex((index + items.length - 1) % items.length)} className="flex size-7 items-center justify-center rounded-full border bg-card"><ChevronLeft className="size-4" /></button>
        <span aria-live="polite">{index + 1} / {items.length}</span>
        <button type="button" aria-label="下一条精选" onClick={() => setIndex((index + 1) % items.length)} className="flex size-7 items-center justify-center rounded-full border bg-card"><ChevronRight className="size-4" /></button>
      </div></div>
      {current ? <button type="button" aria-label={`精选${current.label.startsWith("文章") ? "文章" : "亲子听"}：${current.title}`} onClick={current.open} className="grid h-32 w-full grid-cols-[38%_minmax(0,1fr)] overflow-hidden rounded-xl border bg-card text-left shadow-sm">
        <ArticleCover articleId={current.cover} priority />
        <span className="flex min-w-0 flex-col justify-center p-3"><span className="text-[10px] font-medium text-seal">{current.label}</span><span className="mt-1 line-clamp-2 font-display text-base font-bold leading-6">{current.title}</span><span className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{current.summary}</span></span>
      </button> : null}
    </section>
    <section aria-label="为孩子推荐">
      <SectionTitle action={<button type="button" className="text-xs font-medium text-primary" onClick={() => push({ s: "articles" })}>查看更多文章 →</button>}>为孩子推荐</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] text-muted-foreground">按 L{child.level} 打开 · 优先推荐还没读过的</p>
      <div className="mx-4 grid grid-cols-2 gap-2.5">{plan.recommended.map((r) => { const a = getArticle(r.id); return a ? <DiscoveryCard key={r.id} article={a} compact reason={r.reason} onClick={() => push(art(a.id))} /> : null; })}</div>
      {plan.recommended.length === 0 ? <p className="px-4 text-xs text-muted-foreground">推荐文章都读过了，点“查看更多文章”再读喜欢的内容。</p> : null}
    </section>
    <section aria-label="更多精彩内容">
      <SectionTitle action={more.length > 3 ? <button type="button" className="text-xs text-primary" onClick={() => setExpanded(!expanded)}>{expanded ? "收起内容" : "展开更多内容"}</button> : undefined}>更多精彩内容</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] text-muted-foreground">按主题找文章 · 已读也可以再看</p>
      <Chips label="首页文章主题" options={moreTopics} value={topic} onChange={(value) => { setTopic(value); setExpanded(false); }} />
      <div className="mx-4 mt-2 overflow-hidden rounded-xl border bg-card">{(expanded ? more : more.slice(0, 3)).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</div>
    </section>
    {ep ? <TalkSection key={ep.id} episode={ep} /> : null}
  </div>;
}
