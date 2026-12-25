import { Search } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { ARTICLES, TOPICS } from "@/lib/proto/data";
import { plazaSections, searchPlaza } from "@/lib/proto/recommend";
import { art, useProto } from "@/lib/proto/store";

import { DiscoveryCard, ListCard } from "./shared";
import { Chips, Empty } from "./ui";

function Block({ no, title, hint, children }: { no: string; title: string; hint: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mx-4 mt-4 rounded-2xl border bg-card p-3">
      <div className="flex items-baseline gap-2">
        <span className="font-display text-xs font-bold text-seal">{no}</span>
        <h2 className="font-display text-[15px] font-semibold">{title}</h2>
      </div>
      <p className="mt-0.5 mb-2.5 text-[11px] leading-5 text-muted-foreground">{hint}</p>
      {children}
    </section>
  );
}

/** 清单广场：我关注的清单、名校名师推荐、知世少年推荐、信息流，顶部统一搜索。 */
export function FamilyPlaza() {
  const { state, push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const { followed, famous, official } = plazaSections(state.lists, state.following);
  const found = searchPlaza(q, state.lists, ARTICLES);
  const feed = ARTICLES.filter((a) => topic === "全部" || a.topic === topic);
  const open = (id: string) => push({ s: "list", id });
  return (
    <div className="pb-6">
      <div className="sticky top-0 z-10 bg-background px-4 pt-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input aria-label="搜索清单和文章" value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索清单、名师或文章，例如“机器人”" className="rounded-full bg-card pl-9" />
        </div>
      </div>
      {q.trim() ? (
        <div className="px-4">
          <p className="text-[11px] text-muted-foreground">找到 {found.lists.length} 份清单、{found.articles.length} 篇文章</p>
          {found.lists.length + found.articles.length === 0 ? <Empty>没有找到相关内容，换个关键词试试。</Empty> : null}
          {found.lists.length > 0 ? <h2 className="mt-3 mb-2 font-display text-[15px] font-semibold">清单</h2> : null}
          <div className="space-y-2">{found.lists.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
          {found.articles.length > 0 ? <h2 className="mt-4 mb-2 font-display text-[15px] font-semibold">文章</h2> : null}
          <div className="grid grid-cols-2 gap-2.5">{found.articles.map((a) => <DiscoveryCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</div>
        </div>
      ) : (
        <>
          <Block no="01" title="我关注的清单" hint={followed.length > 0 ? "关注的清单有更新时，会标出新增的文章。" : "还没有关注清单。在下面挑一份喜欢的，点进去关注。"}>
            <div className="space-y-2">{followed.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
          </Block>
          <Block no="02" title="名校名师推荐" hint="名师署名推荐的清单，可以关注后跟着读。学校与称号为示例。">
            <div className="space-y-2">{famous.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
          </Block>
          <Block no="03" title="知世少年推荐" hint="编辑部按主题整理的清单。清单为示例。">
            <div className="space-y-2">{official.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
          </Block>
          <div className="mx-4 mt-6 flex items-baseline gap-2">
            <span className="font-display text-xs font-bold text-seal">04</span>
            <h2 className="font-display text-[15px] font-semibold">更多好文章</h2>
            <span className="text-[11px] text-muted-foreground">{feed.length} 篇 · 都有 L1–L6 版本</span>
          </div>
          <div className="mt-2"><Chips label="按话题筛选信息流" options={["全部", ...TOPICS]} value={topic} onChange={setTopic} /></div>
          <div className="mx-4 mt-3 grid grid-cols-2 gap-2.5">{feed.map((a) => <DiscoveryCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</div>
        </>
      )}
    </div>
  );
}
