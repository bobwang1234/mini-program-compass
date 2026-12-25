import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProto } from "@/lib/proto/store";
import { Card, Page } from "./ui";

export function TeacherVerify() {
  const { state, update, pop } = useProto();
  const [proofReady, setProofReady] = useState(false);
  const [school, setSchool] = useState("");
  const [pending, setPending] = useState(false);
  const verified = state.teacherStatus === "verified";
  return <Page title="教师身份认证" footer={verified ? <Button className="w-full" onClick={pop}>返回阅读</Button> : pending ? <Button className="w-full" onClick={() => update((s) => ({ ...s, teacherStatus: "verified" }))}>演示：审核通过</Button> : <Button className="w-full" disabled={!school.trim() || !proofReady} onClick={() => { update((s) => ({ ...s, teacherStatus: "logged" })); setPending(true); }}>提交认证申请（演示）</Button>}><div className="space-y-4 p-4"><Card><ShieldCheck className="size-8 text-primary" /><h2 className="mt-2 font-display text-lg font-bold">{verified ? "教师认证已通过（演示）" : pending ? "申请已提交（演示）" : "认证一次，备课更自在"}</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">{verified ? "家长会看到“已认证教师”标识，安心选材、布置阅读任务。" : pending ? "等待身份核验，不影响继续阅读和选材。下面的按钮仅模拟审核结果。" : "内容对所有人免费。认证是为了让家长确认清单来自真实的老师；认证期间仍可浏览阅读，不强制上传身份证或做人脸识别。"}</p></Card>{!verified && !pending && <><p className="text-xs font-medium text-primary">首期：人工审核任职证明</p><label className="block text-xs font-medium">任教学校<Input className="mt-2" value={school} onChange={(e) => setSchool(e.target.value)} placeholder="填写学校名称" /></label><Card><p className="text-sm font-medium">提交打码后的任职证明</p><p className="mt-2 text-xs leading-6 text-muted-foreground">建议保留姓名、学校和在职身份，遮住身份证号、工资、其他人员信息。原型不收集或上传真实材料。</p><label className="mt-3 flex items-center gap-2 text-xs"><input type="checkbox" checked={proofReady} onChange={(e) => setProofReady(e.target.checked)} />演示：已准备打码任职材料</label></Card></>}<p className="text-xs leading-6 text-muted-foreground">此页演示认证体验，尚未连接学校名单或真实审核。仅填写学校不能证明教师身份；教师资格证也不能单独证明当前在职。</p></div></Page>;
}
