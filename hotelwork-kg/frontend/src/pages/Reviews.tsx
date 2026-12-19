import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Empty, Loading, PageHeader, StatCard } from "@/components/common";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDateTime } from "@/lib/format";
import type { Review } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("h-4 w-4", n <= value ? "fill-status-warning text-status-warning" : "text-muted-foreground/30")} />)}
    </span>
  );
}

export default function Reviews() {
  const { t, tr } = useI18n();
  const { data, isLoading } = useApi<Review[]>(["reviews"], "/reviews");
  const list = data ?? [];
  const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  return (
    <>
      <PageHeader title={t("nav.reviews")}
        description={<>{tr("Отзывы приходят по QR-коду или ссылке из ", "Reviews arrive through the QR code or link in ", "Пикирлер QR-код же шилтеме аркылуу келет: ")}<Link className="text-primary hover:underline" to="/settings">{t("nav.settings")}</Link></>} />
      <div className="mb-6 grid max-w-md grid-cols-2 gap-4">
        <StatCard label={tr("Средняя оценка", "Average rating", "Орточо баа")} value={avg ? avg.toFixed(1) : "—"} icon={Star} />
        <StatCard label={tr("Всего отзывов", "Total reviews", "Пикирлердин саны")} value={list.length} icon={Star} />
      </div>
      {isLoading ? <Loading /> : list.length === 0 ? <Empty /> : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="surface-card p-4">
              <div className="flex items-center justify-between"><Stars value={r.rating} /><span className="text-xs text-muted-foreground">{fmtDateTime(r.createdAt)}</span></div>
              <div className="mt-1 text-sm font-medium">{r.guestName ?? tr("Гость", "Guest", "Конок")}{r.roomNumber ? ` · № ${r.roomNumber}` : ""}</div>
              {r.commentText && <p className="mt-1 text-sm text-muted-foreground">{r.commentText}</p>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
