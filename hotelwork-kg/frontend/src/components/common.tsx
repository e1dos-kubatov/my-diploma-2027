import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="page-title">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Loading() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" /> {t("common.loading")}
    </div>
  );
}

export function Empty({ text, className }: { text?: string; className?: string }) {
  const { t } = useI18n();
  return <div className={cn("py-10 text-center text-sm text-muted-foreground", className)}>{text ?? t("common.empty")}</div>;
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function FormDialog({
  open, onOpenChange, title, onSubmit, submitLabel, children, extraActions, hideCancel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onSubmit: () => void | Promise<void>;
  submitLabel?: string;
  children: React.ReactNode;
  extraActions?: React.ReactNode;
  hideCancel?: boolean;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div
          className="space-y-4"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault();
          }}
        >
          {children}
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <div>{extraActions}</div>
          <div className="flex gap-2">
            {!hideCancel && <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>}
            <Button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try { await onSubmit(); } finally { setBusy(false); }
              }}
            >
              {submitLabel ?? t("common.save")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const NONE = "__none__";

export function SimpleSelect({
  value, onChange, options, placeholder, allowEmpty, className,
}: {
  value: string | number | null | undefined;
  onChange: (value: string) => void;
  options: { value: string | number; label: string }[];
  placeholder?: string;
  allowEmpty?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <Select
      value={value === null || value === undefined || value === "" ? (allowEmpty ? NONE : undefined) : String(value)}
      onValueChange={(v) => onChange(v === NONE ? "" : v)}
    >
      <SelectTrigger className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder ?? "—"} />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty && <SelectItem value={NONE}>{placeholder ?? t("common.all")}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function StatCard({ label, value, icon: Icon, hint }: { label: string; value: React.ReactNode; icon: React.ComponentType<{ className?: string }>; hint?: string }) {
  return (
    <div className="surface-card p-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="tabular-nums-clean mt-2 text-3xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
