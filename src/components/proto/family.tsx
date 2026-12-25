import { GraduationCap, History, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getArticle, gradeName, toLevel } from "@/lib/proto/data";
import { dateLabel } from "@/lib/proto/dates";
import { recentEpisodes } from "@/lib/proto/listen";
import { heardDates } from "@/lib/proto/rules";
import { activeChild, art, browseDefault, listenLog, readRecords, setReadingGrade, useProto, type Child } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

import { WeekDots } from "./listen";
import { FamilyRecs } from "./recommend";
import { ArticleCard } from "./shared";
import { Card, Page, Row, Sheet, Tag } from "./ui";

/** 首页：内容发现优先，亲子听与讨论自由参与。 */
export function FamilyHome() {
  const { state, push, update } = useProto();
  const [switching, setSwitching] = useState(false);
  const [choosingGrade, setChoosingGrade] = useState(false);
  const child = activeChild(state);
  return (
    <div>
      <div className="mx-4 mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{state.loggedIn ? `当前档案：${child.name}` : "发现孩子感兴趣的内容"}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            {state.loggedIn ? `${gradeName(child.grade)} · 默认读 L${child.level}` : `游客体验 · 按${gradeName(child.grade)}打开，可随时调整`}
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={() => (state.loggedIn ? setSwitching(true) : setChoosingGrade(true))}>
          {state.loggedIn ? "切换档案" : "选年级"}
        </Button>
      </div>
      <FamilyRecs />
      <Sheet title="选择所在年级" open={choosingGrade} onClose={() => setChoosingGrade(false)}>
        <p className="mb-3 text-xs text-muted-foreground">默认阅读等级与年级对应。觉得轻松，也可以在文章里挑战更高等级。</p>
        <div className="grid grid-cols-3 gap-2">{[1, 2, 3, 4, 5, 6].map((grade) => <Button key={grade} variant={state.guestGrade === grade ? "default" : "outline"} onClick={() => { update((s) => setReadingGrade(s, grade)); setChoosingGrade(false); }}>{gradeName(grade)}</Button>)}</div>
        <Button className="mt-3 w-full" variant="ghost" onClick={() => setChoosingGrade(false)}>跳过，先看内容</Button>
      </Sheet>
      <Sheet title="切换孩子档案" open={switching} onClose={() => setSwitching(false)}>
        <p className="mb-3 text-xs text-muted-foreground">看到的内容一样，阅读记录分别保存。</p>
        {state.children.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === child.id}
            className={cn("mb-2 flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm", c.id === child.id && "border-primary bg-secondary")}
            onClick={() => {
              update((s) => ({ ...s, activeChildId: c.id }));
              setSwitching(false);
              toast.success(`已切换到${c.name}的档案`);
            }}
          >
            <span className="font-medium">{c.name}</span>
            <span className="text-xs text-muted-foreground">{gradeName(c.grade)} · L{c.level}</span>
          </button>
        ))}
        <Button variant="outline" className="mt-1 w-full" onClick={() => { setSwitching(false); push({ s: "profiles" }); }}>
          管理孩子档案
        </Button>
      </Sheet>
    </div>
  );
}

export function Profiles() {
  const { state, update, push, pop } = useProto();
  return <Page title="孩子档案" footer={<Button className="w-full" onClick={() => push({ s: "profileEdit", id: null })}>添加孩子档案</Button>}><div className="space-y-3 p-4">{state.children.map((c) => <Card key={c.id}><div className="flex justify-between"><h2 className="font-display font-semibold">{c.name}</h2>{state.activeChildId === c.id && <Tag tone="primary">当前档案</Tag>}</div><p className="mt-1 text-xs text-muted-foreground">{gradeName(c.grade)} · 默认读 L{c.level} · 已读 {readRecords(state, c.id).length} 篇</p><div className="mt-3 flex gap-2"><Button size="sm" onClick={() => { update((s) => ({ ...s, activeChildId: c.id })); pop(); }}>切换到此档案</Button><Button size="sm" variant="outline" onClick={() => push({ s: "profileEdit", id: c.id })}>编辑信息</Button></div></Card>)}</div></Page>;
}

