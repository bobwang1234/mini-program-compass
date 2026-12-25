import { Bell, Car, Check, Coffee, FastForward, Headphones, MessageCircleHeart, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getArticle } from "@/lib/proto/data";
import {
  dateLabel,
  EPISODES,
  episodeMinutes,
  episodeSeconds,
  getEpisode,
  segmentAt,
  segmentStart,
  TODAY,
  todayEpisode,
  WEEK_START,
  WEEKDAYS,
  type Episode,
} from "@/lib/proto/listen";
import { listenStreak, listenTier, weekListen } from "@/lib/proto/rules";
import { activeChild, art, seekListen, tickListen, toggleListen, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { Bar, Card, Empty, Page, Sheet, Tag } from "./ui";

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
const REMIND_TIMES = [
  { time: "7:10", scene: "早餐时" },
  { time: "7:40", scene: "上学路上" },
  { time: "20:30", scene: "睡前" },
];

/** 播放计时器：放在手机外层，切换页面后节目继续播放。原型没有真实声音。 */
export function ListenTicker() {
  const { state, update } = useProto();
  const { playingId, speed } = state.listen;
  useEffect(() => {
    if (!playingId) return;
    const t = setInterval(() => update((s) => tickListen(s, 20 * speed)), 400);
    return () => clearInterval(t);
  }, [playingId, speed, update]);
  return null;
}

/** 本周收听圆点。 */
export function WeekDots() {
  const { state } = useProto();
  const heard = state.listen.heardDays;
  return (
    <div className="flex justify-between" role="img" aria-label="本周收听记录">
      {WEEKDAYS.map((d, i) => {
        const day = WEEK_START + i;
        const on = heard.includes(day);
        return (
          <div key={d} className="flex flex-col items-center gap-1">
            <div
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-[11px]",
                on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                day === TODAY && !on && "ring-2 ring-seal",
              )}
            >
              {on ? <Check className="size-3.5" /> : null}
            </div>
            <div className={cn("text-[11px]", day === TODAY ? "font-semibold text-seal" : "text-muted-foreground")}>
              {day === TODAY ? "今天" : d}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 首页顶部的「今日亲子听」入口：一键播放，是每天打开的第一理由。 */
export function ListenHero({ linkToHub = true }: { linkToHub?: boolean }) {
  const { state, update, push } = useProto();
  const ep = todayEpisode();
  if (!ep) return null;
  const L = state.listen;
  const total = episodeSeconds(ep);
  const pos = L.pos[ep.id] ?? 0;
  const heard = L.heardEpisodes.includes(ep.id);
  const playing = L.playingId === ep.id;
  const week = weekListen(L.heardDays, WEEK_START);
  const left = Math.max(1, Math.ceil((total - pos) / 60));
  const cta = playing ? "正在播放" : heard ? "再听一遍" : pos > 0 ? `继续听 · 还剩 ${left} 分钟` : "一键播放";
  return (
    <section aria-label="今日亲子听" className="mx-4 mt-3 overflow-hidden rounded-2xl bg-primary text-primary-foreground">
      <div className="p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] opacity-85">
          <span className="flex items-center gap-1.5">
            <Headphones className="size-3.5" />
            今日亲子听 · 第 {ep.no} 期 · {dateLabel(ep.day)}
          </span>
          <span>约 {episodeMinutes(ep)} 分钟</span>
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
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <button
            type="button"
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-card text-sm font-semibold text-primary"
            onClick={() => {
              if (!playing) update((s) => toggleListen(s, ep.id));
              push({ s: "listen", id: ep.id });
            }}
          >
            {heard && !playing ? <RotateCcw className="size-4" /> : <Play className="size-4" />}
            {cta}
          </button>
          <button
            type="button"
            className="h-11 rounded-xl border border-primary-foreground/40 px-3 text-xs"
            onClick={() => push({ s: "listen", id: ep.id })}
          >
            看节目单
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 bg-foreground/15 px-4 py-2 text-[11px]">
        <span>
          {heard ? "今天一起听过了 ✓" : "早餐、上学路上，不用看屏幕"} · 本周 {week.days}/{week.goal} 天
        </span>
        {linkToHub ? <button type="button" className="shrink-0 font-semibold underline-offset-2 hover:underline" onClick={() => push({ s: "listenHub" })}>本周记录与往期 →</button> : <span className="opacity-80">每天约 15 分钟</span>}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-primary-foreground/15 px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] opacity-85">
          <Bell className="size-3.5 shrink-0" />
          {L.reminder.on ? `已订阅 · ${L.reminder.time} 提醒（演示）` : "订阅更新，不错过每天的亲子时光"}
        </span>
        <button
          type="button"
          className="shrink-0 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-semibold"
          onClick={() => {
            if (L.reminder.on) {
              push({ s: "listenReminder" });
            } else {
              update((s) => ({ ...s, listen: { ...s.listen, reminder: { ...s.listen.reminder, on: true } } }));
              toast.success(`已订阅，${L.reminder.time} 提醒（演示，不会实际发送）`);
            }
          }}
        >
          {L.reminder.on ? "订阅设置" : "一键订阅"}
        </button>
      </div>
    </section>
  );
}

/** 本周记录和连续收听合成一张紧凑卡片；只做习惯记录，不兑换任何东西。 */
function ListenProgress() {
  const { state, familyAction } = useProto();
  const days = state.listen.heardDays;
  const week = weekListen(days, WEEK_START);
  const streak = listenStreak(days, TODAY);
  return (
    <section aria-label="本周收听记录" className="mx-4 mt-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">本周一起听了 {week.days} 天</h2>
        <Tag tone="primary">已连续 {streak} 天</Tag>
      </div>
      <div className="mt-3"><WeekDots /></div>
      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">每周目标 {week.goal} 天，漏一天不清零；听到大部分才算一起听过。收听记录不计入老师作业。</p>
      {!state.familyLoggedIn ? <button type="button" className="mt-2 text-xs font-medium text-primary" onClick={() => familyAction("save", () => toast.success("收听记录已保存（演示）"))}>登录后保留收听记录</button> : null}
    </section>
  );
}

/** 底部迷你播放条：边听边浏览其他内容。 */
export function MiniPlayer() {
  const { state, update, push } = useProto();
  const L = state.listen;
  const id = L.playingId ?? L.celebrate;
  const ep = id ? getEpisode(id) : undefined;
  if (!ep) return null;
  const playing = L.playingId === ep.id;
  return (
    <div className="mb-2 flex items-center gap-2 rounded-xl bg-secondary px-3 py-2">
      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => push({ s: "listen", id: ep.id })}>
        <span className="block truncate text-xs font-semibold text-secondary-foreground">{ep.title}</span>
        <span className="block text-[10px] text-muted-foreground">
          {playing ? `正在播放 · ${clock(L.pos[ep.id] ?? 0)} / ${clock(episodeSeconds(ep))}` : "听完了 · 点开看亲子话题"}
        </span>
      </button>
      {playing ? (
        <button
          type="button"
          aria-label="暂停亲子听"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
          onClick={() => update((s) => toggleListen(s, ep.id))}
        >
          <Pause className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

function EpisodeRow({ ep }: { ep: Episode }) {
  const { state, push } = useProto();
  const heard = state.listen.heardEpisodes.includes(ep.id);
  return (
    <button
      type="button"
      onClick={() => push({ s: "listen", id: ep.id })}
      className="flex w-full items-center gap-3 border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted/60"
    >
      <span className="w-11 shrink-0 text-center">
        <span className="block font-display text-lg leading-5 font-bold">{ep.day}</span>
        <span className="block text-[10px] text-muted-foreground">12月</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{ep.title}</span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {ep.tags.join(" · ")} · {episodeMinutes(ep)} 分钟
        </span>
      </span>
      {heard ? (
        <Tag tone="primary">已听</Tag>
      ) : (
        <Tag>可补听</Tag>
      )}
    </button>
  );
}

/** 「亲子听」页：从首页卡片进入，看今日一期、本周记录和往期。 */
export function ListenHub() {
  return (
    <Page title="每天 15 分钟 · 亲子听">
      <div className="pb-6">
        <ListenHero linkToHub={false} />
        <ListenProgress />
        <h2 className="mx-4 mt-5 mb-2 font-display text-[15px] font-semibold">往期回听</h2>
        <div className="mx-4 overflow-hidden rounded-2xl border bg-card">
          {EPISODES.filter((e) => e.day !== TODAY).map((e) => (
            <EpisodeRow key={e.id} ep={e} />
          ))}
        </div>
        <p className="mx-4 mt-2 text-[11px] leading-5 text-muted-foreground">全部往期都可以随时回听。</p>
      </div>
    </Page>
  );
}

/** 播放页。 */
export function ListenPlayer({ id }: { id: string }) {
  const { state, update, push } = useProto();
  const [big, setBig] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const ep = getEpisode(id);
  if (!ep) {
    return (
      <Page title="亲子听">
        <Empty>这一期节目不存在。</Empty>
      </Page>
    );
  }
  const L = state.listen;
  const child = activeChild(state);
  const tier = L.tier ?? listenTier(child.grade);
  const total = episodeSeconds(ep);
  const pos = L.pos[id] ?? 0;
  const playing = L.playingId === id;
  const current = segmentAt(ep, pos);
  const related = getArticle(ep.relatedId);
  const week = weekListen(L.heardDays, WEEK_START);
  const streak = listenStreak(L.heardDays, TODAY);
  const closeCelebrate = () => update((s) => ({ ...s, listen: { ...s.listen, celebrate: null } }));

  return (
    <Page
      title={`亲子听 · 第 ${ep.no} 期`}
      overlay={
        <Sheet open={L.celebrate === id} onClose={closeCelebrate} title="今天一起听过了">
          <Card>
            <div className="text-sm font-semibold">
              本周第 {week.days} 天 · 已连续 {streak} 天
            </div>
            <div className="mt-3">
              <WeekDots />
            </div>
          </Card>
          <div className="mt-3 rounded-2xl bg-secondary p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary-foreground">
              <MessageCircleHeart className="size-4" />
              下车前、放下筷子前，聊一句
            </div>
            <p className="mt-2 font-display text-lg leading-8 font-bold">{ep.talk}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">没有标准答案，不用打分，也不计入作业。</p>
          </div>
          {related ? (
            <Button
              className="mt-3 w-full"
              onClick={() => {
                closeCelebrate();
                push(art(related.id));
              }}
            >
              今晚读一读：《{related.title}》
            </Button>
          ) : null}
          {L.reminder.on ? null : (
            <Button
              variant="outline"
              className="mt-2 w-full"
              onClick={() => {
                update((s) => ({ ...s, listen: { ...s.listen, reminder: { ...s.listen.reminder, on: true } } }));
                toast.success(`明早 ${L.reminder.time} 提醒你（演示）`);
              }}
            >
              <Bell />
              明早 {L.reminder.time} 提醒我听下一期
            </Button>
          )}
          <Button
            variant="ghost"
            className="mt-1 w-full"
            onClick={() => toast.success("已分享给家人（演示），不含孩子信息")}
          >
            把这一期分享给家人
          </Button>
        </Sheet>
      }
    >
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag tone="primary">{dateLabel(ep.day)}</Tag>
          {ep.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
          <Tag>示例节目 · 原型无声音</Tag>
        </div>
        <h2 className={cn("mt-3 font-display leading-8 font-bold", big ? "text-2xl" : "text-xl")}>{ep.title}</h2>
        {big ? null : <p className="mt-1 text-xs text-muted-foreground">{ep.hook}</p>}

        <div className="mt-4 rounded-2xl border bg-card p-4">
          <div className="text-xs text-muted-foreground">
            {ep.segments[current]?.kind} · 第 {current + 1}/{ep.segments.length} 段
          </div>
          <div className="mt-1 text-sm font-semibold">{ep.segments[current]?.title}</div>
          <div className="mt-3">
            <Bar value={(pos / total) * 100} />
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
            <span data-testid="listen-pos">{clock(pos)}</span>
            <span>{clock(total)}</span>
          </div>
          <div className="mt-3 flex items-center justify-center gap-5">
            <button
              type="button"
              aria-label="后退 15 秒"
              className={cn("flex items-center justify-center rounded-full border", big ? "size-16" : "size-11")}
              onClick={() => update((s) => seekListen(s, id, pos - 15))}
            >
              <RotateCcw className={big ? "size-7" : "size-5"} />
            </button>
            <button
              type="button"
              aria-label={playing ? "暂停" : "播放"}
              className={cn(
                "flex items-center justify-center rounded-full bg-primary text-primary-foreground",
                big ? "size-28" : "size-16",
              )}
              onClick={() => update((s) => toggleListen(s, id))}
            >
              {playing ? <Pause className={big ? "size-12" : "size-7"} /> : <Play className={big ? "size-12" : "size-7"} />}
            </button>
            <button
              type="button"
              aria-label="下一段"
              className={cn("flex items-center justify-center rounded-full border", big ? "size-16" : "size-11")}
              onClick={() => update((s) => seekListen(s, id, segmentStart(ep, current + 1)))}
            >
              <SkipForward className={big ? "size-7" : "size-5"} />
            </button>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              className="rounded-full border px-3 py-1"
              onClick={() =>
                update((s) => ({
                  ...s,
                  listen: { ...s.listen, speed: s.listen.speed === 1 ? 1.25 : s.listen.speed === 1.25 ? 1.5 : 1 },
                }))
              }
            >
              倍速 {L.speed}×
            </button>
            <div role="group" aria-label="节目版本" className="flex rounded-full bg-muted p-0.5">
              {(["low", "high"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tier === t}
                  className={cn("rounded-full px-3 py-1", tier === t && "bg-card font-semibold text-primary shadow-xs")}
                  onClick={() => update((s) => ({ ...s, listen: { ...s.listen, tier: t } }))}
                >
                  {t === "low" ? "低年级版" : "高年级版"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="mt-3 flex items-center justify-between gap-3 rounded-2xl border bg-card p-3 text-sm">
          <span className="flex min-w-0 items-center gap-2">
            <Car className="size-5 shrink-0 text-primary" />
            <span className="min-w-0">
              <span className="block font-medium">大按钮模式</span>
              <span className="block text-[11px] text-muted-foreground">出发前点播放，路上不用看屏幕</span>
            </span>
          </span>
          <Switch aria-label="大按钮模式" checked={big} onCheckedChange={setBig} />
        </label>

        {big ? null : (
          <>
            <h3 className="mt-5 mb-2 font-display text-[15px] font-semibold">节目单</h3>
            <div className="overflow-hidden rounded-2xl border bg-card">
              {ep.segments.map((sg, i) => (
                <div key={sg.title} className="border-b last:border-b-0">
                  <button
                    type="button"
                    aria-expanded={open === i}
                    className={cn("flex w-full items-center gap-3 px-4 py-3 text-left", i === current && "bg-secondary/60")}
                    onClick={() => setOpen(open === i ? null : i)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] text-seal">{sg.kind}</span>
                      <span className="block text-sm font-medium">{sg.title}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">{sg.minutes} 分钟</span>
                  </button>
                  {open === i ? (
                    <div className="px-4 pb-3">
                      <p className="font-display text-sm leading-7">{sg.script[tier]}</p>
                      <button
                        type="button"
                        className="mt-2 text-xs font-medium text-primary"
                        onClick={() => update((s) => seekListen(s, id, segmentStart(ep, i)))}
                      >
                        从这一段开始听
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
              当前为{tier === "low" ? "低年级版（1–3 年级）" : "高年级版（4–6 年级）"}，默认按{child.name}的年级选择。时政类选题需标注来源与日期并人工审核后发布。
            </p>
            <button
              type="button"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-2 text-xs text-muted-foreground"
              onClick={() => update((s) => seekListen(s, id, total))}
            >
              <FastForward className="size-3.5" />
              演示：直接跳到听完
            </button>
          </>
        )}
      </div>
    </Page>
  );
}

/** 提醒设置：打开率的主要来源。 */
export function ListenReminder() {
  const { state, update } = useProto();
  const { reminder } = state.listen;
  const ep = todayEpisode();
  const set = (next: Partial<typeof reminder>) =>
    update((s) => ({ ...s, listen: { ...s.listen, reminder: { ...s.listen.reminder, ...next } } }));
  return (
    <Page title="每天提醒我">
      <div className="space-y-3 p-4">
        <label className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-sm">
          <span>
            <span className="block font-medium">新一期更新时提醒我</span>
            <span className="block text-[11px] text-muted-foreground">通过微信服务通知，点开直接播放</span>
          </span>
          <Switch
            aria-label="新一期更新时提醒我"
            checked={reminder.on}
            onCheckedChange={(on) => {
              set({ on });
              toast.success(on ? `已开启，每天 ${reminder.time} 提醒（演示）` : "已关闭提醒");
            }}
          />
        </label>
        <Card>
          <div className="text-sm font-semibold">你们通常什么时候听？</div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {REMIND_TIMES.map((t) => (
              <button
                key={t.time}
                type="button"
                aria-pressed={reminder.time === t.time}
                className={cn(
                  "rounded-xl border p-2.5 text-center",
                  reminder.time === t.time && "border-primary bg-secondary",
                )}
                onClick={() => set({ time: t.time })}
              >
                <span className="block font-display text-lg font-bold">{t.time}</span>
                <span className="block text-[11px] text-muted-foreground">{t.scene}</span>
              </button>
            ))}
          </div>
        </Card>
        <div>
          <div className="mb-2 text-xs text-muted-foreground">提醒长这样</div>
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <Coffee className="size-3.5" />
              服务通知 · {reminder.time}
            </div>
            <div className="mt-2 text-sm font-semibold">今日亲子听已更新</div>
            <div className="mt-1 text-sm">{ep?.title}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              约 {ep ? episodeMinutes(ep) : 13} 分钟 · 点击直接播放
            </div>
          </div>
        </div>
        <p className="text-[11px] leading-5 text-muted-foreground">
          每天最多提醒一次，只在所选时间发送；连续几天没有打开会自动减少提醒。微信对订阅消息的授权方式有限制，正式实现前需核实可用的提醒次数。
        </p>
      </div>
    </Page>
  );
}
