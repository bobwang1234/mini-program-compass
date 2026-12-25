import { Search } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { ARTICLES } from "@/lib/proto/data";
import { plazaSections, searchPlaza } from "@/lib/proto/recommend";
import { art, useProto } from "@/lib/proto/store";

import { DiscoveryCard, ListCard } from "./shared";
import { Empty, Page } from "./ui";

function Block({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mx-4 mt-4 rounded-2xl border bg-card p-3">
      <h2 className="font-display text-[15px] font-semibold">{title}</h2>
      <p className="mt-0.5 mb-2.5 text-[11px] leading-5 text-muted-foreground">{hint}</p>
      {children}
    </section>
  );
}

/** 全部清单：从首页「精选清单 · 查看全部」进入，不占底部按钮。我关注的、名校名师推荐、知世少年推荐，可搜索。 */
export function AllLists() {
  const { state, push } = useProto();
  const [q, setQ] = useState("");
  const { followed, famous, official } = plazaSections(state.lists, state.following);
  const found = searchPlaza(q, state.lists, ARTICLES);
  const open = (id: string) => push({ s: "list", id });
  return (
    <Page title="全部清单">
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
            {followed.length > 0 ? (
              <Block title="我关注的清单" hint="关注的清单有更新时，会标出新增的文章。">
                <div className="space-y-2">{followed.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
              </Block>
            ) : null}
            <Block title="名校名师推荐" hint="名师署名推荐的清单。学校与称号为示例，正式上线前需取得署名授权。">
              <div className="space-y-2">{famous.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
            </Block>
            <Block title="知世少年推荐" hint="编辑部按主题整理的清单。清单为示例。">
              <div className="space-y-2">{official.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
            </Block>
          </>
        )}
      </div>
    </Page>
  );
}
