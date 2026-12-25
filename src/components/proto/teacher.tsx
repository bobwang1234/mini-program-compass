import { BookOpen, Heart, Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARTICLES, getArticle, PERIODS, CLASS_REPORT, SKILLS, QUESTION_RATES, gradeName, type Period } from "@/lib/proto/data";
import { classStats, memberDone, useProto, art, type ClassRoom } from "@/lib/proto/store";
import { TeacherListRecs } from "./recommend";
import { ArticleCard, Discover } from "./shared";
import { Bar, Card, Chips, Empty, Page, Row, Sheet, Stat, Tag } from "./ui";

export function TeacherLists() {
  const { state, update, push } = useProto();
  const create = () => {
    const id = `l${Date.now()}`;
    update((s) => ({ ...s, lists: [{ id, title: "新的阅读清单", desc: "", teacher: "王老师", mine: true, classId: null, articleIds: [], liveIds: [], published: false, followers: 0, newIds: [] }, ...s.lists] }));
    push({ s: "listEdit", id });
  };
  return <div className="space-y-3 p-4">
    <Button className="w-full" onClick={create}><Plus />创建阅读清单</Button>
    <TeacherListRecs />
    <h2 className="pt-1 font-display text-[15px] font-semibold">我的清单</h2>
    {state.lists.filter((l) => l.mine).map((l) => <Card key={l.id}>
      <div className="flex justify-between gap-2"><h2 className="font-display font-semibold">{l.title}</h2><Tag tone={l.published ? "primary" : "muted"}>{l.published ? "已发布" : "草稿"}</Tag></div>
      <p className="mt-1 text-xs text-muted-foreground">{l.articleIds.length} 篇 · {state.classes.find((c) => c.id === l.classId)?.name ?? "未选择班级"}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => push({ s: "listEdit", id: l.id })}>编辑</Button>
        {l.published && <Button size="sm" variant="outline" onClick={() => push({ s: "list", id: l.id })}>查看</Button>}
        <Button size="sm" variant="ghost" onClick={() => { const id = `l${Date.now()}`; update((s) => ({ ...s, lists: [...s.lists, { ...l, id, title: `${l.title}（副本）`, classId: null, published: false, liveIds: [], followers: 0 }] })); toast.success("已复制为草稿"); }}>复制</Button>
        <Button size="sm" variant="ghost" onClick={() => { if (window.confirm("确认删除这份清单？")) update((s) => ({ ...s, lists: s.lists.filter((x) => x.id !== l.id) })); }}>删除</Button>
      </div>
    </Card>)}
  </div>;
}

export function ListEdit({ id }: { id: string }) {
  const { state, update, push } = useProto();
  const l = state.lists.find((x) => x.id === id);
  const [addOpen, setAddOpen] = useState(false);
  const [error, setError] = useState("");
  if (!l) return <Page title="编辑清单"><Empty>清单已删除。</Empty></Page>;
  const patch = (p: Partial<typeof l>) => update((s) => ({ ...s, lists: s.lists.map((x) => x.id === id ? { ...x, ...p } : x) }));
  const publish = () => {
    if (!l.title.trim() || !l.classId || !l.articleIds.length) { setError("请填写标题、选择班级，并加入至少一篇文章。"); return; }
    patch({ published: true, liveIds: [...l.articleIds], newIds: l.articleIds.filter((a) => !l.liveIds.includes(a)) });
    toast.success(l.published ? "更新已发布，学生和关注者可看到新文章" : "已发布，全班可以开始读，清单已进入广场");
    push({ s: "list", id });
  };
  return <Page title={l.published ? "更新阅读清单" : "编辑阅读清单"} footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => toast.success("已保存")}>保存{l.published ? "修改" : "草稿"}</Button><Button className="flex-1" onClick={publish}>{l.published ? "发布更新" : "发布清单"}</Button></div>} overlay={<Sheet title="选择文章" open={addOpen} onClose={() => setAddOpen(false)}>{ARTICLES.map((a) => <ArticleCard key={a.id} article={a} extra={<Tag>{l.articleIds.includes(a.id) ? "已加入" : "加入"}</Tag>} onClick={() => { if (!l.articleIds.includes(a.id)) patch({ articleIds: [...l.articleIds, a.id] }); }} />)}</Sheet>}>
    <div className="space-y-4 p-4">
      <label className="block text-xs font-medium">清单标题<Input className="mt-1" value={l.title} onChange={(e) => patch({ title: e.target.value })} /></label>
      <label className="block text-xs font-medium">清单说明<textarea className="mt-1 w-full rounded-lg border bg-card p-2 text-sm" rows={3} value={l.desc} onChange={(e) => patch({ desc: e.target.value })} /></label>
      <label className="block text-xs font-medium">发布到班级<select className="mt-1 w-full rounded-lg border bg-card p-2 text-sm" value={l.classId ?? ""} onChange={(e) => patch({ classId: e.target.value || null })}><option value="">请选择班级</option>{state.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <Button variant="outline" className="w-full" onClick={() => push({ s: "class", id: "new" })}>创建新班级</Button>
      {l.classId && <p className="text-xs text-primary">发布篇数不限。本月已给这个班发布 {classStats(state, l.classId).used} 篇。</p>}
      <div className="flex justify-between"><h2 className="text-sm font-semibold">文章 · {l.articleIds.length} 篇</h2><Button size="sm" variant="outline" onClick={() => setAddOpen(true)}>添加文章</Button></div>
      {l.articleIds.map((aid) => <div key={aid} className="flex items-center gap-2 rounded-xl border bg-card p-3"><span className="min-w-0 flex-1 text-sm">{getArticle(aid)?.title}</span><button type="button" className="text-xs text-destructive" onClick={() => patch({ articleIds: l.articleIds.filter((a) => a !== aid) })}>移除</button></div>)}
      <p className="text-xs leading-5 text-muted-foreground">发布后所有人都可在广场查看、关注和阅读；本班孩子的完成情况会回到班级学情。</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  </Page>;
}

