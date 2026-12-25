import { ARTICLES, getArticle } from "@/lib/proto/data";
import { FOCUS_TOPICS, recommendArticles } from "@/lib/proto/recommend";
import { activeChild, art, childDone, useProto } from "@/lib/proto/store";

import { ArticleMarquee, DiscoveryCard, ListCard } from "./shared";
import { SectionTitle } from "./ui";

const TODAY_LABEL = "12月18日";

/** 首页推荐：轮播首选、双列小卡、看世界专题和两份推荐清单。 */
export function FamilyRecs() {
  const { state, push, setTab } = useProto();
  const child = activeChild(state);
  const recs = recommendArticles({ articles: ARTICLES, interests: child.topics, done: childDone(state, child.id), today: TODAY_LABEL });
  const leads = recs.slice(0, 3).flatMap((r) => {
    const article = getArticle(r.id);
    return article ? [{ article, reason: `今日首选 · ${r.reason}` }] : [];
  });
  const more = recs.slice(3, 7);
  const world = ARTICLES.filter((a) => FOCUS_TOPICS.includes(a.topic));
  const lists = state.lists
    .filter((l) => !state.following.includes(l.id))
    .sort((a, b) => b.followers - a.followers)
    .slice(0, 2);
  return (
    <div>
      <SectionTitle>为{child.name}推荐</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] text-muted-foreground">按 L{child.level} 和兴趣挑选，不重复已经读完的文章。</p>
      {leads.length > 0 ? (
        <ArticleMarquee label="为孩子推荐轮播" items={leads} />
      ) : (
        <p className="mx-4 rounded-xl border bg-card p-3 text-xs text-muted-foreground">推荐的文章都读完了，明天再来看看。</p>
      )}
      <div className="mx-4 grid grid-cols-2 gap-3">
        {more.map((r) => {
          const a = getArticle(r.id);
          return a ? <DiscoveryCard key={r.id} article={a} reason={r.reason} onClick={() => push(art(r.id))} /> : null;
        })}
      </div>

      <SectionTitle>看世界 · 时事、AI 与机器人</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] leading-5 text-muted-foreground">示例选题与主题插图；正式时事内容将标注来源。</p>
      <div className="mx-4 grid grid-cols-2 gap-3">
        {world.map((a) => (
          <DiscoveryCard key={a.id} article={a} onClick={() => push(art(a.id))} />
        ))}
      </div>

      {lists.length > 0 ? (
        <>
          <SectionTitle
            action={
              <button type="button" className="text-xs text-primary" onClick={() => setTab("plaza")}>
                全部清单 →
              </button>
            }
          >
            成套读 · 推荐清单
          </SectionTitle>
          <div className="space-y-2 px-4">
            {lists.map((l) => (
              <ListCard key={l.id} id={l.id} onClick={() => push({ s: "list", id: l.id })} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
