import { MessageCircleHeart } from "lucide-react";

import { ARTICLES, getArticle } from "@/lib/proto/data";
import { todayEpisode } from "@/lib/proto/listen";
import { featuredLists, homePlan } from "@/lib/proto/recommend";
import { activeChild, art, childDone, useProto } from "@/lib/proto/store";

import { DiscoveryCard, Discover, FeaturedArticleCard, ListCard } from "./shared";
import { SectionTitle } from "./ui";

const TODAY_LABEL = "12月18日";

/** 首页主线：听完读一篇 → 聊一句 → 接着探索 → 精选清单 → 自己找找。同一篇文章默认只出现一次。 */
export function FamilyRecs() {
  const { state, push } = useProto();
  const child = activeChild(state);
  const ep = todayEpisode();
  const plan = homePlan({ articles: ARTICLES, interests: child.topics, done: childDone(state, child.id), today: TODAY_LABEL, relatedId: ep?.relatedId ?? null });
  const lead = plan.lead ? getArticle(plan.lead.id) : undefined;
  const lists = featuredLists(state.lists, state.following);
  const shown = [...(lead ? [lead.id] : []), ...plan.next.map((r) => r.id)];
  return (
    <div>
      <SectionTitle>{plan.linked ? "听完读一篇" : "今日首选"}</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] text-muted-foreground">
        {plan.linked ? `和今天的亲子听同一个主题，按 L${child.level} 版本打开。` : `按 L${child.level} 挑选，不重复已经读完的文章。`}
      </p>
      {lead && plan.lead ? (
        <FeaturedArticleCard article={lead} reason={`今日首选 · ${plan.lead.reason}`} onClick={() => push(art(lead.id))} />
      ) : (
        <p className="mx-4 rounded-xl border bg-card p-3 text-xs text-muted-foreground">推荐的文章都读完了，明天再来看看。</p>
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

      {plan.next.length > 0 ? (
        <>
          <SectionTitle>接着探索</SectionTitle>
          <div className="mx-4 grid grid-cols-2 gap-3">
            {plan.next.map((r) => {
              const a = getArticle(r.id);
              return a ? <DiscoveryCard key={r.id} article={a} reason={r.reason} onClick={() => push(art(r.id))} /> : null;
            })}
          </div>
          <p className="mt-2 px-4 text-[11px] leading-5 text-muted-foreground">示例选题与主题插图；正式时事内容将标注来源和日期。</p>
        </>
      ) : null}

      {lists.length > 0 ? (
        <>
          <SectionTitle
            action={
              <button type="button" className="text-xs text-primary" onClick={() => push({ s: "plaza" })}>
                查看全部 →
              </button>
            }
          >
            精选清单 · 成套读
          </SectionTitle>
          <div className="space-y-2 px-4">
            {lists.map((l) => (
              <ListCard key={l.id} id={l.id} onClick={() => push({ s: "list", id: l.id })} />
            ))}
          </div>
        </>
      ) : null}

      <Discover exclude={shown} />
    </div>
  );
}
