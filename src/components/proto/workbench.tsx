import { ChevronRight, Compass, FileText, GraduationCap, Headphones, Heart, Home, Layers, RotateCcw, Users } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { ProtoProvider, useProto, type Role, type Screen } from "@/lib/proto/store";
import { ROLE_LABEL, SCENARIOS } from "@/lib/proto/scenarios";
import { cn } from "@/lib/utils";
import { Discover, Following, Growth, ListDetail, Reader, Challenge, Plaza } from "./shared";
import { Classes, ClassDetail, ClassReport, Favorites, Invite, ListEdit, Members, StudentReport, TaskStats, TeacherLists, TeacherMe, Trial } from "./teacher";
import { Assessment, FamilyAccessSheet, FamilyHome, FamilyMe, HistoryPage, JoinClass, ListDone, Login, ProfileEdit, Profiles, ShareAchievement } from "./family";
import { ListenHub, ListenPlayer, ListenReminder, ListenTicker, MiniPlayer } from "./listen";
import { Page } from "./ui";
import { Member } from "./recommend";
import { TeacherVerify } from "./verification";

const TABS: Record<Role, { id: string; name: string; icon: ReactNode; title: string }[]> = {
  teacher: [
    { id: "discover", name: "发现", icon: <Compass />, title: "发现 · 每日资讯" },
    { id: "lists", name: "阅读清单", icon: <Layers />, title: "我的阅读清单" },
    { id: "classes", name: "班级", icon: <Users />, title: "我的班级" },
    { id: "me", name: "我的", icon: <GraduationCap />, title: "我的" },
  ],
  family: [
    { id: "home", name: "今日", icon: <Home />, title: "家庭阅读空间" },
    { id: "listen", name: "亲子听", icon: <Headphones />, title: "每天 15 分钟 · 亲子听" },
    { id: "plaza", name: "清单广场", icon: <Layers />, title: "阅读清单广场" },
    { id: "me", name: "我的", icon: <Heart />, title: "我的" },
  ],
};

function ScreenView({ screen }: { screen: Screen }) {
  switch (screen.s) {
    case "article": return <Reader key={`${screen.id}-${screen.listId}`} id={screen.id} listId={screen.listId} guide={screen.guide} auto={screen.auto} />;
    case "list": return <ListDetail id={screen.id} />;
    case "listEdit": return <ListEdit key={screen.id} id={screen.id} />;
    case "listDone": return <ListDone id={screen.id} />;
    case "class": return <ClassDetail key={screen.id} id={screen.id} />;
    case "members": return <Members id={screen.id} />;
    case "invite": return <Invite id={screen.id} />;
    case "challenge": return <Challenge id={screen.id} />;
    case "taskStats": return <TaskStats classId={screen.classId} listId={screen.listId} />;
    case "classReport": return <ClassReport id={screen.id} />;
    case "studentReport": return <StudentReport classId={screen.classId} studentId={screen.studentId} />;
    case "favorites": return <Favorites />;
    case "following": return <Following />;
    case "plaza": return <Page title="阅读清单广场"><Plaza /></Page>;
    case "assessment": return <Assessment />;
    case "growth": return <Growth />;
    case "profiles": return <Profiles />;
    case "profileEdit": return <ProfileEdit key={screen.id} id={screen.id} />;
    case "joinClass": return <JoinClass />;
    case "history": return <HistoryPage />;
    case "shareAchievement": return <ShareAchievement />;
    case "trial": return <Trial />;
    case "login": return <Login />;
    case "teacherVerify": return <TeacherVerify />;
    case "listen": return <ListenPlayer key={screen.id} id={screen.id} />;
    case "listenReminder": return <ListenReminder />;
    case "member": return <Member />;
  }
}

function RootScreen({ tab }: { tab: string }) {
  const { state } = useProto();
  if (tab === "discover") return <Discover />;
  if (tab === "plaza") return <Plaza />;
  if (state.role === "teacher") {
    if (tab === "lists") return <TeacherLists />;
    if (tab === "classes") return <Classes />;
    return <TeacherMe />;
  }
  if (tab === "home") return <FamilyHome />;
  if (tab === "listen") return <ListenHub />;
  return <FamilyMe />;
}

