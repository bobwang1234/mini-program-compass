import { Bell, BookOpen, Crown, Heart, History, TrendingUp, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, getArticle, gradeName, TOPICS, toLevel } from "@/lib/proto/data";
import { freeReadsLeft } from "@/lib/proto/rules";
import { activeChild, childDone, classLists, useProto, art, type Child, bonusTotal, needsChildIdentity } from "@/lib/proto/store";
import { cn } from "@/lib/utils";
import { ListenHero } from "./listen";
import { FamilyRecs, QuotaStrip } from "./recommend";
import { ArticleCard, Discover } from "./shared";
import { Card, Empty, Page, Row, Sheet, Stat, Tag } from "./ui";

export function FamilyHome() {
  const { state, push, update } = useProto();
  const [switching, setSwitching] = useState(false);
  const [choosingGrade, setChoosingGrade] = useState(false);
  const child = activeChild(state);
  const cls = state.classes.find((c) => c.id === child.classId);
  const lists = child.classId ? classLists(state, child.classId) : [];
  const done = childDone(state, child.id);
  return (
    <div>
      <div className="mx-4 mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{state.familyLoggedIn ? `当前档案：${child.name}` : "先听一听，读一读"}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            {state.familyLoggedIn ? `${gradeName(child.grade)} · L${child.level} · ${cls?.name ?? "暂未加入班级"}` : `游客体验 · ${gradeName(child.grade)}推荐，可随时调整`}
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={() => state.familyLoggedIn ? setSwitching(true) : setChoosingGrade(true)}>
          {state.familyLoggedIn ? "切换档案" : "选年级"}
        </Button>
      </div>
      {state.familyLoggedIn ? <div className="mx-4 mt-5">
        <h2 className="mb-2 font-display text-[15px] font-semibold">老师的阅读清单</h2>
        <p className="mb-2 text-[11px] text-muted-foreground">先完成作业，再自由探索感兴趣的内容</p>
        {lists.map((l) => (
          <button
            key={l.id}
            type="button"
            className="mb-2 w-full rounded-xl border bg-card p-3 text-left"
            onClick={() => push({ s: "list", id: l.id })}
          >
            <span className="block text-sm font-semibold">{l.title}</span>
            <span className="mt-1 block text-xs text-primary">
              已读 {l.liveIds.filter((a) => done.includes(a)).length}/{l.liveIds.length} 篇 · 全部免费
            </span>
          </button>
        ))}
        {!cls && (
          <Card>
            <p className="text-sm">收到老师的邀请了吗？</p>
            <Button className="mt-2 w-full" onClick={() => push({ s: "joinClass" })}>
              输入班级码，加入班级
            </Button>
          </Card>
        )}
      </div> : null}
      <ListenHero />
      {!state.familyLoggedIn ? <button type="button" className="mx-4 mt-3 text-xs text-primary" onClick={() => push({ s: "joinClass" })}>收到老师的清单？输入班级码直接看</button> : null}
      <QuotaStrip />
      <FamilyRecs />
      <Discover />
      <Sheet title="选择推荐年级" open={choosingGrade} onClose={() => setChoosingGrade(false)}>
        <p className="mb-3 text-xs text-muted-foreground">只用于推荐内容，不用填写姓名，也不用测评。</p>
        <div className="grid grid-cols-3 gap-2">{[1,2,3,4,5,6].map((grade) => <Button key={grade} variant={state.guestGrade === grade ? "default" : "outline"} onClick={() => { update((s) => ({ ...s, guestGrade: grade })); setChoosingGrade(false); }}>{gradeName(grade)}</Button>)}</div>
        <Button className="mt-3 w-full" variant="ghost" onClick={() => setChoosingGrade(false)}>跳过，先看内容</Button>
      </Sheet>
      <Sheet title="切换孩子档案" open={switching} onClose={() => setSwitching(false)}>
        <p className="mb-3 text-xs text-muted-foreground">看到的内容一样，阅读记录分别保存。</p>
        {state.children.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === child.id}
            className={cn(
              "mb-2 flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm",
              c.id === child.id && "border-primary bg-secondary",
            )}
            onClick={() => {
              update((s) => ({ ...s, activeChildId: c.id }));
              setSwitching(false);
              toast.success(`已切换到${c.name}的档案`);
            }}
          >
            <span className="font-medium">{c.name}</span>
            <span className="text-xs text-muted-foreground">
              {gradeName(c.grade)} · L{c.level}
            </span>
          </button>
        ))}
        <Button
          variant="outline"
          className="mt-1 w-full"
          onClick={() => {
            setSwitching(false);
            push({ s: "profiles" });
          }}
        >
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
  const { state, update, pop, familyAction } = useProto();
  const original = state.children.find((c) => c.id === id);
  const [name, setName] = useState(original?.name ?? "");
  const [grade, setGrade] = useState(original?.grade ?? 1);
  const save = () => {
    if (!state.familyLoggedIn) { familyAction("save", () => {}); return; }
    if (!name.trim()) { toast.error("请填写孩子的名字"); return; }
    if (original) { update((s) => ({ ...s, children: s.children.map((c) => c.id === id ? { ...c, name, grade } : c) })); pop(); }
    else { const newId = `ch${Date.now()}`; const child: Child = { id: newId, name, grade, level: toLevel(grade), topics: [], classId: null }; update((s) => ({ ...s, children: [...s.children, child], activeChildId: newId, done: { ...s.done, [newId]: [] } })); pop(); }
    toast.success("档案已保存，阅读进度单独记录");
  };
  return <Page title={original ? "编辑孩子档案" : "创建孩子档案"} footer={<Button className="w-full" onClick={save}>保存档案</Button>}><div className="space-y-4 p-4"><label className="block text-sm">孩子姓名<Input className="mt-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="填写姓名或昵称" /></label><label className="block text-sm">所在年级<select className="mt-2 w-full rounded-lg border bg-card p-2" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{[1,2,3,4,5,6].map((g) => <option key={g} value={g}>{gradeName(g)}</option>)}</select></label><p className="text-xs leading-6 text-muted-foreground">不同孩子的阅读进度和成长记录分别保存，不会混在一起。</p></div></Page>;
}

