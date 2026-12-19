import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  BarChart3, BedDouble, Bell, BookOpen, CalendarClock, CalendarOff, CheckSquare, ChevronDown, Clock, DoorOpen,
  KeyRound, LayoutDashboard, LogOut, Mail, Menu, Settings, ShieldCheck, Star, Users, Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PasswordDialog } from "@/components/PasswordDialog";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Notice } from "@/lib/types";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <img src="/logo.png" alt="" className="h-9 w-9 object-contain" />
      <span className="text-xl font-bold">H-Work</span>
    </Link>
  );
}

export function AppLayout() {
  const { t, tr } = useI18n();
  const { me, hotel, perms, logout } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [pwd, setPwd] = useState(false);
  const notices = useApi<Notice[]>(["notifications"], "/notifications");
  const unread = (notices.data ?? []).filter((n) => !n.readAt).length;

  const groups = [
    { label: t("nav.workspace"), items: [
      { to: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard, show: true },
      { to: "/access", label: t("nav.access"), icon: ShieldCheck, show: true },
    ] },
    { label: t("nav.workforce"), items: [
      { to: "/schedule", label: t("nav.schedule"), icon: CalendarClock, show: true },
      { to: "/employees", label: t("nav.employees"), icon: Users, show: true },
      { to: "/timeclock", label: t("nav.timeclock"), icon: Clock, show: true },
      { to: "/leave", label: t("nav.leave"), icon: CalendarOff, show: true },
    ] },
    { label: tr("Операции и номера", "Operations & rooms", "Операциялар жана бөлмөлөр"), items: [
      { to: "/rooms", label: tr("Номера и уборка", "Rooms & housekeeping", "Бөлмөлөр жана тазалоо"), icon: DoorOpen, show: true },
      { to: "/tasks", label: t("nav.tasks"), icon: CheckSquare, show: true },
      { to: "/maintenance", label: t("nav.maintenance"), icon: Wrench, show: true },
      { to: "/stays", label: t("nav.stays"), icon: BedDouble, show: perms.manageStays || perms.viewReports },
      { to: "/reviews", label: t("nav.reviews"), icon: Star, show: perms.viewReviews },
    ] },
    { label: tr("Связь и отчёты", "Communication & reports", "Байланыш жана отчёттор"), items: [
      { to: "/messages", label: t("nav.messages"), icon: Mail, show: true },
      { to: "/reports", label: t("nav.reports"), icon: BarChart3, show: perms.viewReports },
      { to: "/settings", label: t("nav.settings"), icon: Settings, show: perms.manageSettings },
      { to: "/guide", label: tr("Справка и примеры", "Help & examples", "Жардам жана мисалдар"), icon: BookOpen, show: true },
    ] },
  ];

  const nav = (
    <nav className="flex flex-col gap-5 p-3">
      {groups.map((g) => (
        <div key={g.label}>
          <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{g.label}</div>
          {g.items.filter((i) => i.show).map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-sidebar-foreground/80 hover:bg-muted")
              }
            >
              <i.icon className="h-[18px] w-[18px]" />
              {i.label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );

  const brand = (
    <div className="px-4 pb-3 pt-4">
      <BrandLogo />
      <div className="mt-3 border-l-2 border-primary/30 pl-3">
        <div className="text-sm font-bold uppercase tracking-wide">{hotel?.name}</div>
        <div className="text-xs text-muted-foreground">{t(`role.${me?.role.toLowerCase()}`)}</div>
      </div>
    </div>
  );

  const signOut = () => { logout(); navigate("/"); };
  const markAll = async () => {
    await api("/notifications/read-all", { method: "POST" });
    await qc.invalidateQueries({ queryKey: ["notifications"] });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
        {brand}
        <div className="flex-1 overflow-y-auto border-t">{nav}</div>
        <button onClick={signOut} className="flex items-center gap-3 border-t px-6 py-4 text-sm text-muted-foreground hover:text-foreground">
          <LogOut className="h-[18px] w-[18px]" />{t("auth.signOut")}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-card/85 px-4 py-2.5 backdrop-blur">
          <div className="flex items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu"><Menu className="h-5 w-5" /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 overflow-y-auto p-0">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                {brand}
                <div className="border-t">{nav}</div>
              </SheetContent>
            </Sheet>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {tr("Рабочее пространство", "Workspace", "Иш мейкиндиги")} · {hotel?.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label={t("common.notifications")}>
                  <Bell className="h-5 w-5" />
                  {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-card" />}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b px-3 py-2">
                  <span className="text-sm font-semibold">{t("common.notifications")}</span>
                  {unread > 0 && <button className="text-xs text-primary hover:underline" onClick={markAll}>{t("common.markAllRead")}</button>}
                </div>
                <div className="max-h-80 divide-y overflow-y-auto">
                  {(notices.data ?? []).length === 0 && <div className="p-4 text-center text-sm text-muted-foreground">{t("common.empty")}</div>}
                  {(notices.data ?? []).map((n) => (
                    <div key={n.id} className={cn("px-3 py-2.5 text-sm", !n.readAt && "bg-secondary/60")}>
                      <div className="font-medium">{n.title}</div>
                      {n.body && <div className="text-muted-foreground">{n.body}</div>}
                      <div className="mt-0.5 text-xs text-muted-foreground">{fmtDateTime(n.createdAt)}</div>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm shadow-sm hover:bg-muted">
                  <span className="font-semibold">{me?.firstName}</span>
                  <span className="hidden text-muted-foreground sm:inline">· {t(`role.${me?.role.toLowerCase()}`)}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-60 p-1.5">
                <div className="px-3 py-2 text-xs text-muted-foreground">{me?.email}</div>
                <button onClick={() => setPwd(true)} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted"><KeyRound className="h-4 w-4" />{tr("Сменить пароль", "Change password", "Сырсөздү өзгөртүү")}</button>
                <button onClick={signOut} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted"><LogOut className="h-4 w-4" />{t("auth.signOut")}</button>
              </PopoverContent>
            </Popover>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <PasswordDialog open={pwd || Boolean(me?.mustChangePassword)} forced={Boolean(me?.mustChangePassword)} onClose={() => setPwd(false)} />
    </div>
  );
}
