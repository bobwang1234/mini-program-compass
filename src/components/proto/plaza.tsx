import { Search } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, TOPICS } from "@/lib/proto/data";
import { plazaSections, searchPlaza } from "@/lib/proto/recommend";
import { activeChild, art, childDone, useProto } from "@/lib/proto/store";

import { DiscoveryCard, ListCard } from "./shared";
import { Bar, Chips, Empty } from "./ui";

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

/** 家庭端清单广场：老师作业、名校名师清单、平台推荐清单、信息流，顶部统一搜索。 */
export function FamilyPlaza() {
  const { state, push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const child = activeChild(state);
  const done = childDone(state, child.id);
  const { homework, teachers, official } = plazaSections(state.lists, child.classId);
  const found = searchPlaza(q, state.lists, ARTICLES);
  const feed = ARTICLES.filter((a) => topic === "全部" || a.topic === topic);
  const open = (id: string) => push({ s: "list", id });
  return (
    <div className="pb-6">
      <div className="sticky top-0 z-10 bg-background px-4 pt-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input aria-label="搜索清单和文章" value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索清单、老师或文章，例如“机器人”" className="rounded-full bg-card pl-9" />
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
          <Block no="01" title="老师留的作业" hint={homework.length > 0 ? `${child.name}的班级清单，读完会回到老师那里。` : "加入班级后，老师布置的清单会出现在这里。"}>
            {homework.length > 0 ? (
              <div className="space-y-2">
                {homework.map((l) => {
                  const n = l.liveIds.filter((a) => done.includes(a)).length;
                  return (
                    <button key={l.id} type="button" onClick={() => open(l.id)} className="w-full rounded-xl border bg-background p-3 text-left hover:bg-muted/50">
                      <span className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-display text-sm font-semibold">{l.title}</span>
                        <span className="shrink-0 text-xs text-primary">{n === l.liveIds.length ? "已读完 ✓" : `已读 ${n}/${l.liveIds.length}`}</span>
                      </span>
                      <span className="mt-1 block text-[11px] text-muted-foreground">{l.teacher}布置</span>
                      <span className="mt-2 block"><Bar value={l.liveIds.length ? (n / l.liveIds.length) * 100 : 0} /></span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <Button variant="outline" className="w-full" onClick={() => push({ s: "joinClass" })}>输入班级码，看老师的作业</Button>
            )}
          </Block>
          <Block no="02" title="名校名师推荐" hint="其他学校和名师公开的清单，可以关注后跟着读。学校与称号为示例。">
            <div className="space-y-2">{teachers.map((l) => <ListCard key={l.id} id={l.id} onClick={() => open(l.id)} />)}</div>
          </Block>
          <Block no="03" title="知世少年推荐" hint="编辑部按主题整理的清单，每周更新。">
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