/** 所有关键动作共用可关闭的轻登录弹层，授权仅演示。 */
export function FamilyAccessSheet() {
  const { state, familyGate, completeFamily, cancelFamily } = useProto();
  const [name, setName] = useState("");
  const identity = familyGate ? needsChildIdentity(familyGate.purpose) : false;
  const titles = { save: "保存这次进步", submit: "提交给老师前，确认一下", join: "确认孩子身份，加入班级", member: "为家庭绑定会员权益", invite: "为家庭绑定邀请奖励", reward: "领取连听奖励" };
  return <Sheet title={familyGate ? titles[familyGate.purpose] : "保存这次进步"} open={Boolean(familyGate)} onClose={cancelFamily}>
    <p className="text-sm leading-6">{identity ? "登录并填写老师能识别的孩子姓名，避免作业记错人。无需测评或填写兴趣。" : "登录后保留这次体验，下次接着读、接着听。不要求现在填写孩子档案或做测评。"}</p>
    {identity ? <label className="mt-3 block text-sm">孩子姓名<Input className="mt-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="填写老师能识别的姓名" /></label> : null}
    <Button className="mt-4 w-full" disabled={identity && !name.trim()} onClick={() => { completeFamily(name); setName(""); }}>{identity ? state.familyLoggedIn ? "确认身份并继续" : "登录并确认身份" : "微信一键登录"}</Button>
    <Button className="mt-2 w-full" variant="ghost" onClick={cancelFamily}>暂不登录，继续体验</Button>
    <p className="mt-2 text-center text-[11px] text-muted-foreground">原型演示，不请求微信授权；登录不收费。</p>
  </Sheet>;
}

export function Login() {
  const { familyAction, pop } = useProto();
  return <Page title="保存这次进步"><div className="p-5"><Card><h2 className="font-display text-xl font-bold">先体验，想保存时再登录</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">浏览、试听和免费阅读无需登录。登录只为保存进度，孩子姓名、兴趣和测评都可以以后再补。</p></Card><Button className="mt-5 w-full" onClick={() => familyAction("save", pop)}>保存进度，下次接着读</Button><Button variant="ghost" className="mt-2 w-full" onClick={pop}>先逛逛</Button></div></Page>;
}

export function JoinClass() {
  const { state, update, pop, push, familyAction } = useProto();
  const [code, setCode] = useState("RD3K7P");
  const selected = state.activeChildId;
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const cls = state.classes.find((c) => c.code === code.trim().toUpperCase());
  const join = () => {
    if (!cls) { setError("班级码无效，请向老师核对。"); return; }
    familyAction("join", () => {
      update((s) => {
        const child = s.children.find((c) => c.id === (s.familyLoggedIn ? s.activeChildId : selected));
        if (!child) return s;
        return { ...s, activeChildId: child.id, children: s.children.map((c) => c.id === child.id ? { ...c, classId: cls.id } : c), classes: s.classes.map((c) => c.id === cls.id && !c.members.some((m) => m.childId === child.id) ? { ...c, members: [...c.members, { id: `member-${child.id}`, name: child.name, remark: "", level: child.level, done: [], acc: [70,60,60], childId: child.id }] } : c) };
      });
      toast.success(`已加入${cls.name}`); pop();
    });
  };
  return <Page title="加入班级" footer={<Button className="w-full" onClick={confirmed ? join : () => { if (cls) { setConfirmed(true); setError(""); } else setError("班级码无效，请向老师核对。"); }}>{confirmed ? "确认加入" : "核对班级信息"}</Button>}><div className="space-y-4 p-4"><label className="block text-sm">班级码<Input className="mt-2 font-mono" value={code} onChange={(e) => { setCode(e.target.value); setConfirmed(false); }} /></label>{state.familyLoggedIn ? <p className="text-xs text-muted-foreground">当前档案：{activeChild(state).name}；如需切换孩子，请返回首页切换档案。</p> : null}{confirmed && <Card><p className="font-display text-lg font-bold">{cls?.name}</p><p className="mt-1 text-xs text-muted-foreground">先看老师的免费作业，提交时再确认孩子身份。</p><Button variant="outline" className="mt-3 w-full" onClick={() => { const list = state.lists.find((l) => l.classId === cls?.id && l.published); if (list) push({ s: "list", id: list.id }); }}>先看老师清单</Button></Card>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<p className="text-xs text-muted-foreground">演示班级码：RD3K7P / RD8M2Q</p></div></Page>;
}

export function Assessment() {
  const { state, update, pop } = useProto();
  const child = activeChild(state);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [topics, setTopics] = useState<string[]>(child.topics);
  const level = toLevel(answer === 0 ? child.grade : child.grade - 1);
  return <Page title="阅读水平测评" footer={step === 0 ? <Button className="w-full" disabled={answer === null} onClick={() => setStep(1)}>查看测评结果</Button> : <Button className="w-full" disabled={topics.length === 0} onClick={() => { update((s) => ({ ...s, children: s.children.map((c) => c.id === child.id ? { ...c, level, topics } : c) })); toast.success(`已设置等级 L${level}，为你推荐感兴趣的文章`); pop(); }}>保存并开始阅读</Button>}><div className="p-5">{step === 0 ? <><Tag>先试读一段短文</Tag><h2 className="mt-3 font-display text-xl font-bold">种子醒来了</h2><p className="mt-4 font-display text-lg leading-9">春雨落在泥土上，一粒种子喝饱了水。它伸出细细的根，又把嫩芽探出地面，迎着阳光慢慢长大。</p><h3 className="mt-5 text-sm font-semibold">种子喝了什么，开始长大？</h3>{["雨水", "牛奶", "果汁"].map((o,i) => <button key={o} type="button" onClick={() => setAnswer(i)} className={cn("mt-2 w-full rounded-xl border p-3 text-left text-sm", answer === i && "border-primary bg-secondary")}>{o}</button>)}</> : <><Card><h2 className="font-display text-xl font-bold">适合你的起始等级：L{level}</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">≈ {gradeName(level)}水平。原型用一道题演示，正式测评会综合多篇试读与答题表现。</p></Card><h3 className="mt-5 mb-3 font-semibold">选择你感兴趣的话题</h3><div className="grid grid-cols-2 gap-2">{TOPICS.map((t) => <button key={t} type="button" aria-pressed={topics.includes(t)} className={cn("rounded-xl border p-3 text-sm", topics.includes(t) && "border-primary bg-secondary")} onClick={() => setTopics((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev,t])}>{t}</button>)}</div></>}</div></Page>;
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
  return <Page title="清单完成"><div className="p-5"><Card><Trophy className="mx-auto size-12 text-seal" /><h2 className="mt-3 text-center font-display text-xl font-bold">这份清单读完啦！</h2><p className="mt-2 text-center text-sm text-muted-foreground">《{l?.title}》 · 继续读一篇感兴趣的吧。</p></Card><h3 className="mt-5 font-semibold">延伸阅读</h3>{ARTICLES.filter((a) => !l?.liveIds.includes(a.id)).slice(0,3).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}<Button variant="outline" className="mt-3 w-full" onClick={pop}>返回清单</Button></div></Page>;
}

export function ShareAchievement() {
  const { state } = useProto();
  const child = activeChild(state);
  const [selected, setSelected] = useState(["阅读等级", "累计阅读"]);
  const [preview, setPreview] = useState(false);
  return <Page title="分享阅读成果" footer={<Button className="w-full" disabled={!selected.length} onClick={() => setPreview(true)}>预览分享卡片</Button>} overlay={<Sheet title="确认分享卡片" open={preview} onClose={() => setPreview(false)}><Card><p className="text-xs text-primary">每一步阅读，都算数</p><h2 className="mt-2 font-display text-xl font-bold">{child.name}的阅读小进步</h2>{selected.map((s) => <p key={s} className="mt-3 text-sm">{s === "阅读等级" ? `阅读等级：L${child.level}` : s === "累计阅读" ? `累计读完：${childDone(state,child.id).length + 22} 篇` : "本周阅读：4 天"}</p>)}<p className="mt-4 text-xs text-muted-foreground">知世少年 · 和孩子一起成长</p></Card><p className="mt-2 text-xs text-muted-foreground">仅展示选定成果，不含班级、入班码和作答明细。</p><Button className="mt-3 w-full" onClick={() => { setPreview(false); toast.success("已分享给家人（演示）"); }}>确认发送给家人</Button></Sheet>}><div className="p-5"><p className="mb-4 text-sm">选择希望让家人看到的成果</p>{["阅读等级", "累计阅读", "阅读习惯"].map((s) => <label key={s} className="mb-2 flex items-center gap-3 rounded-xl border bg-card p-3 text-sm"><input type="checkbox" checked={selected.includes(s)} onChange={() => setSelected((p) => p.includes(s) ? p.filter((x) => x !== s) : [...p,s])} />{s}</label>)}</div></Page>;
}

export function FamilyMe() {
  const { state, push, familyAction } = useProto();
  const child = activeChild(state);
  const L = state.listen;
  return (
    <div className="p-4">
      <Card>
        <h2 className="font-display text-xl font-bold">{state.familyLoggedIn ? `${child.name}的家` : "欢迎来知世少年"}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {state.familyLoggedIn ? `一个账号，全家共用 · 当前档案 ${child.name}（L${child.level}）` : "游客也能读、能听；想保存进度时再登录"}
        </p>
        {!state.familyLoggedIn ? <Button className="mt-3 w-full" onClick={() => familyAction("save", () => toast.success("进度已绑定（演示）"))}>保存进度，下次接着读</Button> : null}
      </Card>
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
        <Row
          icon={<Bell />}
          label="亲子听提醒"
          hint={L.reminder.on ? `每天 ${L.reminder.time}` : "未开启"}
          onClick={() => push({ s: "listenReminder" })}
        />
        <Row
          icon={<Crown />}
          label="会员与免费额度"
          hint={state.isMember ? "已开通" : `还剩 ${freeReadsLeft(state.selfReads.length, bonusTotal(state))} 篇免费`}
          onClick={() => push({ s: "member" })}
        />
        <Row icon={<TrendingUp />} label="成长报告" onClick={() => familyAction("save", () => push({ s: "growth" }))} />
        <Row icon={<History />} label="历史阅读记录" onClick={() => familyAction("save", () => push({ s: "history" }))} />
        <Row icon={<Heart />} label="我的关注" hint={`${state.following.length} 份`} onClick={() => push({ s: "following" })} />
        <Row icon={<BookOpen />} label="阅读测评" onClick={() => familyAction("save", () => push({ s: "assessment" }))} />
        {child.classId && (
          <Row icon={<Trophy />} label="班级阅读挑战" onClick={() => push({ s: "challenge", id: child.classId! })} />
        )}
        <Row icon={<Users />} label="管理孩子档案" onClick={() => familyAction("save", () => push({ s: "profiles" }))} />
      </div>
      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">付款、删除档案等操作需家长确认。</p>
    </div>
  );
}
