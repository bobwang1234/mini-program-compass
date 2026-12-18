import { createFileRoute } from "@tanstack/react-router";

import { Prototype } from "@/components/proto/workbench";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "拾阶阅读 · 可交互需求原型" },
    { name: "description", content: "中文分级阅读需求原型，体验教师、孩子与家长的阅读流程。" },
    { property: "og:title", content: "拾阶阅读 · 可交互需求原型" },
    { property: "og:description", content: "教师、孩子与家长三角色可交互阅读原型。" },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() { return <Prototype />; }