export function Classes() {
  const { state, push } = useProto();
  return <div className="space-y-3 p-4"><Button className="w-full" onClick={() => push({ s: "class", id: "new" })}><Plus />创建班级</Button>{state.classes.map((c) => <button key={c.id} type="button" className="w-full rounded-2xl border bg-card p-4 text-left" onClick={() => push({ s: "class", id: c.id })}><div className="flex items-center gap-3"><Users className="size-7 text-primary" /><div><h2 className="font-display font-semibold">{c.name}</h2><p className="text-xs text-muted-foreground">{c.members.length} 名学生 · {classStats(state, c.id).lists.length} 份阅读清单</p></div></div><p className="mt-3 text-xs text-primary">本月已发布 {classStats(state, c.id).used} 篇 · 发布不限量</p></button>)}</div>;
}

export function ClassDetail({ id }: { id: string }) {
  const { state, update, push, pop } = useProto();
  const cls = state.classes.find((c) => c.id === id);
  const [editing, setEditing] = useState(id === "new");
  const [name, setName] = useState(cls?.name ?? "");
  const [grade, setGrade] = useState(cls?.grade ?? 3);
  const save = () => {
    if (!name.trim()) { toast.error("请填写班级名称"); return; }
    if (cls) update((s) => ({ ...s, classes: s.classes.map((c) => c.id === id ? { ...c, name, grade } : c) }));
    else { const newId = `c${Date.now()}`; const newClass: ClassRoom = { id: newId, name, grade, code: "RD6N9X", prior: 0, members: [] }; update((s) => ({ ...s, classes: [...s.classes, newClass] })); pop(); }
    setEditing(false); toast.success("班级已保存");
  };
  if (editing) return <Page title={cls ? "编辑班级" : "创建班级"} footer={<Button className="w-full" onClick={save}>保存班级</Button>}><div className="space-y-4 p-4"><label className="block text-sm">班级名称<Input className="mt-2" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：三年级二班" /></label><label className="block text-sm">年级<select className="mt-2 w-full rounded-lg border bg-card p-2" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{[1,2,3,4,5,6].map((g) => <option key={g} value={g}>{gradeName(g)}</option>)}</select></label></div></Page>;
  if (!cls) return <Page title="班级"><Empty>班级已删除。</Empty></Page>;
  const st = classStats(state, id);
  return <Page title={cls.name}><div className="p-4"><Card><div className="flex gap-2"><Stat value={`${cls.members.length} 人`} label="班级成员" /><Stat value={`${st.lists.length} 份`} label="已发布清单" /></div></Card><div className="mt-3 overflow-hidden rounded-2xl border bg-card">
    <Row label="邀请入班" onClick={() => push({ s: "invite", id })} />
    <Row label="管理班级成员" onClick={() => push({ s: "members", id })} />
    <Row label="班级阅读挑战" hint={st.met ? "已达标" : `完成 ${Math.round(st.rate * 100)}%`} onClick={() => push({ s: "challenge", id })} />
    <Row label="班级学情报告" onClick={() => push({ s: "classReport", id })} />
    <Row label="编辑班级信息" onClick={() => setEditing(true)} />
    <Row label="删除班级" onClick={() => { if (window.confirm("确认删除班级？成员将退出班级，档案和成长记录保留。")) { update((s) => ({ ...s, classes: s.classes.filter((c) => c.id !== id), children: s.children.map((c) => c.classId === id ? { ...c, classId: null } : c), lists: s.lists.map((l) => l.classId === id ? { ...l, classId: null } : l) })); pop(); } }} />
  </div><h2 className="mt-5 mb-2 font-display font-semibold">阅读任务</h2>{st.lists.map((l) => <div key={l.id} className="mb-2 rounded-xl border bg-card"><Row label={l.title} hint="查看完成情况" onClick={() => push({ s: "taskStats", classId: id, listId: l.id })} /></div>)}</div></Page>;
}

