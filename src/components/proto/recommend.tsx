import { ChevronRight, Lock, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ARTICLES, getArticle, gradeName } from "@/lib/proto/data";
import { FOCUS_TOPICS, recommendArticles, recommendLists, weakestSkill, type ListRec } from "@/lib/proto/recommend";
import { FREE_SELF_READS, freeReadsLeft, INVITE_BONUS } from "@/lib/proto/rules";
import { activeChild, art, childDone, classLists, classStats, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { DiscoveryCard, ListCard, MemberOffer } from "./shared";
import { Bar, Card, Page, SectionTitle, Tag } from "./ui";

const TODAY_LABEL = "12月18日";

// ---------- 教师端：按班级推荐清单 ----------

export function TeacherListRecs() {
  const { state, update, push } = useProto();
  const [classId, setClassId] = useState(state.classes[0]?.id ?? "");
  const [open, setOpen] = useState<string | null>(null);
  const cls = state.classes.find((c) => c.id === classId) ?? state.classes[0];
  if (!cls) {
    return (
      <Card>
        <p className="text-sm font-semibold">先创建班级，就能按班级推荐清单</p>
        <Button className="mt-2 w-full" variant="outline" onClick={() => push({ s: "class", id: "new" })}>
          创建班级
        </Button>
      </Card>
    );
  }
  const st = classStats(state, cls.id);
  const levels = cls.members.map((m) => m.level);
  const recs = recommendLists({
    grade: cls.grade,
    gradeLabel: gradeName(cls.grade),
    articles: ARTICLES,
    assigned: st.articleIds,
    weak: weakestSkill(cls.members.map((m) => m.acc)),
    peers: state.lists.filter((l) => !l.mine && l.published).map((l) => ({ ...l, articleIds: l.liveIds })),
  });
  const adopt = (r: ListRec) => {
    const id = `l${Date.now()}`;
    update((s) => ({
      ...s,
      lists: [
        { id, title: r.title, desc: r.desc, teacher: "王老师", mine: true, classId: cls.id, articleIds: r.articleIds, liveIds: [], published: false, followers: 0, newIds: [] },
        ...s.lists,
      ],
    }));
    toast.success("已存为草稿，可以增删文章后再发布");
    push({ s: "listEdit", id });
  };
  return (
    <section aria-label="推荐清单" className="rounded-2xl border bg-secondary/50 p-3">
      <div className="flex items-center gap-1.5">
        <Sparkles className="size-4 text-seal" />
        <h2 className="font-display text-[15px] font-semibold">为班级推荐清单</h2>
      </div>
      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
        已避开本班布置过的文章。采用后先存为草稿，由你决定是否发布；发布篇数不限。
      </p>
      <div role="group" aria-label="选择班级" className="mt-2 flex gap-2 overflow-x-auto">
        {state.classes.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === cls.id}
            onClick={() => {
              setClassId(c.id);
              setOpen(null);
            }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-medium",
              c.id === cls.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-primary">
        {cls.name} · 本月已发布 {st.used} 篇
        {levels.length ? ` · 班里孩子 L${Math.min(...levels)}–L${Math.max(...levels)}，每篇都有对应版本` : ""}
      </p>
      {recs.length === 0 ? (
        <p className="mt-3 rounded-xl bg-card p-3 text-xs leading-5 text-muted-foreground">
          暂时没有新的推荐，可以自己创建清单。
        </p>
      ) : (
        <div className="mt-2 space-y-2">
          {recs.map((r) => (
            <div key={r.key} className="rounded-xl border bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 font-display text-sm font-semibold">{r.title}</h3>
                <Tag tone="seal">{r.source}</Tag>
              </div>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">推荐理由：{r.reason}</p>
              {open === r.key ? (
                <ol className="mt-2 space-y-1 rounded-lg bg-muted p-2 text-xs">
                  {r.articleIds.map((aid, i) => (
                    <li key={aid}>
                      <button type="button" className="text-left hover:text-primary" onClick={() => push(art(aid))}>
                        {i + 1}. {getArticle(aid)?.title}
                        <span className="text-muted-foreground"> · {getArticle(aid)?.topic}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : null}
              <div className="mt-2 flex items-center justify-between gap-2">
                <button type="button" className="text-xs text-primary" onClick={() => setOpen(open === r.key ? null : r.key)}>
                  {open === r.key ? "收起" : `看看这 ${r.articleIds.length} 篇`}
                </button>
                <Button size="sm" onClick={() => adopt(r)}>
                  采用为草稿
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ---------- 家庭端：免费额度、推荐、会员 ----------

export function QuotaStrip() {
  const { state, push } = useProto();
  const left = freeReadsLeft(state.selfReads.length, state.bonusReads);
  const limit = FREE_SELF_READS + state.bonusReads;
  return (
    <button
      type="button"
      aria-label="会员与免费额度"
      onClick={() => push({ s: "member" })}
      className="mx-4 mt-4 grid w-[calc(100%-2rem)] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border bg-card p-3 text-left"
    >
      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold">
          {state.isMember ? "会员 · 全部文章畅读" : left > 0 ? `清单以外的文章：本月还能免费读 ${left} 篇` : "本月免费自选已读完"}
        </span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {state.isMember ? "往期亲子听也已解锁" : `每月免费 ${limit} 篇 · 老师的清单不占用`}
        </span>
      </span>
      <span className="flex shrink-0 items-center text-xs font-medium text-seal">
        {state.isMember ? "查看" : left > 0 ? "了解会员" : "去解锁"}
        <ChevronRight className="size-3.5" />
      </span>
    </button>
  );
}

export function FamilyRecs() {
  const { state, push } = useProto();
  const child = activeChild(state);
  const assigned = child.classId ? classLists(state, child.classId).flatMap((l) => l.liveIds) : [];
  const member = state.classes.flatMap((c) => c.members).find((m) => m.childId === child.id);
  const weak = member ? weakestSkill([member.acc]) : null;
  const recs = recommendArticles({
    articles: ARTICLES,
    interests: child.topics,
    done: childDone(state, child.id),
    assigned,
    weakSkill: weak?.skill ?? null,
    today: TODAY_LABEL,
  });
  const top = recs[0];
  const topArticle = top ? getArticle(top.id) : undefined;
  const more = recs.slice(1, 5);
  const world = ARTICLES.filter((a) => FOCUS_TOPICS.includes(a.topic));
  const lists = state.lists
    .filter((l) => l.published && l.classId !== child.classId && !state.following.includes(l.id))
    .sort((a, b) => b.followers - a.followers)
    .slice(0, 2);
  return (
    <div>
      <SectionTitle>为{child.name}推荐</SectionTitle>
      <p className="-mt-1 mb-2 px-4 text-[11px] text-muted-foreground">
        按 L{child.level}、兴趣和最近的答题情况挑选，不重复老师已经布置的文章。
      </p>
      {top && topArticle ? (
        <button
          type="button"
          onClick={() => push(art(top.id))}
          className="mx-4 block w-[calc(100%-2rem)] rounded-2xl bg-primary p-4 text-left text-primary-foreground"
        >
          <span className="text-[11px] opacity-85">今日首选 · {top.reason}</span>
          <span className="mt-1 block font-display text-lg leading-7 font-bold">{topArticle.title}</span>
          <span className="mt-1 block text-xs opacity-85">{topArticle.summary}</span>
          <span className="mt-3 flex items-center justify-between text-[11px] opacity-90">
            <span>
              L{child.level} 版本 · {topArticle.minutes} 分钟
            </span>
            <span className="font-medium">开始读 →</span>
          </span>
        </button>
      ) : (
        <p className="mx-4 rounded-xl border bg-card p-3 text-xs text-muted-foreground">推荐的文章都读完了，明天再来看看。</p>
      )}
      <div className="mt-2.5 flex gap-2.5 overflow-x-auto px-4 pb-1">
        {more.map((r) => {
          const a = getArticle(r.id);
          return a ? <DiscoveryCard key={r.id} article={a} reason={r.reason} className="w-40 shrink-0" onClick={() => push(art(r.id))} /> : null;
        })}
      </div>

      <SectionTitle>看世界 · 时事、AI 与机器人</SectionTitle>
      <div className="flex gap-2.5 overflow-x-auto px-4 pb-1">
        {world.map((a) => (
          <DiscoveryCard key={a.id} article={a} className="w-40 shrink-0" onClick={() => push(art(a.id))} />
        ))}
      </div>

      {lists.length > 0 ? (
        <>
          <SectionTitle
            action={
              <button type="button" className="text-xs text-primary" onClick={() => push({ s: "plaza" })}>
                全部清单 →
              </button>
            }
          >
            别的老师也在推荐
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

export function Member() {
  const { state } = useProto();
  const left = freeReadsLeft(state.selfReads.length, state.bonusReads);
  const limit = FREE_SELF_READS + state.bonusReads;
  return (
    <Page title="会员与免费额度">
      <div className="space-y-3 p-4">
        <Card>
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">{state.isMember ? "会员已开通" : "本月免费自选"}</span>
            {state.isMember ? <Tag tone="primary">畅读中</Tag> : <span className="text-muted-foreground">还剩 {left} / {limit} 篇</span>}
          </div>
          {state.isMember ? null : (
            <div className="mt-2">
              <Bar value={limit ? ((limit - left) / limit) * 100 : 0} tone={left === 0 ? "seal" : "primary"} />
            </div>
          )}
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            老师布置的清单始终免费，不占用免费篇数。每邀请 1 个新家庭多 {INVITE_BONUS} 篇。
          </p>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold">会员可以</h2>
          <ul className="mt-2 space-y-1.5 text-xs leading-5 text-muted-foreground">
            <li>· 读全部文章的 L1–L6 版本，不限篇数</li>
            <li>· 回听 7 天以前的亲子听节目</li>
            <li>· 一个账号，家里几个孩子的档案都能用</li>
          </ul>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Lock className="size-3" />
            付款需要家长确认。
          </p>
        </Card>
        <MemberOffer />
      </div>
    </Page>
  );
}
