import { ChevronRight, FileText, Heart, Home, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ProtoProvider, useProto, type Screen } from "@/lib/proto/store";
import { SCENARIOS } from "@/lib/proto/scenarios";
import { cn } from "@/lib/utils";
import { Reader } from "./shared";
import { GradeSetup, FamilyHome, FamilyMe, HistoryPage, Login, LoginSheet, ProfileEdit, Profiles } from "./family";
import { ListenPage } from "./listen";
import { Page } from "./ui";
import { ContentSearch } from "./search";

const TABS: { id: string; name: string; icon: ReactNode; title: string }[] = [
  { id: "home", name: "今日", icon: <Home />, title: "知世少年" },
  { id: "me", name: "我的", icon: <Heart />, title: "我的" },
];

function ScreenView({ screen }: { screen: Screen }) {
  switch (screen.s) {
    case "article": return <Reader key={screen.id} id={screen.id} />;
    case "listen": return <ListenPage key={screen.date} date={screen.date} />;
    case "gradeSetup": return <GradeSetup />;
    case "profiles": return <Profiles />;
    case "profileEdit": return <ProfileEdit key={screen.id} id={screen.id} />;
    case "history": return <HistoryPage />;
    case "login": return <Login />;
    case "search": return <ContentSearch />;
    case "articles": return <ContentSearch browse />;
  }
}

function RootScreen({ tab }: { tab: string }) {
  if (tab === "home") return <FamilyHome />;
  return <FamilyMe />;
}

const SPEC_POINTS = ["首次选年级或随便逛逛：不选身份、不登录", "内容优先：多篇文章推荐，听和聊自由参与", "孩子按年级读到难度合适的版本，可以主动挑战，不考试"];
const SPEC_RULES = [
  "只有家庭端：学生和家长共用一个入口。底部只有“今日”和“我的”。",
  "首页顺序：顶部全局搜索 → 场景化今日亲子听 → 为孩子推荐 → 更多精彩内容 → 和孩子聊一句。取消独立今日精选；亲子听以早餐和上学路上为场景，适度放大，注明音频未接入；文章跨模块去重、未读优先，保留主题标签。",
  "和孩子聊一句：默认展示今日同主题问题及低/高年级参考回答；可手动换话题或查看更多，不自动切换、不评分。参考回答是编辑示例，不是唯一答案。",
  "不做阅读清单、清单广场和关注；不做会员、付费、广告；不做阅读测评和自动升降级。",
  "日期全部用设备的真实日期；本周收听按周一到周日算，同一天只算一天，记录保存完整日期。",
  "首次可选择所在年级或随便逛逛；年级不预选，随便逛逛默认展示六年级（L6）内容；选择和记录保存在本机，后续打开不重复引导，可随时修改年级；登录只用于按孩子长期保存。",
];
const ASSUMPTIONS = [
  "文章和节目都是示例，不是真实新闻；示例节目只有 6 期，按日期循环排期，第一次打开的那天排第一期。",
  "没有音频：亲子听以分段文字稿呈现，由家长手动标记“这一段听完了”。",
  "正文只有三档示例（L1–2、L3–4、L5–6 各共用一份），还没有六套独立正文。",
  "未接入：微信登录、微信订阅提醒、微信分享、文章朗读。",
  "记录保存在本机浏览器里，不是云端同步。",
  "推荐用可解释的规则演示，不是真实算法，也没有真实用户和热度数据。",
];