export function Invite({ id }: { id: string }) {
  const { state, jump } = useProto();
  const cls = state.classes.find((c) => c.id === id);
  return <Page title="邀请入班"><div className="p-5 text-center"><Card><Users className="mx-auto size-10 text-primary" /><h2 className="mt-3 font-display text-xl font-bold">{cls?.name}</h2><p className="mt-2 text-xs text-muted-foreground">班级码</p><p className="mt-2 font-mono text-3xl font-bold tracking-widest">{cls?.code}</p><p className="mt-4 text-xs">家长登录后选择孩子档案，即可加入班级。</p></Card><Button className="mt-5 w-full" onClick={() => toast.success("已分享小程序邀请卡片（演示）")}>分享邀请卡片</Button><Button variant="outline" className="mt-2 w-full" onClick={() => toast.success(`班级码 ${cls?.code} 已复制（演示）`)}>复制班级码</Button><Button variant="ghost" className="mt-4 w-full" onClick={() => jump("family", "me", [{ s: "joinClass" }])}>模拟家长收到邀请 →</Button></div></Page>;
}

export function Members({ id }: { id: string }) {
  const { state, update, push } = useProto();
  const cls = state.classes.find((c) => c.id === id);
  return <Page title="班级成员"><div className="space-y-2 p-4">{cls?.members.map((m) => <Card key={m.id}><button type="button" onClick={() => push({ s: "studentReport", classId: id, studentId: m.id })} className="font-semibold">{m.name}{m.remark ? `（${m.remark}）` : ""} · L{m.level}</button><div className="mt-2 flex gap-2"><Button variant="outline" size="sm" onClick={() => { const remark = window.prompt("学生备注", m.remark); if (remark !== null) update((s) => ({ ...s, classes: s.classes.map((c) => c.id === id ? { ...c, members: c.members.map((x) => x.id === m.id ? { ...x, remark } : x) } : c) })); }}>修改备注</Button><Button variant="ghost" size="sm" onClick={() => { if (window.confirm(`确认移除 ${m.name}？`)) update((s) => ({ ...s, classes: s.classes.map((c) => c.id === id ? { ...c, members: c.members.filter((x) => x.id !== m.id) } : c), children: s.children.map((ch) => ch.id === m.childId ? { ...ch, classId: null } : ch) })); }}>移除成员</Button></div></Card>)}</div></Page>;
}

export function TaskStats({ classId, listId }: { classId: string; listId: string }) {
  const { state, push } = useProto();
  const l = state.lists.find((x) => x.id === listId);
  const cls = state.classes.find((c) => c.id === classId);
  const [expanded, setExpanded] = useState<string | null>(null);
  const total = cls?.members.length ?? 0;
  const complete = cls?.members.filter((m) => l?.liveIds.every((a) => memberDone(state, m).includes(a))).length ?? 0;
  return <Page title="任务完成情况"><div className="space-y-3 p-4"><h2 className="font-display font-bold">{l?.title}</h2><div className="flex gap-2"><Stat value={`${complete}/${total}`} label="已完成学生" /><Stat value={`${total ? Math.round(complete/total*100) : 0}%`} label="完成率" /></div>{l?.liveIds.map((aid) => { const a = getArticle(aid); const n = cls?.members.filter((m) => memberDone(state, m).includes(aid)).length ?? 0; const rates = QUESTION_RATES[aid] ?? [80, 70]; return <Card key={aid}><button type="button" className="w-full text-left" onClick={() => setExpanded(expanded === aid ? null : aid)}><div className="font-display font-semibold">{a?.title}</div><p className="mt-1 text-xs text-muted-foreground">{n}/{total} 人读完 · 点击查看答题情况</p></button>{expanded === aid && <div className="mt-3 space-y-2">{a?.questions.map((q, i) => <div key={q.q} className="text-xs"><p>{q.q}</p><p className="mt-1 text-muted-foreground">正确率 {rates[i]}% · {q.skill}</p><Bar value={rates[i] ?? 0} /></div>)}<p className="text-xs text-seal">概括主旨类题目值得在课堂上重点讲解。</p></div>}</Card>; })}<h3 className="font-semibold">学生明细</h3>{cls?.members.map((m) => <Row key={m.id} label={m.name} hint={`${memberDone(state, m).filter((a) => l?.liveIds.includes(a)).length}/${l?.liveIds.length ?? 0} 篇`} onClick={() => push({ s: "studentReport", classId, studentId: m.id })} />)}</div></Page>;
}