function Workbench() {
  const { state, setRole, setTab, jump, reset, update } = useProto();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [showSpec, setShowSpec] = useState(false);
  useEffect(() => setReady(true), []);
  const { role } = state;
  const nav = state.nav[role];
  const screen = nav.stack.at(-1);
  const tabs = TABS[role];
  const scenarios = SCENARIOS[role];
  const groups = [...new Set(scenarios.map((s) => s.group))];
  return <div className="min-h-screen bg-background">
    <header className="flex min-h-20 items-center justify-between gap-4 border-b bg-card px-5 md:px-10">
      <div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-seal font-display text-xl text-seal-foreground">知</div><div><div className="font-display text-xl font-bold tracking-wider">知世少年<span className="ml-3 align-middle font-sans text-[10px] font-normal tracking-widest text-muted-foreground">需求验证工作台</span></div><p className="mt-0.5 text-[11px] text-muted-foreground">为每个孩子，找到刚刚好的阅读</p></div></div>
      <div className="flex shrink-0 items-center gap-3"><span className="hidden rounded-full border px-3 py-1 text-[11px] text-primary sm:inline-flex">可交互原型 · V0.8</span><button type="button" onClick={() => setShowSpec((v) => !v)} className="flex items-center gap-1.5 text-xs font-medium text-primary"><FileText className="size-4" />{showSpec ? "返回原型" : "PRD 概览"}</button></div>
    </header>
    {showSpec ? <div className="mx-auto max-w-4xl p-8"><p className="text-xs tracking-widest text-seal">PRODUCT REQUIREMENTS</p><h1 className="mt-3 font-display text-3xl font-bold">分级阅读 · 需求说明</h1><p className="mt-4 leading-8 text-muted-foreground">面向中国 1–6 年级小学生，以教师选材与班级阅读清单为入口，由家长建档、孩子阅读，形成教学与成长的闭环。本原型不接真实微信登录、支付、AI、文件导出或音频。</p><div className="mt-6 grid gap-4 sm:grid-cols-3">{["教师免费选材、建班、发布清单并查看学情", "家长和孩子共用一个家庭入口，每天 15 分钟亲子听带动打开", "孩子按档案分级阅读，完成作业推进班级挑战"].map((t) => <div key={t} className="rounded-xl border bg-card p-5 text-sm leading-7">{t}</div>)}</div><h2 className="mt-8 font-display text-xl font-bold">核心规则</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7"><li>教师阅读免费；本班作业始终免费。</li><li>公开清单目录和关注免费；清单外文章超限后可付费或邀请新家庭解锁。</li><li>初期用 L1–L6 演示等级，不能等同于已验证的测评标准。</li><li>老师发布清单不限篇数；班级挑战以老师布置的文章全部读完为达标。</li><li>清单外文章每月免费 3 篇，会员价格为示例。</li></ul><p className="mt-8 text-sm text-muted-foreground">完整 PRD 将作为独立文档交付；包含页面清单、流程、规则、数据、异常、验收和待确认项。</p></div> : <div className="grid min-h-[900px] grid-cols-1 lg:grid-cols-[250px_minmax(470px,1fr)_270px] xl:grid-cols-[280px_minmax(470px,1fr)_290px]">
      <aside className="border-r bg-card p-5 lg:p-6" aria-label="场景导航">
        <div className="text-[10px] tracking-[0.2em] text-muted-foreground">01 / 选择体验角色</div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">{(["teacher", "family"] as const).map((r) => <button key={r} type="button" aria-pressed={role === r} className={cn("rounded-lg px-1 py-2 text-xs font-medium", role === r ? "bg-primary text-primary-foreground" : "text-muted-foreground")} onClick={() => { setRole(r); setActiveScenario(null); }}>{r === "teacher" ? "教师端" : "家庭端"}</button>)}</div>
        <div className="mt-7 flex items-center justify-between"><span className="text-[10px] tracking-[0.2em] text-muted-foreground">02 / 用户故事</span><span className="text-[10px] text-muted-foreground">{scenarios.length} 个场景</span></div>
        <div className="mt-3 max-h-[630px] overflow-y-auto">{groups.map((g) => <div key={g} className="mb-4"><h2 className="mb-1 text-[11px] font-semibold text-muted-foreground">{g}</h2>{scenarios.filter((s) => s.group === g).map((s) => <button key={s.label} type="button" className={cn("flex w-full items-center justify-between gap-1 rounded-lg px-2 py-2 text-left text-xs", activeScenario === s.label ? "bg-secondary font-semibold text-secondary-foreground" : "hover:bg-muted")} onClick={() => { jump(role, s.tab, s.stack); if (s.prepare) update(s.prepare); setActiveScenario(s.label); }}>{s.label}<ChevronRight className="size-3 shrink-0 opacity-50" /></button>)}</div>)}</div>
        <button type="button" disabled={!ready} onClick={() => { reset(); setActiveScenario(null); }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs text-muted-foreground"><RotateCcw className="size-3.5" />重置演示</button>
      </aside>
      <main className="stage-area flex flex-col items-center px-3 py-8 sm:px-7">
        <div className="mb-5 flex w-full max-w-[400px] items-center justify-between"><div><p className="text-[10px] tracking-widest text-stage-foreground/60">LIVE PROTOTYPE</p><h2 className="mt-1 font-display text-lg text-stage-foreground">{ROLE_LABEL[role]} · {activeScenario ?? "自由体验"}</h2></div><span className="rounded-full border border-stage-foreground/25 px-2 py-1 text-[10px] text-stage-foreground/75">手机预览</span></div>
        <div data-testid="phone" className="phone relative flex h-[780px] w-full max-w-[390px] shrink-0 flex-col overflow-hidden rounded-[36px] border-[7px] border-foreground bg-card shadow-2xl">
          <div className="flex h-8 shrink-0 items-center justify-between bg-card px-5 text-[10px] font-semibold"><span>9:41</span><div className="h-3 w-24 rounded-full bg-foreground" /><span>▮▮▮ 100%</span></div>
          <div className="relative min-h-0 flex-1"><ListenTicker />
            {screen ? <ScreenView screen={screen} /> : <Page title={tabs.find((t) => t.id === nav.tab)?.title ?? "知世少年"} root footer={<>{role === "family" ? <MiniPlayer /> : null}<nav className="flex justify-around" aria-label="手机底部导航">{tabs.map((t) => <button key={t.id} type="button" aria-pressed={t.id === nav.tab} onClick={() => setTab(t.id)} className={cn("flex flex-1 flex-col items-center gap-1 text-[10px] [&_svg]:size-5", t.id === nav.tab ? "text-primary" : "text-muted-foreground")}>{t.icon}{t.name}</button>)}</nav></>}><RootScreen tab={nav.tab} /></Page>}
            {role === "family" ? <FamilyAccessSheet /> : null}
            <div aria-hidden className="pointer-events-none absolute top-2.5 right-3 flex h-7 w-20 items-center justify-center gap-2 rounded-full border bg-card/80 text-sm">···<span className="h-4 border-l" />◎</div>
          </div>
          <div className="flex h-5 shrink-0 items-center justify-center bg-card"><div className="h-1 w-28 rounded-full bg-foreground" /></div>
        </div>
        <p className="mt-5 max-w-[390px] text-center text-[11px] leading-6 text-stage-foreground/60">点击左侧场景直达流程，或在手机中自由探索。<br />教师端和家庭端的数据互通；刷新后恢复示例状态。</p>
      </main>
      <aside className="border-l bg-card p-6" aria-label="原型说明"><div className="text-[10px] tracking-[0.2em] text-muted-foreground">03 / 本次验证</div><h2 className="mt-3 font-display text-xl font-bold leading-8">让需求，<br />先走一遍。</h2><p className="mt-3 text-xs leading-7 text-muted-foreground">这不是已经上线的应用，而是一份可以点击、切换角色、验证流程的需求原型。</p><div className="my-6 border-t" /><h3 className="text-xs font-semibold">建议这样体验</h3><ol className="mt-3 space-y-4 text-xs leading-6 text-muted-foreground"><li><b className="text-primary">1.</b> 教师：在“阅读清单”里选班级，采用一份推荐清单并发布。</li><li><b className="text-primary">2.</b> 家庭：先点“游客首次打开”体验读听，再点“老师分享”体验提交时轻登录。</li><li><b className="text-primary">3.</b> 家庭：进入老师清单，阅读、答题，再回教师端看完成情况。</li><li><b className="text-primary">4.</b> 家庭：在“为孩子推荐”里点开两篇清单外的文章，看付费拦截。</li></ol><div className="my-6 border-t" /><h3 className="text-xs font-semibold">当前演示假设</h3><div className="mt-3 space-y-3 text-[11px] leading-6 text-muted-foreground"><p>L1–L6 ≈ 小学 1–6 年级；内容和报告均为示例。</p><p>亲子听每天一期约 15 分钟，当天和近 7 天免费；每周目标 5 天。节目为示例稿，原型没有声音。</p><p>清单外自选每月免费 3 篇，邀请 1 个家庭 +3 篇，亲子听连听 3 天 +1 篇、7 天再 +2 篇（每月最多 6 篇，上限为示例）；月卡 ¥19、年卡 ¥168 为示例价格。</p><p>推荐用可解释的规则演示（兴趣、学情、时事与 AI、同年级在用），不是真实算法。</p><p>教师端和家庭端都采用主题插图的大卡片与双列图文卡片；封面为原型示例，不代表现场照片。</p><p>老师发布清单不限篇数；班级挑战只看布置的文章是否读完。</p></div><div className="mt-6 rounded-xl bg-secondary p-3 text-xs leading-6 text-secondary-foreground">已确认：教师和作业免费；孩子使用家长账号、家长和孩子看同一套内容；超限可付费或拉新解锁。</div><p className="mt-5 text-[10px] leading-5 text-muted-foreground">产品名称已定为“知世少年”。真实 AI 分级标准、内容审核、定价和挑战口径仍需评审。</p></aside>
    </div>}
    <footer className="flex flex-wrap justify-between gap-2 border-t px-6 py-4 text-[10px] text-muted-foreground"><span>知世少年 / 需求阶段 · 2026.12</span><span>把阅读的每一步，交给刚刚好的文字。</span></footer>
  </div>;
}

export function Prototype() { return <ProtoProvider><Workbench /></ProtoProvider>; }
