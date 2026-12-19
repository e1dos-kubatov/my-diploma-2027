import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

/** 24-hour time picker (00:00 – 23:55). Replaces the browser's AM/PM time input. */
export function TimeInput({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  const [h, m] = (value || "08:00").split(":");
  const minutes = MINUTES.includes(m) ? MINUTES : [...MINUTES, m].sort();
  const cls = "h-9 rounded-md border border-input bg-background px-2 text-sm tabular-nums-clean focus:outline-none focus:ring-2 focus:ring-ring";
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <select aria-label="Hours" className={cn(cls, "w-full")} value={h} onChange={(e) => onChange(`${e.target.value}:${m}`)}>
        {HOURS.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
      <span className="font-semibold">:</span>
      <select aria-label="Minutes" className={cn(cls, "w-full")} value={m} onChange={(e) => onChange(`${h}:${e.target.value}`)}>
        {minutes.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
    </div>
  );
}
