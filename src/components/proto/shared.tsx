import { Check, Search, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, getArticle, gradeName, LEVELS, tierOf, toLevel, TOPICS, type Article, type Level } from "@/lib/proto/data";
import { addDays, dateLabel } from "@/lib/proto/dates";
import { FOCUS_TOPICS, relatedArticles, searchArticles, type ArticleRec } from "@/lib/proto/recommend";
import { activeChild, art, childDone, recordRead, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { ArticleCover } from "./article-cover";
import { Chips, Cover, Empty, Page, Sheet, Tag } from "./ui";

/** 示例文章的更新日期：按今天往前推算成真实日期。 */
const articleDate = (a: Article, today: string) => dateLabel(addDays(today, -a.daysAgo));

// ---------- 文章卡片 ----------

export function ArticleCard({ article, onClick, extra }: { article: Article; onClick: () => void; extra?: React.ReactNode }) {
  const { state } = useProto();
  const done = childDone(state, activeChild(state).id).includes(article.id);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted/60"
    >
      <ArticleCover articleId={article.id} className="size-14 shrink-0 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[15px] font-semibold">{article.title}</span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{article.summary}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Tag>{article.topic}</Tag>
          <Tag>{article.minutes} 分钟</Tag>
          {extra}
        </span>
      </span>
      {done ? (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3.5" />
        </span>
      ) : null}
    </button>
  );
}

export function FeaturedArticleCard({ article: a, onClick, reason }: { article: Article; onClick: () => void; reason: string }) {
  const { today } = useProto();
  return <button data-testid="featured-recommendation" type="button" onClick={onClick} className="group mx-4 block w-[calc(100%-2rem)] overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md" aria-label={`阅读推荐：${a.title}`}>
    <span className="relative block aspect-[16/10] overflow-hidden bg-muted">
      <ArticleCover articleId={a.id} priority className="transition-transform duration-500 group-hover:scale-[1.025]" />
      <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-semibold text-foreground shadow-sm">{a.topic}</span>
    </span>
    <span className="block p-4">
      <span className="block text-[10px] font-semibold tracking-wide text-seal">{reason}</span>
      <span className="mt-2 block font-display text-xl font-bold leading-7">{a.title}</span>
      <span className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{a.summary}</span>
      <span className="mt-3 flex items-center justify-between gap-3 text-[10px] text-muted-foreground"><span>示例文章 · {articleDate(a, today)} · 约 {a.minutes} 分钟</span><span className="font-semibold text-primary">开始阅读 →</span></span>
    </span>
  </button>;
}

export function DiscoveryCard({ article: a, onClick, reason }: { article: Article; onClick: () => void; reason?: string }) {
  const { today } = useProto();
  return <button type="button" onClick={onClick} className="group min-w-0 overflow-hidden rounded-xl border bg-card text-left transition-shadow hover:shadow-md" aria-label={`阅读：${a.title}`}>
    <span className="relative block aspect-[4/3] overflow-hidden bg-muted">
      <ArticleCover articleId={a.id} className="transition-transform duration-300 group-hover:scale-[1.03]" />
      <span className="absolute left-2 top-2 rounded-full bg-card/90 px-2 py-1 text-[9px] font-semibold text-foreground shadow-sm">{a.topic}</span>
      <span className="absolute right-2 top-2 rounded-full bg-card/90 px-2 py-1 text-[9px] text-muted-foreground shadow-sm">{articleDate(a, today)}</span>
    </span>
    <span className="block p-2.5">{reason ? <span title={reason} className="mb-1 block truncate text-[10px] font-medium text-seal">{reason}</span> : null}<span className="line-clamp-2 block min-h-10 font-display text-[14px] leading-5 font-bold">{a.title}</span><span className="mt-1 line-clamp-2 block min-h-8 text-[10px] leading-4 text-muted-foreground">{a.summary}</span><span className="mt-2 flex justify-between gap-1 text-[10px] text-muted-foreground"><span>{a.minutes} 分钟 · {a.topic}</span><span className="shrink-0 font-medium text-primary">读一读 ↗</span></span></span>
  </button>;
}

