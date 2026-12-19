import { useEffect, useRef, useState } from "react";
import { Copy, Download, Mail, MapPin, MessageCircle, RefreshCw, Send } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, PageHeader, SimpleSelect } from "@/components/common";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { gmailLink, mapsLink, telegramLink, whatsappLink } from "@/lib/share";

export default function Settings() {
  const { t, tr } = useI18n();
  const { hotel, reload } = useAuth();
  const config = useApi<{ googleClientId: string; emailEnabled: boolean }>(["auth-config"], "/auth/config");
  const run = useRun();
  const [f, setF] = useState({ name: "", city: "", phone: "", address: "", propertyType: "hotel" });
  const qr = useRef<HTMLDivElement>(null);
  useEffect(() => { if (hotel) setF({ name: hotel.name, city: hotel.city ?? "", phone: hotel.phone ?? "", address: hotel.address ?? "", propertyType: hotel.propertyType ?? "hotel" }); }, [hotel]);
  const link = hotel ? `${window.location.origin}/review/${hotel.reviewToken}` : "";
  const invite = tr(`Поделитесь впечатлениями о проживании в ${hotel?.name}: ${link}`, `Tell us about your stay at ${hotel?.name}: ${link}`, `${hotel?.name} мейманканасындагы жашооңуз тууралуу пикир калтырыңыз: ${link}`);
  const types = [
    { value: "hotel", label: tr("Отель", "Hotel", "Мейманкана") }, { value: "guesthouse", label: tr("Гостевой дом", "Guest house", "Конок үйү") },
    { value: "resort", label: tr("База отдыха / курорт", "Resort / retreat", "Эс алуу базасы / Курорт") }, { value: "hostel", label: tr("Хостел", "Hostel", "Хостел") },
  ];
  const downloadQr = () => {
    const canvas = qr.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "review-qr.png";
    a.click();
  };
  const Status = ({ on, label }: { on: boolean; label: string }) => (
    <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"><span>{label}</span>
      <span className={on ? "font-semibold text-status-success" : "text-muted-foreground"}>{on ? tr("включено", "enabled", "иштетилген") : tr("не настроено", "not configured", "орнотулган эмес")}</span></div>
  );

  return (
    <>
      <PageHeader title={t("nav.settings")} description={tr("Данные отеля, ссылка и QR-код для отзывов, подключённые сервисы.", "Hotel details, the guest review link and QR code, connected services.", "Мейманкана маалыматы, пикир шилтемеси жана QR-коду, туташкан кызматтар.")} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">{tr("Данные отеля", "Hotel details", "Мейманкана маалыматы")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Field label={tr("Название", "Name", "Аталышы")}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Тип объекта", "Property type", "Объекттин түрү")}><SimpleSelect value={f.propertyType} onChange={(v) => setF({ ...f, propertyType: v })} options={types} /></Field>
              <Field label={tr("Город", "City", "Шаар")}><Input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
            </div>
            <Field label={tr("Адрес", "Address", "Дареги")}>
              <div className="flex gap-2">
                <Input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
                {f.address && <Button asChild variant="outline" size="icon" aria-label="Google Maps" title="Google Maps"><a href={mapsLink(`${f.address} ${f.city}`)} target="_blank" rel="noreferrer"><MapPin className="h-4 w-4" /></a></Button>}
              </div>
            </Field>
            <Field label={tr("Телефон / WhatsApp", "Phone / WhatsApp", "Телефон / WhatsApp")}><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
            <Button onClick={async () => { if (await run(() => api("/hotel", { method: "PUT", body: f }), tr("Сохранено", "Saved", "Сакталды"))) await reload(); }}>{t("common.save")}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">{tr("Отзывы гостей: QR и ссылка", "Guest reviews: QR and link", "Коноктордун пикирлери: QR жана шилтеме")}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-5">
              <div ref={qr} className="rounded-xl border bg-white p-3"><QRCodeCanvas value={link || "https://"} size={148} /></div>
              <div className="flex-1 space-y-2 text-sm text-muted-foreground">
                <p>{tr("Распечатайте QR и поставьте на ресепшн или в номерах. Гость отсканирует и оставит отзыв без регистрации.", "Print the QR and put it at the front desk or in rooms. Guests scan it and leave a review without signing up.", "QR-кодду басып чыгарып, ресепшнге же бөлмөлөргө коюңуз. Конок сканерлеп, каттоосуз пикир калтырат.")}</p>
                <Button variant="outline" size="sm" onClick={downloadQr}><Download className="mr-1.5 h-4 w-4" />{tr("Скачать QR (PNG)", "Download QR (PNG)", "QR жүктөө (PNG)")}</Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Input readOnly value={link} />
              <Button variant="outline" size="icon" aria-label="Copy" onClick={() => { void navigator.clipboard.writeText(link); toast.success(tr("Скопировано", "Copied", "Көчүрүлдү")); }}><Copy className="h-4 w-4" /></Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm"><a href={whatsappLink(invite)} target="_blank" rel="noreferrer"><MessageCircle className="mr-1.5 h-4 w-4 text-[#25D366]" />WhatsApp</a></Button>
              <Button asChild variant="outline" size="sm"><a href={gmailLink("", tr("Ваш отзыв о проживании", "Your feedback about your stay", "Жашооңуз тууралуу пикир"), invite)} target="_blank" rel="noreferrer"><Mail className="mr-1.5 h-4 w-4 text-[#EA4335]" />Gmail</a></Button>
              <Button asChild variant="outline" size="sm"><a href={telegramLink(invite, link)} target="_blank" rel="noreferrer"><Send className="mr-1.5 h-4 w-4 text-[#229ED9]" />Telegram</a></Button>
              <Button variant="ghost" size="sm" onClick={async () => { if (await run(() => api("/hotel/review-link/rotate", { method: "POST" }), tr("Ссылка обновлена. Старый QR больше не работает.", "Link replaced. The old QR no longer works.", "Шилтеме жаңыланды. Эски QR иштебейт."))) await reload(); }}>
                <RefreshCw className="mr-1.5 h-4 w-4" />{tr("Создать новую ссылку", "Generate a new link", "Жаңы шилтеме түзүү")}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">{tr("Подключённые сервисы", "Connected services", "Туташкан кызматтар")}</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <Status on={Boolean(config.data?.emailEnabled)} label={tr("Почта (Gmail / SMTP)", "E-mail (Gmail / SMTP)", "Почта (Gmail / SMTP)")} />
            <Status on={Boolean(config.data?.googleClientId)} label={tr("Вход через Google", "Sign in with Google", "Google аркылуу кирүү")} />
            <Status on label="WhatsApp · Google Calendar · Maps" />
            <p className="text-xs text-muted-foreground sm:col-span-3">{tr("Настраиваются переменными MAIL_* и GOOGLE_CLIENT_ID в файле .env на сервере (см. README).", "Configured with MAIL_* and GOOGLE_CLIENT_ID in the server's .env file (see README).", "Серверде .env файлындагы MAIL_* жана GOOGLE_CLIENT_ID өзгөрмөлөрү менен жөндөлөт (README караңыз).")}</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