export function ProfileEdit({ id }: { id: string | null }) {
  const { state, update, pop } = useProto();
  const original = state.children.find((c) => c.id === id);
  const [name, setName] = useState(original?.name ?? "");
  const [grade, setGrade] = useState(original?.grade ?? 1);
  const save = () => {
    if (!name.trim()) { toast.error("请填写孩子的名字"); return; }
    if (original) update((s) => ({ ...s, children: s.children.map((c) => (c.id === id ? { ...c, name, grade, level: toLevel(grade) } : c)) }));
    else update((s) => {
      const newId = `child-${s.children.length + 1}`;
      const child: Child = { id: newId, name, grade, level: toLevel(grade) };
      return { ...s, children: [...s.children, child], activeChildId: newId, done: { ...s.done, [newId]: [] } };
    });
    pop();
    toast.success("档案已保存在这台设备上，阅读记录单独记录");
  };
  return <Page title={original ? "编辑孩子档案" : "创建孩子档案"} footer={<Button className="w-full" onClick={save}>保存档案</Button>}><div className="space-y-4 p-4"><label className="block text-sm">孩子姓名<Input className="mt-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="填写姓名或昵称" /></label><label className="block text-sm">所在年级<select className="mt-2 w-full rounded-lg border bg-card p-2" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6].map((g) => <option key={g} value={g}>{gradeName(g)}</option>)}</select></label><p className="text-xs leading-6 text-muted-foreground">阅读等级与所在年级对应。想挑战更高等级，可以在文章里切换，不会改变档案年级。不同孩子的阅读记录分别保存。</p></div></Page>;
}

const LOGIN_NOTE = "微信登录尚未接入。这里的“登录”只是在这台设备上建立家庭档案：记录保存在本机浏览器里，不是云端同步，换设备或清除浏览器数据后不会保留。";

/** 需要家庭档案的动作共用一个可关闭的弹层。 */
export function LoginSheet() {
  const { loginGate, completeLogin, cancelLogin } = useProto();
  return <Sheet title="建立家庭档案" open={Boolean(loginGate)} onClose={cancelLogin}>
    <p className="text-sm leading-6">建立后可以按孩子分开保存阅读记录。这台设备上的游客记录会转入新建的孩子档案。</p>
    <p className="mt-2 text-[11px] leading-5 text-muted-foreground">{LOGIN_NOTE}</p>
    <Button className="mt-4 w-full" onClick={completeLogin}>在本机建立家庭档案（模拟登录）</Button>
    <Button className="mt-2 w-full" variant="ghost" onClick={cancelLogin}>暂不需要，继续体验</Button>
  </Sheet>;
}

export function Login() {
  const { state, requireLogin, pop } = useProto();
  return <Page title="登录与保存说明"><div className="p-5"><Card><h2 className="font-display text-xl font-bold">不登录也能读、能听</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">游客的年级、阅读记录和收听记录会保存在这台设备上，刷新后还在。登录只用于长期保存、按孩子分开记录。</p><p className="mt-3 text-xs leading-6 text-muted-foreground">{LOGIN_NOTE}</p></Card>{state.loggedIn ? <p className="mt-5 text-center text-sm text-muted-foreground">已在本机建立家庭档案。</p> : <Button className="mt-5 w-full" onClick={() => requireLogin(pop)}>建立家庭档案</Button>}<Button variant="ghost" className="mt-2 w-full" onClick={pop}>返回</Button></div></Page>;
}

export function GradeSetup({ firstVisit = false }: { firstVisit?: boolean }) {
  const { state, update, pop } = useProto();
  const child = activeChild(state);
  const [grade, setGrade] = useState<number | null>(firstVisit ? null : child.grade);
  return <Page title="选择所在年级" root={firstVisit} footer={<><Button className="w-full" disabled={grade === null} onClick={() => { if (grade === null) return; update((s) => setReadingGrade(s, grade)); toast.success(`已选择${gradeName(grade)}，默认阅读等级 L${grade}`); if (!firstVisit) pop(); }}>保存年级，开始阅读</Button>{firstVisit ? <><Button variant="ghost" className="mt-2 w-full" onClick={() => update(browseDefault)}>随便逛逛</Button><p className="mt-1 text-center text-[11px] text-muted-foreground">先看看六年级的内容，之后随时可以改年级</p></> : null}</>}>
    <div className="space-y-5 p-5">
      <h2 className="font-display text-xl font-bold">你现在是几年级？</h2>
      <p className="text-sm leading-7 text-muted-foreground">不用答题，选择所在年级就能开始。L1–L6 分别对应小学一至六年级。</p>
      <div role="group" aria-label="所在年级" className="grid grid-cols-3 gap-3">{[1, 2, 3, 4, 5, 6].map((g) => <Button key={g} variant={grade === g ? "default" : "outline"} aria-pressed={grade === g} onClick={() => setGrade(g)}>{gradeName(g)}</Button>)}</div>
      {grade === null ? <p className="text-xs leading-6 text-muted-foreground">选年级，找到合适的阅读难度；也可以随便逛逛，先看六年级的内容。不需要登录，之后随时可以修改。</p> : <Card><h3 className="font-semibold">{gradeName(grade)} · 默认 L{grade}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{grade < 6 ? "读起来很轻松？打开文章后，试试挑战更高等级。挑战只切换这篇文章的版本，不改变所在年级，也不会自动升级或降级。" : "已到最高等级 L6。可以继续探索更多主题，也可以切换其他年级版本。"}</p></Card>}
    </div>
  </Page>;
}

