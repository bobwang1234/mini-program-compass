import { Bell, BookOpen, GraduationCap, Headphones, Heart, History, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, getArticle, gradeName, toLevel } from "@/lib/proto/data";
import { dateLabel, EPISODES, episodeSeconds } from "@/lib/proto/listen";
import { activeChild, art, childDone, setReadingGrade, useProto, type Child } from "@/lib/proto/store";
import { cn } from "@/lib/utils";
import { ListenHero } from "./listen";
import { FamilyRecs } from "./recommend";
import { ArticleCard } from "./shared";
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
  const heard = EPISODES.filter((e) => state.listen.heardEpisodes.includes(e.id));
  return <Page title="阅读与收听记录">
    <h2 className="mx-4 mt-4 mb-1 font-display text-[15px] font-semibold">{child.name}读过的文章</h2>
    {ids.length === 0 ? <p className="mx-4 text-xs leading-6 text-muted-foreground">还没有阅读记录，读完第一篇就会出现在这里。</p> : <div className="mx-4 overflow-hidden rounded-2xl border bg-card">{ARTICLES.filter((a) => ids.includes(a.id)).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</div>}
    <h2 className="mx-4 mt-5 mb-1 font-display text-[15px] font-semibold">一起听过的节目</h2>
    {heard.length === 0 ? <p className="mx-4 text-xs leading-6 text-muted-foreground">还没有收听记录。听完一段就会记在这里，全家共用。</p> : <div className="mx-4 mb-6 overflow-hidden rounded-2xl border bg-card">{heard.map((e) => <button key={e.id} type="button" className="flex w-full items-center justify-between gap-3 border-b px-4 py-3 text-left text-sm last:border-b-0 hover:bg-muted/60" onClick={() => push({ s: "listen", id: e.id })}><span className="min-w-0 truncate font-medium">{e.title}</span><span className="shrink-0 text-xs text-muted-foreground">{dateLabel(e.day)}</span></button>)}</div>}
  </Page>;
}

export function ListDone({ id }: { id: string }) {
  const { state, push, pop } = useProto();
  const l = state.lists.find((x) => x.id === id);
  return <Page title="清单完成"><div className="p-5"><Card><Trophy className="mx-auto size-12 text-seal" /><h2 className="mt-3 text-center font-display text-xl font-bold">这份清单读完啦！</h2><p className="mt-2 text-center text-sm text-muted-foreground">《{l?.title}》 · 继续读一篇感兴趣的吧。</p></Card><h3 className="mt-5 font-semibold">延伸阅读</h3>{ARTICLES.filter((a) => !l?.articleIds.includes(a.id)).slice(0,3).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}<Button variant="outline" className="mt-3 w-full" onClick={pop}>返回清单</Button></div></Page>;
}

export function FamilyMe() {
  const { state, push, requireLogin } = useProto();
  const child = activeChild(state);
  const L = state.listen;
  const done = childDone(state, child.id);
  const resume = EPISODES.find((e) => (L.pos[e.id] ?? 0) > 0 && (L.pos[e.id] ?? 0) < episodeSeconds(e));
  const nextRead = state.lists.filter((l) => state.following.includes(l.id)).flatMap((l) => {
    const a = getArticle(l.articleIds.find((id) => !done.includes(id)) ?? "");
    return a ? [{ l, a }] : [];
  })[0];
  return (
    <div className="p-4">
      <Card>
        <h2 className="font-display text-xl font-bold">{state.loggedIn ? `${child.name}的家` : "欢迎来知世少年"}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {state.loggedIn ? `一个账号，全家共用 · 当前档案 ${child.name}（${gradeName(child.grade)}）` : "不登录也能读、能听；想保存进度时再登录"}
        </p>
        {!state.loggedIn ? <Button className="mt-3 w-full" onClick={() => requireLogin(() => toast.success("进度已绑定（演示）"))}>保存进度，下次接着读</Button> : null}
      </Card>
      {resume || nextRead ? (
        <section aria-label="接着来" className="mt-4 overflow-hidden rounded-2xl border bg-card">
          {resume ? <Row icon={<Headphones />} label={`接着听：${resume.title}`} hint={`还剩 ${Math.max(1, Math.ceil((episodeSeconds(resume) - (L.pos[resume.id] ?? 0)) / 60))} 分钟`} onClick={() => push({ s: "listen", id: resume.id })} /> : null}
          {nextRead ? <Row icon={<BookOpen />} label={`接着读：${nextRead.a.title}`} hint={nextRead.l.title} onClick={() => push(art(nextRead.a.id, nextRead.l.id))} /> : null}
        </section>
      ) : null}
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
        <Row icon={<History />} label="阅读与收听记录" onClick={() => requireLogin(() => push({ s: "history" }))} />
        <Row icon={<Heart />} label="我关注的清单" hint={`${state.following.length} 份`} onClick={() => push({ s: "following" })} />
        <Row icon={<GraduationCap />} label="所在年级" hint={`${gradeName(child.grade)} · 默认读 L${child.level}`} onClick={() => push({ s: "gradeSetup" })} />
        <Row icon={<Users />} label="孩子档案" onClick={() => requireLogin(() => push({ s: "profiles" }))} />
        <Row icon={<Bell />} label="亲子听更新提醒" hint={L.reminder.on ? `每天 ${L.reminder.time}` : "未开启"} onClick={() => push({ s: "listenReminder" })} />
      </div>
      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">全部内容免费。删除档案等操作需家长确认。</p>
    </div>
  );
}
