import a1 from "@/assets/covers/a1.asset.json";
import a2 from "@/assets/covers/a2.asset.json";
import a3 from "@/assets/covers/a3.asset.json";
import a4 from "@/assets/covers/a4.asset.json";
import a5 from "@/assets/covers/a5.asset.json";
import a6 from "@/assets/covers/a6.asset.json";
import a7 from "@/assets/covers/a7.asset.json";
import a8 from "@/assets/covers/a8.asset.json";
import a9 from "@/assets/covers/a9.asset.json";
import a10 from "@/assets/covers/a10.asset.json";
import a11 from "@/assets/covers/a11.asset.json";
import a12 from "@/assets/covers/a12.asset.json";

import { cn } from "@/lib/utils";

const COVER_SOURCES: Record<string, string> = {
  a1: a1.url,
  a2: a2.url,
  a3: a3.url,
  a4: a4.url,
  a5: a5.url,
  a6: a6.url,
  a7: a7.url,
  a8: a8.url,
  a9: a9.url,
  a10: a10.url,
  a11: a11.url,
  a12: a12.url,
};

export function ArticleCover({ articleId, className, priority = false }: { articleId: string; className?: string; priority?: boolean }) {
  const src = COVER_SOURCES[articleId];
  if (!src) throw new Error(`Missing prototype cover for ${articleId}`);
  return <img
    src={src}
    alt=""
    width={736}
    height={552}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"}
    className={cn("block h-full w-full object-cover", className)}
  />;
}
