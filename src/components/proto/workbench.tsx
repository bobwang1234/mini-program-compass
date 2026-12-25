import { ChevronRight, FileText, Heart, Home, Layers, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { ProtoProvider, useProto, type Screen } from "@/lib/proto/store";
import { SCENARIOS } from "@/lib/proto/scenarios";
import { cn } from "@/lib/utils";
import { Following, Growth, ListDetail, Reader } from "./shared";
import { GradeSetup, FamilyHome, FamilyMe, HistoryPage, ListDone, Login, LoginSheet, ProfileEdit, Profiles, ShareAchievement } from "./family";
import { FamilyPlaza } from "./plaza";
import { ListenHub, ListenPlayer, ListenReminder, ListenTicker, MiniPlayer } from "./listen";
import { Page } from "./ui";

const TABS: { id: string; name: string; icon: ReactNode; title: string }[] = [
  { id: "home", name: "今日", icon: <Home />, title: "知世少年" },
  { id: "plaza", name: "清单广场", icon: <Layers />, title: "阅读清单广场" },
  { id: "me", name: "我的", icon: <Heart />, title: "我的" },
];

function ScreenView({ screen }: { screen: Screen }) {
  switch (screen.s) {
    case "article": return <Reader key={`${screen.id}-${screen.listId}`} id={screen.id} listId={screen.listId} auto={screen.auto} />;
    case "list": return <ListDetail id={screen.id} />;
    case "listDone": return <ListDone id={screen.id} />;
    case "following": return <Following />;
    case "gradeSetup": return <GradeSetup />;
    case "growth": return <Growth />;
    case "profiles": return <Profiles />;
    case "profileEdit": return <ProfileEdit key={screen.id} id={screen.id} />;
    case "history": return <HistoryPage />;
    case "shareAchievement": return <ShareAchievement />;
    case "login": return <Login />;
    case "listen": return <ListenPlayer key={screen.id} id={screen.id} />;
    case "listenReminder": return <ListenReminder />;
    case "listenHub": return <ListenHub />;
  }
}

function RootScreen({ tab }: { tab: string }) {
  if (tab === "plaza") return <FamilyPlaza />;
  if (tab === "home") return <FamilyHome />;
  return <FamilyMe />;
}

const SPEC_POINTS = ["打开就是内容：不选身份、不登录，直接读和听", "每天 15 分钟亲子听，带动家长每天打开", "孩子按年级读到难度合适的版本，读完有题、有记录"];
const SPEC_RULES = [
  "只有一种用户：学生和学生家长，共用一个入口。没有老师端，也没有班级、作业和班级挑战。",
  "全部内容免费，没有会员、付费墙或篇数限制。",
  "浏览、阅读、收听不用登录；想保存阅读和收听记录时才登录。",
  "清单广场分四块：我关注的清单、名校名师推荐、知世少年推荐、信息流，可搜索。名师只是清单的署名，不是产品里的角色。",
  "不做阅读评测；L1–L6 对应小学 1–6 年级，默认按所在年级阅读，可主动挑战更高等级。",
];
const ASSUMPTIONS = [
  "L1–L6 对应小学 1–6 年级；原型正文为三档示例，正式内容需按六个年级分别制作。",
  "全部内容免费，没有会员、付费或篇数限制。",
  "亲子听每天一期约 15 分钟，从首页卡片进入；每周目标 5 天。节目为示例稿，原型没有声音。",
  "清单广场里的学校、名师称号和编辑部清单都是示例。",
  "推荐用可解释的规则演示（兴趣、时事与 AI、是否今天更新），不是真实算法。",
  "封面为原型示例插图，不代表现场照片。",
];

function Workbench() {
  const { state, setTab, jump, reset, update } = useProto();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [showSpec, setShowSpec] = useState(false);
  useEffect(() => setReady(true), []);
  const nav = state.nav;
  const screen = nav.stack.at(-1);
  const groups = [...new Set(SCENARIOS.map((s) => s.group))];
  return <div className="min-h-screen bg-background">
    <header className="flex min-h-20 items-center justify-between gap-4 border-b bg-card px-5 md:px-10">
      <div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-seal font-display text-xl text-seal-foreground">知</div><div><div className="font-display text-xl font-bold tracking-wider">知世少年<span className="ml-3 align-middle font-sans text-[10px] font-normal tracking-widest text-muted-foreground">需求验证工作台</span></div><p className="mt-0.5 text-[11px] text-muted-foreground">为每个孩子，找到刚刚好的阅读</p></div></div>
      <div className="flex shrink-0 items-center gap-3"><span className="hidden rounded-full border px-3 py-1 text-[11px] text-primary sm:inline-flex">可交互原型 · V1.2</span><button type="button" onClick={() => setShowSpec((v) => !v)} className="flex items-center gap-1.5 text-xs font-medium text-primary"><FileText className="size-4" />{showSpec ? "返回原型" : "PRD 概览"}</button></div>
    </header>
    {showSpec ? <div className="mx-auto max-w-4xl p-8"><p className="text-xs tracking-widest text-seal">PRODUCT REQUIREMENTS</p><h1 className="mt-3 font-display text-3xl font-bold">知世少年 · 需求说明</h1><p className="mt-4 leading-8 text-muted-foreground">面向中国 1–6 年级小学生和家长的免费分级阅读：家长和孩子共用一个入口，自己挑文章和清单来读，每天一起听一期亲子听。本原型不接真实微信登录、AI 或音频。</p><div className="mt-6 grid gap-4 sm:grid-cols-3">{SPEC_POINTS.map((t) => <div key={t} className="rounded-xl border bg-card p-5 text-sm leading-7">{t}</div>)}</div><h2 className="mt-8 font-display text-xl font-bold">核心规则</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7">{SPEC_RULES.map((t) => <li key={t}>{t}</li>)}</ul><p className="mt-8 text-sm text-muted-foreground">完整 PRD 作为独立文档交付；包含需求调研、功能清单、交互设计、验收和待确认项。</p></div> : <div className="grid min-h-[900px] grid-cols-1 lg:grid-cols-[250px_minmax(470px,1fr)_270px] xl:grid-cols-[280px_minmax(470px,1fr)_290px]">
      <aside className="border-r bg-card p-5 lg:p-6" aria-label="场景导航">
        <div className="flex items-center justify-between"><span className="text-[10px] tracking-[0.2em] text-muted-foreground">01 / 用户故事</span><span className="text-[10px] text-muted-foreground">{SCENARIOS.length} 个场景</span></div>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">只有学生 / 学生家长一种用户，没有老师端。</p>
        <div className="mt-3 max-h-[680px] overflow-y-auto">{groups.map((g) => <div key={g} className="mb-4"><h2 className="mb-1 text-[11px] font-semibold text-muted-foreground">{g}</h2>{SCENARIOS.filter((s) => s.group === g).map((s) => <button key={s.label} type="button" className={cn("flex w-full items-center justify-between gap-1 rounded-lg px-2 py-2 text-left text-xs", activeScenario === s.label ? "bg-secondary font-semibold text-secondary-foreground" : "hover:bg-muted")} onClick={() => { jump(s.tab, s.stack); if (s.prepare) update(s.prepare); setActiveScenario(s.label); }}>{s.label}<ChevronRight className="size-3 shrink-0 opacity-50" /></button>)}</div>)}</div>
        <button type="button" disabled={!ready} onClick={() => { reset(); setActiveScenario(null); }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs text-muted-foreground"><RotateCcw className="size-3.5" />重置演示</button>
      </aside>
      <main className="stage-area flex flex-col items-center px-3 py-8 sm:px-7">
        <div className="mb-5 flex w-full max-w-[400px] items-center justify-between"><div><p className="text-[10px] tracking-widest text-stage-foreground/60">LIVE PROTOTYPE</p><h2 className="mt-1 font-display text-lg text-stage-foreground">{activeScenario ?? "自由体验"}</h2></div><span className="rounded-full border border-stage-foreground/25 px-2 py-1 text-[10px] text-stage-foreground/75">手机预览</span></div>
        <div data-testid="phone" className="phone relative flex h-[780px] w-full max-w-[390px] shrink-0 flex-col overflow-hidden rounded-[36px] border-[7px] border-foreground bg-card shadow-2xl">
          <div className="flex h-8 shrink-0 items-center justify-between bg-card px-5 text-[10px] font-semibold"><span>9:41</span><div className="h-3 w-24 rounded-full bg-foreground" /><span>▮▮▮ 100%</span></div>
          <div className="relative min-h-0 flex-1"><ListenTicker />
            {screen ? <ScreenView screen={screen} /> : <Page title={TABS.find((t) => t.id === nav.tab)?.title ?? "知世少年"} root footer={<><MiniPlayer /><nav className="flex justify-around" aria-label="手机底部导航">{TABS.map((t) => <button key={t.id} type="button" aria-pressed={t.id === nav.tab} onClick={() => setTab(t.id)} className={cn("flex flex-1 flex-col items-center gap-1 text-[10px] [&_svg]:size-5", t.id === nav.tab ? "text-primary" : "text-muted-foreground")}>{t.icon}{t.name}</button>)}</nav></>}><RootScreen tab={nav.tab} /></Page>}
            <LoginSheet />
            <div aria-hidden className="pointer-events-none absolute top-2.5 right-3 flex h-7 w-20 items-center justify-center gap-2 rounded-full border bg-card/80 text-sm">···<span className="h-4 border-l" />◎</div>
          </div>
          <div className="flex h-5 shrink-0 items-center justify-center bg-card"><div className="h-1 w-28 rounded-full bg-foreground" /></div>
        </div>
        <p className="mt-5 max-w-[390px] text-center text-[11px] leading-6 text-stage-foreground/60">点击左侧场景直达流程，或在手机中自由探索。<br />刷新后恢复示例状态。</p>
      </main>
      <aside className="border-l bg-card p-6" aria-label="原型说明"><div className="text-[10px] tracking-[0.2em] text-muted-foreground">02 / 本次验证</div><h2 className="mt-3 font-display text-xl font-bold leading-8">让需求，<br />先走一遍。</h2><p className="mt-3 text-xs leading-7 text-muted-foreground">这不是已经上线的应用，而是一份可以点击、验证流程的需求原型。</p><div className="my-6 border-t" /><h3 className="text-xs font-semibold">建议这样体验</h3><ol className="mt-3 space-y-4 text-xs leading-6 text-muted-foreground"><li><b className="text-primary">1.</b> 先点“重置演示”，手机里直接是首页，不用登录。</li><li><b className="text-primary">2.</b> 点今日亲子听的“一键播放”，再看“本周记录与往期”。</li><li><b className="text-primary">3.</b> 打开“清单广场”，看四个模块，再搜一下“机器人”。</li><li><b className="text-primary">4.</b> 读一篇文章、答题，点“完成阅读”时才会请你登录。</li></ol><div className="my-6 border-t" /><h3 className="text-xs font-semibold">当前演示假设</h3><div className="mt-3 space-y-3 text-[11px] leading-6 text-muted-foreground">{ASSUMPTIONS.map((t) => <p key={t}>{t}</p>)}</div><div className="mt-6 rounded-xl bg-secondary p-3 text-xs leading-6 text-secondary-foreground">已确认：不做老师端，也不做班级和作业；内容纯免费；孩子使用家长账号，家长和孩子看同一套内容。</div><p className="mt-5 text-[10px] leading-5 text-muted-foreground">产品名称已定为“知世少年”。真实 AI 分级标准和内容审核仍需评审。</p></aside>
    </div>}
    <footer className="flex flex-wrap justify-between gap-2 border-t px-6 py-4 text-[10px] text-muted-foreground"><span>知世少年 / 需求阶段 · 2026.12</span><span>把阅读的每一步，交给刚刚好的文字。</span></footer>
  </div>;
}

export function Prototype() { return <ProtoProvider><Workbench /></ProtoProvider>; }