/** 首页第 4 步「接着探索」：默认是其余的推荐文章（不含今日首选和已读完的）；也可以搜索或按话题找。 */
export function Explore({ recs }: { recs: ArticleRec[] }) {
  const { push } = useProto();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("全部");
  const browsing = topic === "全部" && q.trim() === "";
  const found = browsing ? [] : searchArticles(ARTICLES, q, topic === "全部" ? null : topic);
  return (
    <section aria-label="接着探索">
      <div className="mx-4 mt-6 mb-1 flex items-end justify-between">
        <h2 className="font-display text-[15px] font-semibold">接着探索</h2>
        <span className="text-[10px] text-muted-foreground">{browsing ? `${recs.length} 篇` : `找到 ${found.length} 篇`} · 示例文章</span>
      </div>
      <div className="px-4 pt-2 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input aria-label="搜索文章" value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索文章，例如“太空”" className="rounded-full bg-card pl-9" />
        </div>
      </div>
      <Chips label="按话题筛选" options={["全部", ...TOPICS]} value={topic} onChange={setTopic} />
      {browsing ? (
        recs.length === 0 ? <Empty>推荐的文章都读完了，可以搜一搜或换个话题再看一遍。</Empty> : (
          <div className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
            {recs.map((r) => {
              const a = getArticle(r.id);
              return a ? <DiscoveryCard key={r.id} article={a} reason={r.reason} onClick={() => push(art(r.id))} /> : null;
            })}
          </div>
        )
      ) : found.length === 0 ? (
        <Empty>没有找到相关文章，换个关键词试试。</Empty>
      ) : (
        <div className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
          {found.map((a) => <DiscoveryCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}
        </div>
      )}
      <div className="h-6" />
    </section>
  );
}

// ---------- 阅读页 ----------

export function Reader({ id }: { id: string }) {
  const { state, today, update, pop, replace, requireLogin } = useProto();
  const child = activeChild(state);
  const a = getArticle(id);
  const [level, setLevel] = useState<Level>(child.level);
  const [sharing, setSharing] = useState(false);
  const [finished, setFinished] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  if (!a) {
    return (
      <Page title="文章">
        <Empty>这篇文章不存在。</Empty>
      </Page>
    );
  }

  const paragraphs = a.versions[tierOf(level)];
  const alreadyDone = childDone(state, child.id).includes(id);
  const related = relatedArticles(ARTICLES, id, childDone(state, child.id));

  // 不登录、不答题也能完成：游客记在本机的游客记录里，登录后记在当前孩子档案里。
  const finish = () => {
    update((s) => recordRead(s, id, today));
    setFinished(true);
  };

  const footer = (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
      <Button variant="outline" onClick={() => setSharing(true)}>
        <Share2 />
        分享
      </Button>
      <Button onClick={finish}>{alreadyDone ? "再读完一遍" : "完成阅读"}</Button>
    </div>
  );

  return (
    <Page
      title={a.topic}
      footer={footer}
      overlay={<>
        <Sheet open={finished} onClose={pop} title="读完啦">
          <p className="text-sm leading-6">
            《{a.title}》读完了，已记到{state.loggedIn ? `${child.name}的阅读记录` : "这台设备的游客记录"}（{dateLabel(today)}）。
          </p>
          {!state.loggedIn ? (
            <button type="button" className="mt-1 text-xs font-medium text-primary" onClick={() => requireLogin(() => toast.success("游客记录已转入新建的孩子档案"))}>
              想按孩子分开保存？建立家庭档案
            </button>
          ) : null}
          {related.length > 0 ? (
            <>
              <p className="mt-3 text-xs text-muted-foreground">还想了解更多，可以接着看：</p>
              <div className="mt-2 overflow-hidden rounded-2xl border bg-card">
                {related.map((x) => <ArticleCard key={x.id} article={x} onClick={() => replace(art(x.id))} />)}
              </div>
            </>
          ) : null}
          <Button variant="outline" className="mt-3 w-full" onClick={pop}>今天先读到这里</Button>
        </Sheet>
        <Sheet open={sharing} onClose={() => setSharing(false)} title="分享卡片预览">
          <div className="rounded-2xl border bg-background p-4">
            <div className="flex items-center gap-3">
              <Cover topic={a.topic} />
              <div className="min-w-0">
                <div className="truncate font-display font-semibold">{a.title}</div>
                <div className="truncate text-xs text-muted-foreground">{a.summary}</div>
              </div>
            </div>
            <div className="mt-3 text-[11px] text-muted-foreground">知世少年 · 适合小学 1–6 年级</div>
          </div>
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
            <li>· 卡片只包含文章标题和简介，不包含孩子的姓名和作答</li>
            <li>· 微信分享尚未接入，这里只能预览卡片，不会发送</li>
          </ul>
          <Button variant="outline" className="mt-3 w-full" onClick={() => setSharing(false)}>知道了</Button>
        </Sheet>
      </>}
    >
      <article className="px-5 pt-4 pb-8">
        <h2 className="font-display text-2xl leading-9 font-bold">{a.title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>示例文章</span>
          <span>·</span>
          <span>{articleDate(a, today)}</span>
          <span>·</span>
          <span>约 {a.minutes} 分钟</span>
        </div>
        {FOCUS_TOPICS.includes(a.topic) ? <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">示例内容，不是真实新闻。正式发布时在这里标注来源、事件日期和更新日期。</p> : null}

        <div className="mt-4 rounded-xl bg-muted p-2">
          <div className="mb-1.5 px-1 text-[11px] text-muted-foreground">
            {gradeName(child.grade)}默认读 L{child.level}，觉得轻松可以挑战更高等级
          </div>
          {level < 6 && <Button size="sm" variant="outline" className="mb-2 w-full" onClick={() => setLevel(toLevel(level + 1))}>挑战更高等级 · L{level + 1}</Button>}
          <div role="group" aria-label="阅读等级" className="grid grid-cols-6 gap-1">
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === level}
                onClick={() => setLevel(l)}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-semibold",
                  l === level ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground",
                )}
              >
                L{l}
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
            <span>L{level} · {gradeName(level)}{level > child.level ? " · 挑战中，不改变所在年级" : ""}</span>
            {level !== child.level ? <button type="button" className="shrink-0 font-medium text-primary" onClick={() => setLevel(child.level)}>回到 L{child.level}</button> : null}
          </div>
          <p className="mt-1 px-1 text-[10px] leading-4 text-muted-foreground">原型正文只有三档示例：L1–2、L3–4、L5–6 各共用一份，还没有六套独立正文。</p>
        </div>

        <div className="relative mt-5 space-y-4 font-display text-[17px] leading-9">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground">文章朗读尚未接入，目前只有文字。</p>

        <section className="mt-8">
          <h3 className="font-display text-base font-semibold">想一想（可选）</h3>
          <p className="mt-1 text-xs text-muted-foreground">不答也能完成阅读，不计分，也不保存选了什么。</p>
          {a.questions.map((qu, qi) => {
            const pick = answers[qi];
            return (
              <div key={qu.q} className="mt-4">
                <div className="text-sm font-medium">
                  {qi + 1}. {qu.q}
                </div>
                <div className="mt-2 space-y-2">
                  {qu.options.map((o, oi) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={pick === oi}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      className={cn(
                        "w-full rounded-xl border px-3 py-2.5 text-left text-sm",
                        pick !== undefined && oi === qu.answer && "border-primary bg-secondary font-medium",
                        pick === oi && oi !== qu.answer && "border-dashed bg-muted",
                      )}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                {pick !== undefined ? (
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {pick === qu.answer ? "想对了。" : `文章里说的是「${qu.options[qu.answer] ?? ""}」。回到文章找一找，是哪一句讲到的？`}
                  </p>
                ) : null}
              </div>
            );
          })}
        </section>
      </article>
    </Page>
  );
}