export function ClassReport({ id }: { id: string }) {
  const { state, push } = useProto();
  const [period, setPeriod] = useState<Period>("本月");
  const data = CLASS_REPORT[period];
  const cls = state.classes.find((c) => c.id === id);
  return <Page title="班级学情报告"><div className="pt-4"><Chips label="统计周期" options={PERIODS} value={period} onChange={setPeriod} /><div className="space-y-3 p-4"><h2 className="font-display font-semibold">{cls?.name} · {period}</h2><div className="flex gap-2"><Stat label="人均阅读" value={`${data.avgArticles} 篇`} /><Stat label="活跃学生" value={`${data.activeRate}%`} /></div><Card><h3 className="font-semibold">理解能力</h3>{SKILLS.map((sk, i) => <div key={sk} className="mt-3 text-xs"><div className="mb-1 flex justify-between"><span>{sk}</span><span>{data.skills[i]}%</span></div><Bar value={data.skills[i] ?? 0} /></div>)}</Card><Card><h3 className="font-semibold">教学建议（示例）</h3><p className="mt-2 text-xs leading-6">全班提取信息较稳定，推断理解相对薄弱。下周可选 L2–L3 的文章，结合“从哪里看出来”的问题做指导。</p></Card><Card><h3 className="font-semibold">阅读水平分布</h3>{[1,2,3,4,5,6].map((l) => <p key={l} className="mt-2 text-xs">L{l}：{cls?.members.filter((m) => m.level === l).length ?? 0} 人</p>)}</Card><h3 className="font-semibold">学生学情</h3>{cls?.members.map((m) => <Row key={m.id} label={m.name} hint={`L${m.level}`} onClick={() => push({ s: "studentReport", classId: id, studentId: m.id })} />)}</div></div></Page>;
}

export function StudentReport({ classId, studentId }: { classId: string; studentId: string }) {
  const { state } = useProto();
  const m = state.classes.find((c) => c.id === classId)?.members.find((x) => x.id === studentId);
  const [detail, setDetail] = useState<string | null>(null);
  if (!m) return <Page title="学生学情"><Empty>学生已离开班级。</Empty></Page>;
  const done = memberDone(state, m);
  return <Page title={`${m.name}的学情`}><div className="space-y-3 p-4"><div className="flex gap-2"><Stat label="阅读等级" value={`L${m.level}`} /><Stat label="本月读完" value={`${done.length} 篇`} /></div><Card>{SKILLS.map((sk,i) => <div key={sk} className="mt-2 text-xs"><p className="mb-1">{sk} · {m.acc[i]}%</p><Bar value={m.acc[i] ?? 0} /></div>)}</Card><Card><h3 className="font-semibold">指导重点（示例）</h3><p className="mt-1 text-xs leading-6">鼓励孩子先标出关键信息，再用自己的话说一说文章讲了什么。</p></Card><h3 className="font-semibold">阅读及答题记录</h3>{done.map((aid) => <Card key={aid}><button type="button" className="text-sm" onClick={() => setDetail(detail === aid ? null : aid)}>{getArticle(aid)?.title} · 查看答题</button>{detail === aid && <div className="mt-2 space-y-2">{getArticle(aid)?.questions.map((q) => <p key={q.q} className="text-xs text-muted-foreground">{q.q}<br />作答：{q.options[q.answer]} · 正确（示例）</p>)}</div>}</Card>)}</div></Page>;
}

export function Favorites() {
  const { state, push } = useProto();
  return <Page title="我的收藏">{ARTICLES.filter((a) => state.favorites.includes(a.id)).map((a) => <ArticleCard key={a.id} article={a} onClick={() => push(art(a.id))} />)}</Page>;
}

export function Trial() {
  return <Page title="发现 · 每日资讯"><Discover /></Page>;
}

export function TeacherMe() {
  const { state, push, update } = useProto();
  return <div className="p-4"><Card><p className="font-display text-xl font-bold">{state.teacherStatus === "guest" ? "欢迎，阅读新朋友" : "王老师"}</p><p className="mt-1 text-xs text-muted-foreground">{state.teacherStatus === "verified" ? "已认证教师（演示）" : state.teacherStatus === "logged" ? "已登录 · 待认证教师" : "未登录 · 可以先看内容"}</p><Button className="mt-3 w-full" variant="outline" onClick={() => push({ s: "teacherVerify" })}>{state.teacherStatus === "verified" ? "查看教师认证" : "登录并认证教师"}</Button></Card><div className="mt-4 overflow-hidden rounded-2xl border bg-card"><Row icon={<Heart />} label="我的收藏" onClick={() => push({ s: "favorites" })} /><Row icon={<BookOpen />} label="体验分级阅读" onClick={() => push({ s: "trial" })} /><Row icon={<Users />} label="切换身份" hint="老师 / 学生家长" onClick={() => update((s) => ({ ...s, entered: false }))} /></div></div>;
}
