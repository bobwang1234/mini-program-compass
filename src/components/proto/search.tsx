import { useState } from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, TOPICS } from "@/lib/proto/data";
import { dateLabel } from "@/lib/proto/dates";
import { searchArticles, searchContent } from "@/lib/proto/recommend";
import { art, useProto } from "@/lib/proto/store";
import { ArticleCard } from "./shared";
import { Chips, Empty, Page, Tag } from "./ui";

/** 搜索历史仅在本次页面打开期间提供，不额外存储用户信息。 */
export function ContentSearch({ browse = false }: { browse?: boolean }) {
  const { state, today, push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const [history, setHistory] = useState<string[]>([]);
  const result = searchContent(ARTICLES, q, today, state.anchor);
  const articles = browse ? searchArticles(ARTICLES, q, topic === "全部" ? null : topic) : result.articles;
  const remember = () => { const word = q.trim(); if (word) setHistory((list) => [word, ...list.filter((v) => v !== word)].slice(0, 5)); };
  return <Page title={browse ? "全部文章" : "全局搜索"}>
    <form className="sticky top-0 z-10 flex gap-2 bg-background p-4" onSubmit={(e) => { e.preventDefault(); remember(); }}>
      <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="搜索内容" placeholder="搜索文章、主题、亲子听内容..." value={q} onChange={(e) => setQ(e.target.value)} className="bg-card pl-9" /></div>
      {q ? <Button type="button" variant="ghost" onClick={() => setQ("")}>清空</Button> : <Button type="submit" variant="outline">搜索</Button>}
    </form>
    {browse ? <Chips label="文章话题" options={["全部", ...TOPICS]} value={topic} onChange={setTopic} /> : null}
    {!browse && !q.trim() ? <div className="px-4"><h2 className="mb-2 text-sm font-semibold">按主题找内容</h2><div className="flex flex-wrap gap-2">{TOPICS.map((t) => <Button size="sm" variant="outline" key={t} onClick={() => setQ(t)}>{t}</Button>)}</div>{history.length > 0 ? <><h2 className="mt-5 mb-2 text-sm font-semibold">本次搜索历史</h2><div className="flex flex-wrap gap-2">{history.map((word) => <Button key={word} size="sm" variant="secondary" onClick={() => setQ(word)}>{word}</Button>)}<Button size="sm" variant="ghost" onClick={() => setHistory([])}>清除历史</Button></div></> : null}<p className="mt-4 text-xs text-muted-foreground">可搜索文章正文与亲子听文字稿中的关键词。</p></div> : <>
      <section aria-label="文章搜索结果"><h2 className="px-4 py-2 text-sm font-semibold">文章 · {articles.length} 篇</h2><div className="mx-4 overflow-hidden rounded-xl border bg-card">{articles.map((a) => <ArticleCard key={a.id} article={a} onClick={() => { remember(); push(art(a.id)); }} />)}</div></section>
      {!browse ? <section aria-label="亲子听搜索结果"><h2 className="mt-4 px-4 py-2 text-sm font-semibold">亲子听 · {result.episodes.length} 期</h2><div className="mx-4 overflow-hidden rounded-xl border bg-card">{result.episodes.map(({ date, ep }) => <button type="button" aria-label={`亲子听：${ep.title}`} key={ep.id} className="block w-full border-b p-3 text-left last:border-0 hover:bg-muted" onClick={() => { remember(); push({ s: "listen", date }); }}><span className="block font-display text-sm font-bold">{ep.title}</span><span className="mt-1 block text-xs text-muted-foreground">{ep.hook}</span><span className="mt-2 flex gap-1"><Tag>{dateLabel(date, today)}</Tag><Tag>文字稿 · 音频未接入</Tag></span></button>)}</div></section> : null}
      {articles.length === 0 && (browse || result.episodes.length === 0) ? <Empty>没有找到相关内容，换个关键词试试。</Empty> : null}
    </>}
    <div className="h-6" />
  </Page>;
}
