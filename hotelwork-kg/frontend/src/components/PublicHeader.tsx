import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/Layout";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export function PublicHeader() {
  const { tr, t } = useI18n();
  const { me } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <Link to="/guide" className="hidden px-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline">{tr("Как это работает", "How it works", "Бул кантип иштейт")}</Link>
          <LanguageSwitcher />
          {me ? (
            <Button asChild size="sm"><Link to="/dashboard">{tr("В кабинет", "Open app", "Кабинетке кирүү")}</Link></Button>
          ) : (
            <>
              <Button asChild size="sm" variant="outline"><Link to="/auth">{t("auth.signIn")}</Link></Button>
              <Button asChild size="sm" className="hidden sm:inline-flex"><Link to="/register">{tr("Зарегистрировать отель", "Register your hotel", "Мейманкананы каттоо")}</Link></Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