/** 阅读与收听记录：都带完整日期。 */
export function HistoryPage() {
  const { state, today, push } = useProto();
  const child = activeChild(state);
  const reads = [...readRecords(state, child.id)].reverse();
  const heard = heardDates(listenLog(state));
  return <Page title="阅读与收听记录">
    <div className="p-4">
      <Card><WeekDots /><p className="mt-3 text-[11px] leading-5 text-muted-foreground">一周从周一到周日。听一段就算这一天听过，同一天只算一天；没有目标，也不算连续天数。</p></Card>
      <h2 className="mt-5 mb-2 font-display text-[15px] font-semibold">最近 7 天的节目</h2>
      <div className="overflow-hidden rounded-2xl border bg-card">
        {recentEpisodes(today, state.anchor).map(({ date, ep }) => (
          <button key={date} type="button" className="flex w-full items-center gap-3 border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted/60" onClick={() => push({ s: "listen", date })}>
            <span className="w-16 shrink-0 text-xs text-muted-foreground">{date === today ? "今天" : dateLabel(date, today)}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{ep.title}</span>
            {heard.includes(date) ? <Tag tone="primary">当天听过</Tag> : null}
          </button>
        ))}
      </div>
      <h2 className="mt-5 mb-2 font-display text-[15px] font-semibold">{state.loggedIn ? `${child.name}读完的文章` : "游客读完的文章"}</h2>
      {reads.length === 0 ? <p className="text-xs leading-6 text-muted-foreground">还没有阅读记录，读完第一篇就会出现在这里。</p> : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          {reads.map((r) => {
            const a = getArticle(r.id);
            return a ? <ArticleCard key={r.id} article={a} onClick={() => push(art(a.id))} extra={<Tag>{dateLabel(r.date, today)}读完</Tag>} /> : null;
          })}
        </div>
      )}
    </div>
  </Page>;
}

/** 我的：家庭与孩子档案、所在年级、阅读与收听记录、登录与保存说明。 */
export function FamilyMe() {
  const { state, storageOk, push, requireLogin } = useProto();
  const child = activeChild(state);
  return (
    <div className="p-4">
      <Card>
        <h2 className="font-display text-xl font-bold">{state.loggedIn ? `${child.name}的家` : "游客体验中"}</h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {state.loggedIn ? `家庭档案保存在这台设备上 · 当前孩子 ${child.name}（${gradeName(child.grade)}）` : "不登录也能读、能听，记录保存在这台设备上。"}
        </p>
        {!state.loggedIn ? <Button variant="outline" className="mt-3 w-full" onClick={() => push({ s: "login" })}>登录与保存说明</Button> : null}
      </Card>
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
        <Row icon={<Users />} label="孩子档案" hint={state.loggedIn ? `${state.children.length} 个` : "需先建立家庭档案"} onClick={() => requireLogin(() => push({ s: "profiles" }))} />
        <Row icon={<GraduationCap />} label="所在年级" hint={`${gradeName(child.grade)} · 默认读 L${child.level}`} onClick={() => push({ s: "gradeSetup" })} />
        <Row icon={<History />} label="阅读与收听记录" onClick={() => push({ s: "history" })} />
      </div>
      <p role="status" className="mt-3 text-[11px] leading-5 text-muted-foreground">
        {storageOk ? "记录只保存在这台设备的浏览器里，不是云端同步；清除浏览器数据或换设备后不会保留。" : "这个浏览器不允许保存数据：记录只在本次打开期间有效，刷新后会丢失。"}
        全部内容免费。
      </p>
    </div>
  );
}
