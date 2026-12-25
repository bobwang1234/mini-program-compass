// 日期一律用本地日历日的 "YYYY-MM-DD" 字符串，记录里保存完整日期，跨月、跨年都不会错位。

const pad = (n: number) => String(n).padStart(2, "0");
/** 设备本地时间的今天。 */
export const toISO = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isISO = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

const utc = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};
/** 从固定起点数的第几天，用来算两个日期相差几天。 */
export const dayNumber = (iso: string): number => Math.round(utc(iso) / 86_400_000);
export const addDays = (iso: string, n: number): string => new Date(utc(iso) + n * 86_400_000).toISOString().slice(0, 10);

/** 所在那一周的周一。一周从周一到周日。 */
export function weekStart(iso: string): string {
  const dow = new Date(utc(iso)).getUTCDay();
  return addDays(iso, -((dow + 6) % 7));
}
export const weekDates = (iso: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(weekStart(iso), i));

/** 「12月18日」；和今天不在同一年时带上年份。 */
export function dateLabel(iso: string, today?: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const md = `${m ?? 1}月${d ?? 1}日`;
  return today && today.slice(0, 4) !== iso.slice(0, 4) ? `${y ?? ""}年${md}` : md;
}
