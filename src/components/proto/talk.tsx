import { ChevronLeft, ChevronRight, MessageCircleHeart } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { EPISODES, type Episode } from "@/lib/proto/listen";
import { listenTier } from "@/lib/proto/rules";
import { activeChild, useProto } from "@/lib/proto/store";
import { TALK_GUIDES } from "@/lib/proto/talk";

import { Sheet, Tag } from "./ui";

export function TalkSection({ episode }: { episode: Episode }) {
  const { state } = useProto();
  const [selectedId, setSelectedId] = useState(episode.id);
  const [more, setMore] = useState(false);
  const topics = [episode, ...EPISODES.filter((ep) => ep.id !== episode.id)];
  const index = Math.max(0, topics.findIndex((ep) => ep.id === selectedId));
  const selected = topics[index] ?? episode;
  const tier = state.tier ?? listenTier(activeChild(state).grade);
  const guide = TALK_GUIDES[selected.id];
  const change = (offset: number) => {
    const next = topics[(index + offset + topics.length) % topics.length];
    if (next) setSelectedId(next.id);
  };
  return (
    <>
      <section aria-label="和孩子聊一句" className="mx-4 mt-3 rounded-2xl bg-secondary p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold text-secondary-foreground"><MessageCircleHeart className="size-4" />和孩子聊一句</h2>
          <button type="button" className="shrink-0 text-xs font-medium text-primary underline underline-offset-4" onClick={() => setMore(true)}>查看更多话题</button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">{selected.id === episode.id ? "今日同主题" : selected.tags.join(" · ")} · {index + 1} / {topics.length} · 示例话题</p>
        <p aria-live="polite" className="mt-1.5 font-display text-base leading-7 font-bold">{selected.talk}</p>
        {guide ? <div className="mt-3 rounded-xl bg-card/80 p-3">
          <div className="text-xs font-semibold text-primary">可以这样回答 · {tier === "low" ? "低年级" : "高年级"}参考</div>
          <p className="mt-1 text-sm leading-6">{guide.answer[tier]}</p>
          <details className="mt-2 text-xs leading-6"><summary className="cursor-pointer font-medium text-primary">再追问一句</summary><p className="mt-1">{guide.followUp}</p></details>
        </div> : null}
        <div className="mt-3 flex items-center justify-between gap-2">
          <Button variant="outline" size="sm" aria-label="上一个话题" onClick={() => change(-1)}><ChevronLeft />上一句</Button>
          <span className="text-[10px] text-muted-foreground">先听孩子说，不用打分</span>
          <Button variant="outline" size="sm" aria-label="下一个话题" onClick={() => change(1)}>换一句<ChevronRight /></Button>
        </div>
        <p className="mt-2 text-[10px] leading-5 text-muted-foreground">参考回答帮助接话，不是唯一答案；不会自动切换。</p>
      </section>
      <Sheet open={more} onClose={() => setMore(false)} title="更多亲子话题">
        <p className="mb-3 text-xs text-muted-foreground">选一个感兴趣的，回到卡片看参考回答。</p>
        <div className="space-y-2">{topics.map((ep) => <button key={ep.id} type="button" aria-label={`选择话题：${ep.talk}`} className="w-full rounded-xl border p-3 text-left hover:bg-secondary" onClick={() => { setSelectedId(ep.id); setMore(false); }}>
          <div className="flex flex-wrap gap-1">{ep.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>
          <p className="mt-2 text-sm font-semibold leading-6">{ep.talk}</p>
          <span className="mt-1 block text-[11px] text-primary">有参考回答与追问 →</span>
        </button>)}</div>
      </Sheet>
    </>
  );
}