import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  Wrench,
  XCircle,
  CircleDot,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Tone = "success" | "info" | "warning" | "danger" | "neutral";

const STATUS_TONE: Record<string, Tone> = {
  ACTIVE: "success",
  PUBLISHED: "success",
  APPROVED: "success",
  INSPECTED: "success",
  VERIFIED: "success",
  RESOLVED: "success",
  CLOSED: "neutral",
  CLEAN: "info",
  IN_PROGRESS: "info",
  SUBMITTED: "info",
  ASSIGNED: "info",
  VACANT: "success",
  OCCUPIED: "info",
  DRAFT: "warning",
  PENDING: "warning",
  PENDING_PEER: "warning",
  PENDING_MANAGER: "warning",
  REQUESTED: "warning",
  DIRTY: "warning",
  ON_LEAVE: "warning",
  OPEN: "info",
  NEW: "info",
  DONE: "success",
  LOCKED: "neutral",
  INACTIVE: "neutral",
  OUT_OF_ORDER: "danger",
  REJECTED: "danger",
  CANCELLED: "neutral",
  LOW: "neutral",
  NORMAL: "info",
  HIGH: "warning",
  URGENT: "danger",
};

const TONE_CLASS: Record<Tone, string> = {
  success: "bg-status-success-bg text-status-success",
  info: "bg-status-info-bg text-status-info",
  warning: "bg-status-warning-bg text-status-warning",
  danger: "bg-status-danger-bg text-status-danger",
  neutral: "bg-muted text-muted-foreground",
};

function StatusIcon({ status }: { status: string }) {
  const cls = "h-3.5 w-3.5 shrink-0";
  if (status === "INSPECTED" || status === "VERIFIED") return <ShieldCheck className={cls} />;
  if (status === "CLEAN") return <Sparkles className={cls} />;
  if (status === "OUT_OF_ORDER") return <Wrench className={cls} />;
  if (status === "REJECTED" || status === "CANCELLED") return <XCircle className={cls} />;
  if (status === "URGENT" || status === "HIGH" || status === "DIRTY") return <AlertCircle className={cls} />;
  if (status === "APPROVED" || status === "PUBLISHED" || status === "DONE" || status === "ACTIVE" || status === "RESOLVED") {
    return <CheckCircle2 className={cls} />;
  }
  if (status === "PENDING" || status === "PENDING_PEER" || status === "PENDING_MANAGER" || status === "DRAFT" || status === "IN_PROGRESS") {
    return <Clock className={cls} />;
  }
  return <CircleDot className={cls} />;
}

export function StatusBadge({
  status,
  kind = "status",
  className,
}: {
  status: string;
  kind?: "status" | "priority";
  className?: string;
}) {
  const { t } = useI18n();
  const tone = STATUS_TONE[status] ?? "neutral";
  const label = t(`${kind}.${status}`, status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASS[tone],
        className,
      )}
    >
      <StatusIcon status={status} />
      <span>{label}</span>
    </span>
  );
}