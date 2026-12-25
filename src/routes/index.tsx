import { createFileRoute } from "@tanstack/react-router";

import { Prototype } from "@/components/proto/workbench";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "知世少年 · 可交互需求原型" },
    { name: "description", content: "面向小学生和家长的免费中文分级阅读需求原型，发现精选内容、按年级阅读，自由体验亲子听与讨论。" },
    { property: "og:title", content: "知世少年 · 可交互需求原型" },
    { property: "og:description", content: "小学生和家长的免费分级阅读可交互原型。" },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() { return <Prototype />; }
