import { Check, Headphones, Play, RotateCcw, RotateCw, Sunrise } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getArticle } from "@/lib/proto/data";
import { dateLabel, weekDates } from "@/lib/proto/dates";
import { episodeMinutes, episodeOn, WEEKDAYS } from "@/lib/proto/listen";
import { heardDates, listenTier, segmentsDone, weekListenDays } from "@/lib/proto/rules";
import { activeChild, art, listenLog, markHeard, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { Empty, Page, Tag } from "./ui";
import { TalkSection } from "./talk";

/** 本周（周一到周日）哪几天一起听过。只做记录，没有目标和连续天数。 */
export function WeekDots() {
  const { state, today } = useProto();
  const log = listenLog(state);
  const heard = heardDates(log);
  return (
    <div>
      <div className="text-sm font-semibold">本周一起听了 {weekListenDays(log, today)} 天</div>
      <div className="mt-3 flex justify-between" role="img" aria-label="本周收听记录">
        {weekDates(today).map((date, i) => {
          const on = heard.includes(date);
          return (
            <div key={date} className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex size-7 items-center justify-center rounded-full text-[11px]",
                  on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  date === today && !on && "ring-2 ring-seal",
                )}
              >
                {on ? <Check className="size-3.5" /> : null}
              </div>
              <div className={cn("text-[11px]", date === today ? "font-semibold text-seal" : "text-muted-foreground")}>
                {date === today ? "今天" : WEEKDAYS[i]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 首页场景化节目入口；不显示虚假播放状态，完整节目在详情页。 */
export function ListenHero() {
  const { state, today, push } = useProto();
  const ep = episodeOn(today, state.anchor);
  if (!ep) return null;
  const done = segmentsDone(listenLog(state), today);
  const all = done.length >= ep.segments.length;
  const next = ep.segments.findIndex((_, i) => !done.includes(i));
  const cta = all ? "今天听过了 · 再看一遍" : done.length > 0 ? `接着看第 ${next + 1} 段` : "打开今天的节目";
  return <section aria-label="今日亲子听" className="mx-4 mb-2">
    <button type="button" aria-label={cta} onClick={() => push({ s: "listen", date: today })}
      className="w-full overflow-hidden rounded-xl border bg-card text-left text-card-foreground transition-colors hover:border-primary/30 active:bg-muted">
      <span className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 px-3.5 pt-3 pb-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Headphones className="size-4" /></span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] leading-4">
            <span className="font-medium text-primary">今日亲子听</span>
            <span className="text-muted-foreground">文字稿 · 音频未接入</span>
          </span>
          <span className="mt-1 block line-clamp-2 text-sm font-semibold leading-5" title={ep.title}>{ep.title}</span>
          {done.length > 0 ? <span className="mt-1 block text-[10px] text-primary">{cta}</span> : null}
        </span>
        <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Play className="size-4" /></span>
      </span>
      <span className="mx-3.5 flex items-start gap-1.5 border-t border-border/60 py-2 text-[11px] leading-5 text-muted-foreground">
        <Sunrise className="mt-0.5 size-3.5 shrink-0 text-primary/70" />
        <span>吃着早餐、走在送娃路上，或是睡前窝在一起，陪孩子听一会儿，聊聊今天的新发现。</span>
      </span>
    </button>
  </section>;
}

/** 播放页原型：控件未接入，不模拟进度；保留文字稿与亲子讨论。 */
export function ListenPage({ date }: { date: string }) {
  const { state, today, update, push } = useProto();
  const ep = episodeOn(date, state.anchor);
  if (!ep) {
    return (
      <Page title="亲子听">
        <Empty>这一天没有节目。</Empty>
      </Page>
    );
  }
  const child = activeChild(state);
  const tier = state.tier ?? listenTier(child.grade);
  const done = segmentsDone(listenLog(state), date);
  const related = getArticle(ep.relatedId);
  return (
    <Page title={`亲子听 · ${dateLabel(date, today)}`}>
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag tone="primary">{date === today ? "今天" : dateLabel(date, today)}</Tag>
          {ep.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
          <Tag>示例节目，不是真实新闻</Tag>
        </div>
        <h2 className="mt-3 font-display text-xl leading-8 font-bold">{ep.title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{ep.hook}</p>

        <section aria-label="节目播放" className="mt-4 rounded-2xl border bg-card px-4 py-6 text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-secondary text-primary"><Headphones className="size-9" /></div>
          <p className="mt-4 text-sm font-semibold">陪孩子听懂今天的新鲜事</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{tier === "low" ? "低年级版" : "高年级版"} · 计划约 {episodeMinutes(ep)} 分钟</p>
          <div role="group" aria-label="播放控件（未接入）" className="mt-5 flex items-center justify-center gap-7">
            <button type="button" disabled aria-label="后退 15 秒（音频未接入）" className="flex size-10 items-center justify-center text-muted-foreground opacity-40"><RotateCcw className="size-5" /></button>
            <button type="button" disabled aria-label="播放（音频未接入）" className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-40"><Play className="size-6" /></button>
            <button type="button" disabled aria-label="前进 15 秒（音频未接入）" className="flex size-10 items-center justify-center text-muted-foreground opacity-40"><RotateCw className="size-5" /></button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground"><b className="text-foreground">播放页原型 · 音频未接入</b></p>
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">播放控件暂不可用，可先查看下方文字稿。<br />不自动播放，不生成模拟进度或收听记录。</p>
        </section>

        <div className="mt-4 flex items-center justify-between gap-2">
          <h3 className="font-display text-[15px] font-semibold">节目单</h3>
          <div role="group" aria-label="节目版本" className="flex rounded-full bg-muted p-0.5 text-xs">
            {(["low", "high"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tier === t}
                className={cn("rounded-full px-3 py-1", tier === t && "bg-card font-semibold text-primary shadow-xs")}
                onClick={() => update((s) => ({ ...s, tier: t }))}
              >
                {t === "low" ? "低年级版" : "高年级版"}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-0.5 mb-2 text-[11px] text-muted-foreground">
          每一段都能单独听懂，时间不够就只听一段。{tier === "low" ? "低年级版适合 1–3 年级" : "高年级版适合 4–6 年级"}，默认按所在年级选择。
        </p>
        <div className="space-y-2">
          {ep.segments.map((sg, i) => {
            const heard = done.includes(i);
            return (
              <section key={sg.title} aria-label={`第 ${i + 1} 段：${sg.title}`} className="rounded-2xl border bg-card p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] text-seal">{sg.kind}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">计划约 {sg.minutes} 分钟</span>
                </div>
                <div className="mt-0.5 text-sm font-semibold">{sg.title}</div>
                <p className="mt-2 font-display text-sm leading-7">{sg.script[tier]}</p>
                <Button
                  size="sm"
                  variant={heard ? "secondary" : "outline"}
                  className="mt-3"
                  disabled={heard}
                  onClick={() => update((s) => markHeard(s, date, i, today))}
                >
                  {heard ? <Check /> : null}
                  {heard ? "这一段听完了" : "标记这一段听完了"}
                </Button>
              </section>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
          没有音频时由家长手动标记。标记一段，就记为{dateLabel(today)}一起听过；记录{state.loggedIn ? "全家共用" : "保存在这台设备的游客记录里"}。
        </p>

        <TalkSection key={ep.id} episode={ep} />
        {related ? (
          <Button className="mt-3 w-full" onClick={() => push(art(related.id))}>
            延伸阅读：《{related.title}》
          </Button>
        ) : null}
        <p className="mt-4 text-[11px] leading-5 text-muted-foreground">每日更新提醒：尚未接入微信订阅消息，暂时不能订阅。</p>
      </div>
    </Page>
  );
}
