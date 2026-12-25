import { GraduationCap, Heart } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { enterApp, useProto } from "@/lib/proto/store";
import { cn } from "@/lib/utils";

const IDENTITIES = [
  { id: "teacher", name: "我是老师", desc: "选文章、建班级、布置阅读清单，看全班读得怎么样", icon: <GraduationCap /> },
  { id: "family", name: "我是学生 / 学生家长", desc: "读老师留的清单，听每日亲子听，看孩子的阅读成长", icon: <Heart /> },
] as const;

/** 打开后的第一页：先选身份再登录；“随便逛逛”不登录，按学生/家长端浏览。 */
export function Entry() {
  const { update } = useProto();
  const [choice, setChoice] = useState<"teacher" | "family" | null>(null);
  return (
    <div className="absolute inset-0 flex flex-col overflow-y-auto bg-background px-6 pt-12 pb-6">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-seal font-display text-3xl text-seal-foreground">知</div>
      <h1 className="mt-5 font-display text-2xl font-bold tracking-wide">欢迎来到知世少年</h1>
      <p className="mt-2 text-sm text-muted-foreground">所有内容免费。先告诉我们你是谁，方便为你准备合适的内容。</p>
      <div role="radiogroup" aria-label="选择身份" className="mt-7 space-y-3">
        {IDENTITIES.map((it) => (
          <button
            key={it.id}
            type="button"
            role="radio"
            aria-checked={choice === it.id}
            onClick={() => setChoice(it.id)}
            className={cn(
              "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border-2 bg-card p-4 text-left transition-colors",
              choice === it.id ? "border-primary bg-secondary" : "border-border hover:bg-muted/60",
            )}
          >
            <span className={cn("flex size-12 items-center justify-center rounded-xl [&_svg]:size-6", choice === it.id ? "bg-primary text-primary-foreground" : "bg-muted text-primary")}>{it.icon}</span>
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold">{it.name}</span>
              <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{it.desc}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="mt-auto pt-8">
        <Button className="h-12 w-full text-base" disabled={!choice} onClick={() => { if (choice) update((s) => enterApp(s, choice)); }}>
          {choice ? "微信一键登录并进入" : "请先选择身份"}
        </Button>
        <Button variant="ghost" className="mt-2 w-full" onClick={() => update((s) => enterApp(s, "browse"))}>
          随便逛逛
        </Button>
        <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">
          随便逛逛会先按学生 / 学生家长的内容浏览，之后可在“我的”里登录或切换身份。
          <br />
          原型演示，不请求真实微信授权。
        </p>
      </div>
    </div>
  );
}
