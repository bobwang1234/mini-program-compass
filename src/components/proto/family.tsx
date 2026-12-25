import { Bell, BookOpen, Heart, History, TrendingUp, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, gradeName, toLevel } from "@/lib/proto/data";
import { activeChild, art, childDone, setReadingGrade, useProto, type Child } from "@/lib/proto/store";
import { cn } from "@/lib/utils";
import { ListenHero } from "./listen";
import { FamilyRecs } from "./recommend";
import { ArticleCard, Discover } from "./shared";
import { Card, Empty, Page, Row, Sheet, Tag } from "./ui";

export function FamilyHome() {
  const { state, push, update } = useProto();
  const [switching, setSwitching] = useState(false);
  const [choosingGrade, setChoosingGrade] = useState(false);
  const child = activeChild(state);
  return (
    <div>
      <div className="mx-4 mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{state.loggedIn ? `当前档案：${child.name}` : "先听一听，读一读"}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            {state.loggedIn ? `${gradeName(child.grade)} · L${child.level}` : `游客体验 · ${gradeName(child.grade)}推荐，可随时调整`}
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={() => state.loggedIn ? setSwitching(true) : setChoosingGrade(true)}>
          {state.loggedIn ? "切换档案" : "选年级"}
        </Button>
      </div>
      <ListenHero />
      <FamilyRecs />
      <Discover />
      <Sheet title="选择推荐年级" open={choosingGrade} onClose={() => setChoosingGrade(false)}>
        <p className="mb-3 text-xs text-muted-foreground">选择所在年级，默认阅读等级与年级对应。觉得轻松，也可以在文章里挑战更高等级。</p>
        <div className="grid grid-cols-3 gap-2">{[1,2,3,4,5,6].map((grade) => <Button key={grade} variant={state.guestGrade === grade ? "default" : "outline"} onClick={() => { update((s) => setReadingGrade(s, grade)); setChoosingGrade(false); }}>{gradeName(grade)}</Button>)}</div>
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
  return <Page title="孩子档案" footer={<Button className="w-full" onClick={() => push({ s: "profileEdit", id: null })}>添加孩子档案</Button>}><div className="space-y-3 p-4">{state.children.map((c) => <Card key={c.id}><div className="flex justify-between"><h2 className="font-display font-semibold">{c.name}</h2>{state.activeChildId === c.id && <Tag tone="primary">当前档案</Tag>}</div><p className="mt-1 text-xs text-muted-foreground">{gradeName(c.grade)} · L{c.level}</p><div className="mt-3 flex gap-2"><Button size="sm" onClick={() => { update((s) => ({ ...s, activeChildId: c.id })); pop(); }}>切换到此档案</Button><Button size="sm" variant="outline" onClick={() => push({ s: "profileEdit", id: c.id })}>编辑信息</Button></div></Card>)}</div></Page>;
}

export function ProfileEdit({ id }: { id: string | null }) {
  const { state, update, pop, requireLogin } = useProto();
  const original = state.children.find((c) => c.id === id);
  const [name, setName] = useState(original?.name ?? "");
  const [grade, setGrade] = useState(original?.grade ?? 1);
  const save = () => {
    if (!state.loggedIn) { requireLogin(() => {}); return; }
    if (!name.trim()) { toast.error("请填写孩子的名字"); return; }
    if (original) { update((s) => ({ ...s, children: s.children.map((c) => c.id === id ? { ...c, name, grade, level: toLevel(grade) } : c) })); pop(); }
    else { const newId = `ch${Date.now()}`; const child: Child = { id: newId, name, grade, level: toLevel(grade), topics: [] }; update((s) => ({ ...s, children: [...s.children, child], activeChildId: newId, done: { ...s.done, [newId]: [] } })); pop(); }
    toast.success("档案已保存，阅读进度单独记录");
  };
  return <Page title={original ? "编辑孩子档案" : "创建孩子档案"} footer={<Button className="w-full" onClick={save}>保存档案</Button>}><div className="space-y-4 p-4"><label className="block text-sm">孩子姓名<Input className="mt-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="填写姓名或昵称" /></label><label className="block text-sm">所在年级<select className="mt-2 w-full rounded-lg border bg-card p-2" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{[1,2,3,4,5,6].map((g) => <option key={g} value={g}>{gradeName(g)}</option>)}</select></label><p className="text-xs leading-6 text-muted-foreground">阅读等级与所在年级对应。想挑战更高等级，可以在文章里切换，不会改变档案年级。不同孩子的记录分别保存。</p></div></Page>;
}

/** 需要保存记录的动作共用一个可关闭的轻登录弹层，授权仅演示。 */
export function LoginSheet() {
  const { loginGate, completeLogin, cancelLogin } = useProto();
  return <Sheet title="保存这次进步" open={Boolean(loginGate)} onClose={cancelLogin}>
    <p className="text-sm leading-6">登录后保留这次体验，下次接着读、接着听。不用现在填写孩子档案。</p>
    <Button className="mt-4 w-full" onClick={completeLogin}>微信一键登录</Button>
    <Button className="mt-2 w-full" variant="ghost" onClick={cancelLogin}>暂不登录，继续体验</Button>
    <p className="mt-2 text-center text-[11px] text-muted-foreground">原型演示，不请求微信授权。</p>
  </Sheet>;
}

export function Login() {
  const { requireLogin, pop } = useProto();
  return <Page title="保存这次进步"><div className="p-5"><Card><h2 className="font-display text-xl font-bold">先体验，想保存时再登录</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">浏览、收听和阅读都不用登录。登录只为保存进度，孩子姓名和兴趣可以以后再补，阅读等级直接按所在年级匹配。</p></Card><Button className="mt-5 w-full" onClick={() => requireLogin(pop)}>保存进度，下次接着读</Button><Button variant="ghost" className="mt-2 w-full" onClick={pop}>先逛逛</Button></div></Page>;
}

export function GradeSetup() {
  const { state, update, pop } = useProto();
  const child = activeChild(state);
  const [grade, setGrade] = useState(child.grade);
  return <Page title="选择所在年级" footer={<Button className="w-full" onClick={() => { update((s) => setReadingGrade(s, grade)); toast.success(`已选择${gradeName(grade)}，默认阅读等级 L${grade}`); pop(); }}>保存年级，开始阅读</Button>}>
    <div className="space-y-5 p-5">
      <h2 className="font-display text-xl font-bold">你现在是几年级？</h2>
      <p className="text-sm leading-7 text-muted-foreground">不用答题，选择所在年级就能开始。L1–L6 分别对应小学一至六年级。</p>
      <div role="group" aria-label="所在年级" className="grid grid-cols-3 gap-3">{[1,2,3,4,5,6].map((g) => <Button key={g} variant={grade === g ? "default" : "outline"} aria-pressed={grade === g} onClick={() => setGrade(g)}>{gradeName(g)}</Button>)}</div>
      <Card><h3 className="font-semibold">{gradeName(grade)} · 默认 L{grade}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{grade < 6 ? "读起来很轻松？打开文章后，试试挑战更高等级！挑战只切换这篇文章的版本，不改变你的所在年级。" : "已到最高等级 L6。可以继续探索更多主题，也可以切换其他年级版本。"}</p></Card>
    </div>
  </Page>;
}

export function HistoryPage() {
  const { state, push } = useProto();
  const child = activeChild(state);
  const ids = childDone(state, child.id);
  return <Page title={`${child.name}的阅读记录`}>{ids.length === 0 ? <Empty>还没有阅读记录，读完第一篇就会出现在这里。</Empty> : ARTICLES.filter((a) => ids.includes(a.id)).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</Page>;
}

export function ListDone({ id }: { id: string }) {
  const { state, push, pop } = useProto();
  const l = state.lists.find((x) => x.id === id);
  return <Page title="清单完成"><div className="p-5"><Card><Trophy className="mx-auto size-12 text-seal" /><h2 className="mt-3 text-center font-display text-xl font-bold">这份清单读完啦！</h2><p className="mt-2 text-center text-sm text-muted-foreground">《{l?.title}》 · 继续读一篇感兴趣的吧。</p></Card><h3 className="mt-5 font-semibold">延伸阅读</h3>{ARTICLES.filter((a) => !l?.articleIds.includes(a.id)).slice(0,3).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}<Button variant="outline" className="mt-3 w-full" onClick={pop}>返回清单</Button></div></Page>;
}

export function ShareAchievement() {
  const { state } = useProto();
  const child = activeChild(state);
  const [selected, setSelected] = useState(["阅读等级", "累计阅读"]);
  const [preview, setPreview] = useState(false);
  return <Page title="分享阅读成果" footer={<Button className="w-full" disabled={!selected.length} onClick={() => setPreview(true)}>预览分享卡片</Button>} overlay={<Sheet title="确认分享卡片" open={preview} onClose={() => setPreview(false)}><Card><p className="text-xs text-primary">每一步阅读，都算数</p><h2 className="mt-2 font-display text-xl font-bold">{child.name}的阅读小进步</h2>{selected.map((s) => <p key={s} className="mt-3 text-sm">{s === "阅读等级" ? `阅读等级：L${child.level}` : s === "累计阅读" ? `累计读完：${childDone(state,child.id).length + 22} 篇` : "本周阅读：4 天"}</p>)}<p className="mt-4 text-xs text-muted-foreground">知世少年 · 和孩子一起成长</p></Card><p className="mt-2 text-xs text-muted-foreground">仅展示选定成果，不含作答明细。</p><Button className="mt-3 w-full" onClick={() => { setPreview(false); toast.success("已分享给家人（演示）"); }}>确认发送给家人</Button></Sheet>}><div className="p-5"><p className="mb-4 text-sm">选择希望让家人看到的成果</p>{["阅读等级", "累计阅读", "阅读习惯"].map((s) => <label key={s} className="mb-2 flex items-center gap-3 rounded-xl border bg-card p-3 text-sm"><input type="checkbox" checked={selected.includes(s)} onChange={() => setSelected((p) => p.includes(s) ? p.filter((x) => x !== s) : [...p,s])} />{s}</label>)}</div></Page>;
}

export function FamilyMe() {
  const { state, push, requireLogin } = useProto();
  const child = activeChild(state);
  const L = state.listen;
  return (
    <div className="p-4">
      <Card>
        <h2 className="font-display text-xl font-bold">{state.loggedIn ? `${child.name}的家` : "欢迎来知世少年"}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {state.loggedIn ? `一个账号，全家共用 · 当前档案 ${child.name}（L${child.level}）` : "不登录也能读、能听；想保存进度时再登录"}
        </p>
        {!state.loggedIn ? <Button className="mt-3 w-full" onClick={() => requireLogin(() => toast.success("进度已绑定（演示）"))}>保存进度，下次接着读</Button> : null}
      </Card>
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
        <Row icon={<Bell />} label="亲子听提醒" hint={L.reminder.on ? `每天 ${L.reminder.time}` : "未开启"} onClick={() => push({ s: "listenReminder" })} />
        <Row icon={<TrendingUp />} label="成长报告" onClick={() => requireLogin(() => push({ s: "growth" }))} />
        <Row icon={<History />} label="历史阅读记录" onClick={() => requireLogin(() => push({ s: "history" }))} />
        <Row icon={<Heart />} label="我的关注" hint={`${state.following.length} 份`} onClick={() => push({ s: "following" })} />
        <Row icon={<BookOpen />} label="所在年级与阅读等级" hint={`${gradeName(child.grade)} · L${child.level}`} onClick={() => push({ s: "gradeSetup" })} />
        <Row icon={<Users />} label="管理孩子档案" onClick={() => requireLogin(() => push({ s: "profiles" }))} />
      </div>
      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">全部内容免费。删除档案等操作需家长确认。</p>
    </div>
  );
}