function Workbench() {
  const { state, today, setTab, jump, reset, update } = useProto();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [showSpec, setShowSpec] = useState(false);
  const ready = today !== "";
  const nav = state.nav;
  const screen = nav.stack.at(-1);
  const groups = [...new Set(SCENARIOS.map((s) => s.group))];
  return <div className="min-h-screen bg-background">
    <header className="flex min-h-20 items-center justify-between gap-4 border-b bg-card px-5 md:px-10">
      <div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-seal font-display text-xl text-seal-foreground">知</div><div><div className="font-display text-xl font-bold tracking-wider">知世少年<span className="ml-3 align-middle font-sans text-[10px] font-normal tracking-widest text-muted-foreground">需求验证工作台</span></div><p className="mt-0.5 text-[11px] text-muted-foreground">为每个孩子，找到刚刚好的阅读</p></div></div>
      <div className="flex shrink-0 items-center gap-3"><span className="hidden rounded-full border px-3 py-1 text-[11px] text-primary sm:inline-flex">可交互原型 · V1.5</span><button type="button" onClick={() => setShowSpec((v) => !v)} className="flex items-center gap-1.5 text-xs font-medium text-primary"><FileText className="size-4" />{showSpec ? "返回原型" : "PRD 概览"}</button></div>
    </header>
    {showSpec ? <div className="mx-auto max-w-4xl p-8"><p className="text-xs tracking-widest text-seal">PRODUCT REQUIREMENTS</p><h1 className="mt-3 font-display text-3xl font-bold">知世少年 · 需求说明</h1><p className="mt-4 leading-8 text-muted-foreground">面向中国 1–6 年级小学生和家长的免费阅读：家长和孩子共用一个入口，自主发现精选内容、按年级阅读，也可以体验亲子听与讨论。本原型没有接入微信登录、提醒、分享、AI 和音频。</p><div className="mt-6 grid gap-4 sm:grid-cols-3">{SPEC_POINTS.map((t) => <div key={t} className="rounded-xl border bg-card p-5 text-sm leading-7">{t}</div>)}</div><h2 className="mt-8 font-display text-xl font-bold">核心规则</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7">{SPEC_RULES.map((t) => <li key={t}>{t}</li>)}</ul><p className="mt-8 text-sm text-muted-foreground">完整 PRD 作为独立文档交付；包含需求调研、功能清单、交互设计、验收和待确认项。</p></div> : <div className="grid min-h-[900px] grid-cols-1 lg:grid-cols-[250px_minmax(470px,1fr)_270px] xl:grid-cols-[280px_minmax(470px,1fr)_290px]">
      <aside className="border-r bg-card p-5 lg:p-6" aria-label="场景导航">
        <div className="flex items-center justify-between"><span className="text-[10px] tracking-[0.2em] text-muted-foreground">01 / 用户故事</span><span className="text-[10px] text-muted-foreground">{SCENARIOS.length} 个场景</span></div>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">只有家庭端，核心是优质内容发现与自主阅读。</p>
        <div className="mt-3 max-h-[680px] overflow-y-auto">{groups.map((g) => <div key={g} className="mb-4"><h2 className="mb-1 text-[11px] font-semibold text-muted-foreground">{g}</h2>{SCENARIOS.filter((s) => s.group === g).map((s) => <button key={s.label} type="button" className={cn("flex w-full items-center justify-between gap-1 rounded-lg px-2 py-2 text-left text-xs", activeScenario === s.label ? "bg-secondary font-semibold text-secondary-foreground" : "hover:bg-muted")} disabled={!ready} onClick={() => { jump(s.tab, s.stack(today)); if (s.prepare) update(s.prepare); setActiveScenario(s.label); }}>{s.label}<ChevronRight className="size-3 shrink-0 opacity-50" /></button>)}</div>)}</div>
        <button type="button" disabled={!ready} onClick={() => { reset(); setActiveScenario(null); }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs text-muted-foreground"><RotateCcw className="size-3.5" />清空本机记录</button>
      </aside>
      <main className="stage-area flex flex-col items-center px-3 py-3 sm:px-7 lg:py-8">
        <div className="mb-5 hidden w-full max-w-[400px] lg:flex items-center justify-between"><div><p className="text-[10px] tracking-widest text-stage-foreground/60">LIVE PROTOTYPE</p><h2 className="mt-1 font-display text-lg text-stage-foreground">{activeScenario ?? "自由体验"}</h2></div><span className="rounded-full border border-stage-foreground/25 px-2 py-1 text-[10px] text-stage-foreground/75">手机预览</span></div>
        <div data-testid="phone" className="phone relative flex h-[calc(100dvh-110px)] w-full lg:h-[780px] max-w-[390px] shrink-0 flex-col overflow-hidden rounded-[36px] border-[7px] border-foreground bg-card shadow-2xl">
          <div className="flex h-8 shrink-0 items-center justify-between bg-card px-5 text-[10px] font-semibold"><span>9:41</span><div className="h-3 w-24 rounded-full bg-foreground" /><span>▮▮▮ 100%</span></div>
          <div className="relative min-h-0 flex-1">
            {!ready ? null : !state.gradeSelected ? <GradeSetup key="first-grade" firstVisit /> : screen ? <ScreenView screen={screen} /> : <Page title={TABS.find((t) => t.id === nav.tab)?.title ?? "知世少年"} root footer={<><nav className="flex justify-around" aria-label="手机底部导航">{TABS.map((t) => <button key={t.id} type="button" aria-pressed={t.id === nav.tab} onClick={() => setTab(t.id)} className={cn("flex flex-1 flex-col items-center gap-1 text-[10px] [&_svg]:size-5", t.id === nav.tab ? "text-primary" : "text-muted-foreground")}>{t.icon}{t.name}</button>)}</nav></>}><RootScreen tab={nav.tab} /></Page>}
            <LoginSheet />
            <div aria-hidden className="pointer-events-none absolute top-2.5 right-3 flex h-7 w-20 items-center justify-center gap-2 rounded-full border bg-card/80 text-sm">···<span className="h-4 border-l" />◎</div>
          </div>
          <div className="flex h-5 shrink-0 items-center justify-center bg-card"><div className="h-1 w-28 rounded-full bg-foreground" /></div>
        </div>
        <p className="mt-5 hidden max-w-[390px] lg:block text-center text-[11px] leading-6 text-stage-foreground/60">点击左侧场景直达流程，或在手机中自由探索。<br />记录保存在这台设备上，刷新后仍然保留。</p>
      </main>
      <aside className="border-l bg-card p-6" aria-label="原型说明"><div className="text-[10px] tracking-[0.2em] text-muted-foreground">02 / 本次验证</div><h2 className="mt-3 font-display text-xl font-bold leading-8">让需求，<br />先走一遍。</h2><p className="mt-3 text-xs leading-7 text-muted-foreground">这不是已经上线的应用，而是一份可以点击、验证流程的需求原型。</p><div className="my-6 border-t" /><h3 className="text-xs font-semibold">建议这样体验</h3><ol className="mt-3 space-y-4 text-xs leading-6 text-muted-foreground"><li><b className="text-primary">1.</b> 从早餐场景进入“亲子听”，或打开“为孩子推荐”的文章。</li><li><b className="text-primary">2.</b> 点顶部搜索，试试“机器人”，查看文章与亲子听结果。</li><li><b className="text-primary">3.</b> 刷新页面，到“我的 → 阅读与收听记录”看记录还在。</li><li><b className="text-primary">4.</b> 点左下“清空本机记录”可从头再来。</li></ol><div className="my-6 border-t" /><h3 className="text-xs font-semibold">当前演示假设</h3><div className="mt-3 space-y-3 text-[11px] leading-6 text-muted-foreground">{ASSUMPTIONS.map((t) => <p key={t}>{t}</p>)}</div><div className="mt-6 rounded-xl bg-secondary p-3 text-xs leading-6 text-secondary-foreground">已确认：只有家庭端；不做老师端、班级、作业、清单；内容纯免费，不做会员、付费、广告；不做阅读测评。</div><p className="mt-5 text-[10px] leading-5 text-muted-foreground">产品名称已定为“知世少年”。真实 AI 分级标准和内容审核仍需评审。</p></aside>
    </div>}
    <footer className="hidden flex-wrap justify-between gap-2 border-t lg:flex px-6 py-4 text-[10px] text-muted-foreground"><span>知世少年 / 需求阶段</span><span>把阅读的每一步，交给刚刚好的文字。</span></footer>
  </div>;
}

export function Prototype() { return <ProtoProvider><Workbench /></ProtoProvider>; }
