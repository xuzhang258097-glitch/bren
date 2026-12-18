// Built from Bren/calendar.ts
// 与 Bren 的每日一练一样，按北京时间换日，周一为每周第一天。
const DAY = 86400000;
const OFFSET = 8 * 3600000;
export function progress(history, now = Date.now()) {
    const today = Math.floor((now + OFFSET) / DAY);
    const weekday = (today + 3) % 7;
    const days = new Set(history);
    const checked = days.has(today);
    // 今天未打卡时，昨天为止的连续记录仍然有效。
    const last = checked ? today : today - 1;
    let streak = 0;
    while (days.has(last - streak))
        streak++;
    const slots = Array.from("一二三四五六日", (label, i) => ({
        label, current: i === weekday, done: days.has(today - weekday + i)
    }));
    return { today, checked, streak, slots, next: (today + 1) * DAY - OFFSET };
}
