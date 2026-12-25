import { MessageCircleHeart } from "lucide-react";

import { ARTICLES, getArticle } from "@/lib/proto/data";
import { episodeOn } from "@/lib/proto/listen";
import { homePlan } from "@/lib/proto/recommend";
import { activeChild, art, childDone, useProto } from "@/lib/proto/store";

import { Explore, FeaturedArticleCard } from "./shared";
import { SectionTitle } from "./ui";

/** 首页第 2–4 步：听完读一篇 → 和孩子聊一句 → 接着探索。同一篇文章只出现一次；没听节目也可以直接读。 */
export function FamilyRecs() {
  const { state, today, push } = useProto();
  const child = activeChild(state);
  const ep = episodeOn(today, state.anchor);
  const plan = homePlan({ articles: ARTICLES, done: childDone(state, child.id), relatedId: ep?.relatedId ?? null });
  const lead = plan.lead ? getArticle(plan.lead.id) : undefined;
  return (
    <div>
      <SectionTitle>{plan.linked ? "听完读一篇" : "今日首选"}</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] text-muted-foreground">
        {plan.linked ? `和今天的亲子听同一个主题，按 L${child.level} 打开。没听节目也可以直接读。` : `今天的同主题文章已经读完，换一篇没读过的，按 L${child.level} 打开。`}
      </p>
      {lead && plan.lead ? (
        <FeaturedArticleCard article={lead} reason={`今日首选 · ${plan.lead.reason}`} onClick={() => push(art(lead.id))} />
      ) : (
        <p className="mx-4 rounded-xl border bg-card p-3 text-xs text-muted-foreground">示例文章都读完了。</p>
      )}

      {ep ? (
        <section aria-label="和孩子聊一句" className="mx-4 mt-3 rounded-2xl bg-secondary p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary-foreground">
            <MessageCircleHeart className="size-4" />
            和孩子聊一句
          </div>
          <p className="mt-1.5 font-display text-base leading-7 font-bold">{ep.talk}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">没有标准答案，不用打分。</p>
        </section>
      ) : null}

      <Explore recs={plan.next} />
    </div>
  );
}
