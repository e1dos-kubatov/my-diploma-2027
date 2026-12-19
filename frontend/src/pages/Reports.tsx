import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loading, PageHeader } from "@/components/common";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { downloadCsv, fmtDate } from "@/lib/format";

interface Summary {
  from: string; to: string; tasksByStatus: Record<string, number>; roomsByStatus: Record<string, number>;
  hoursByEmployee: { employee: string; hours: number }[]; ratingDistribution: Record<string, number>;
  reviewCount: number; averageRating: number;
}

function Chart({ title, data, color }: { title: string; data: { name: string; value: number }[]; color: string }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default function Reports() {
  const { t, tr } = useI18n();
  const { data: s, isLoading } = useApi<Summary>(["reports"], "/reports/summary");
  if (isLoading || !s) return <Loading />;
  const byStatus = (o: Record<string, number>) => Object.entries(o).map(([k, v]) => ({ name: t(`status.${k}`, k), value: v }));

  return (
    <>
      <PageHeader title={t("nav.reports")} description={`${tr("Период", "Period", "Мезгил")}: ${fmtDate(s.from)} – ${fmtDate(s.to)}`}
        actions={<Button variant="outline" onClick={() => downloadCsv("hours.csv", [[tr("Сотрудник", "Employee", "Кызматкер"), tr("Часы", "Hours", "Саат")], ...s.hoursByEmployee.map((h) => [h.employee, h.hours])])}><Download className="mr-1.5 h-4 w-4" />{t("common.exportCsv")}</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title={tr("Отработанные часы", "Hours worked", "Иштелген саат")} color="var(--chart-1)" data={s.hoursByEmployee.map((h) => ({ name: h.employee.split(" ")[0], value: h.hours }))} />
        <Chart title={tr("Задачи по статусам", "Tasks by status", "Абал боюнча тапшырмалар")} color="var(--chart-4)" data={byStatus(s.tasksByStatus)} />
        <Chart title={tr("Номера по статусам", "Rooms by status", "Абал боюнча бөлмөлөр")} color="var(--chart-2)" data={byStatus(s.roomsByStatus)} />
        <Chart title={`${tr("Оценки гостей", "Guest ratings", "Коноктордун баалары")} (${s.averageRating ? s.averageRating.toFixed(1) : "—"})`} color="var(--chart-3)" data={Object.entries(s.ratingDistribution).map(([k, v]) => ({ name: `${k}★`, value: v }))} />
      </div>
    </>
  );
}
