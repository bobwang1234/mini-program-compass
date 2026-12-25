import { Check, FileText, Headphones, MessageCircleHeart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getArticle } from "@/lib/proto/data";
import { dateLabel, weekDates } from "@/lib/proto/dates";
import { episodeMinutes, episodeOn, WEEKDAYS } from "@/lib/proto/listen";
import { heardDates, listenTier, segmentsDone, weekListenDays } from "@/lib/proto/rules";
import { activeChild, art, listenLog, markHeard, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { Empty, Page, Tag } from "./ui";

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

/** 首页第 1 步「今日亲子听」。原型没有音频：打开的是分段文字稿，不显示播放状态。 */
export function ListenHero() {
  const { state, today, push } = useProto();
  const ep = episodeOn(today, state.anchor);
  if (!ep) return null;
  const done = segmentsDone(listenLog(state), today);
  const all = done.length >= ep.segments.length;
  const next = ep.segments.findIndex((_, i) => !done.includes(i));
  const cta = all ? "今天听过了 · 再看一遍" : done.length > 0 ? `接着看第 ${next + 1} 段` : "打开今天的节目";
  return (
    <section aria-label="今日亲子听" className="mx-4 mt-3 overflow-hidden rounded-2xl bg-primary text-primary-foreground">
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] opacity-85">
          <span className="flex items-center gap-1.5">
            <Headphones className="size-3.5" />
            今日亲子听 · {dateLabel(today)}
          </span>
          <span>示例节目</span>
        </div>
        <h2 className="mt-2 font-display text-xl leading-7 font-bold">{ep.title}</h2>
        <p className="mt-1 text-xs opacity-85">{ep.hook}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ep.tags.map((t) => (
            <span key={t} className="rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[11px]">
              {t}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-card text-sm font-semibold text-primary"
          onClick={() => push({ s: "listen", date: today })}
        >
          <FileText className="size-4" />
          {cta}
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 bg-foreground/15 px-4 py-2 text-[11px]">
        <span>{done.length > 0 ? `今天一起听过了 ✓ · ${done.length}/${ep.segments.length} 段` : "只有几分钟？听一段也算今天听过"}</span>
        <span className="shrink-0 opacity-80">音频未接入 · 文字稿</span>
      </div>
    </section>
  );
}

/** 节目页：分段文字稿、两档表达、聊一句、同主题文章。没有播放器。 */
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

        <div className="mt-4 rounded-2xl border border-dashed bg-card p-3 text-xs leading-6 text-muted-foreground">
          <b className="text-foreground">音频尚未接入。</b>这一期先用文字稿呈现，可以读给孩子听；页面上没有播放器，也不会显示播放进度。节目计划时长约 {episodeMinutes(ep)} 分钟。
        </div>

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

        <div className="mt-4 rounded-2xl bg-secondary p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary-foreground">
            <MessageCircleHeart className="size-4" />
            和孩子聊一句
          </div>
          <p className="mt-2 font-display text-lg leading-8 font-bold">{ep.talk}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">没有标准答案，不用打分。</p>
        </div>
        {related ? (
          <Button className="mt-3 w-full" onClick={() => push(art(related.id))}>
            听完读一篇：《{related.title}》
          </Button>
        ) : null}
        <p className="mt-4 text-[11px] leading-5 text-muted-foreground">每日更新提醒：尚未接入微信订阅消息，暂时不能订阅。</p>
      </div>
    </Page>
  );
}
