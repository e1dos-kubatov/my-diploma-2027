import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/common";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function PublicReview() {
  const { token } = useParams();
  const { tr } = useI18n();
  const [hotel, setHotel] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    api<{ hotelName: string }>(`/public/review/${token}`).then((r) => setHotel(r.hotelName)).catch(() => setMissing(true));
  }, [token]);

  const submit = async () => {
    if (!rating) return void toast.error(tr("Выберите оценку от 1 до 5", "Select a rating from 1 to 5", "1ден 5ке чейин баа бериңиз"));
    try {
      await api(`/public/review/${token}`, { body: { guestName: name, roomNumber: room, rating, commentText: text } });
      setDone(true);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="surface-card w-full max-w-md space-y-5 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold"><img src="/logo.png" alt="" className="h-8 w-8" />H-Work</div>
          <LanguageSwitcher />
        </div>
        {missing ? (
          <p className="text-muted-foreground">{tr("Ссылка недействительна", "Invalid review link", "Шилтеме жараксыз")}</p>
        ) : done ? (
          <div className="py-6 text-center">
            <div className="text-lg font-semibold">{tr("Спасибо за ваш отзыв!", "Thank you for your review!", "Пикириңиз үчүн чоң рахмат!")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{tr("Ваши впечатления помогают команде отеля становиться лучше каждый день.", "Your feedback helps our team improve every guest stay.", "Сиздин пикириңиз кызмат көрсөтүүнү жакшыртууга жардам берет.")}</p>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-xl font-bold">{hotel ?? "…"}</h1>
              <p className="text-sm text-muted-foreground">{tr("Как прошло ваше проживание?", "How was your stay?", "Жашооңуз кандай өттү?")} {tr("Поделитесь честной оценкой — это займёт меньше минуты.", "Share an honest rating — it takes less than a minute.", "Чыныгы бааңызды калтырыңыз — бир мүнөттөн аз убакыт алат.")}</p>
            </div>
            <div className="flex justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-label={`${n}`} onClick={() => setRating(n)}>
                  <Star className={cn("h-9 w-9 transition-colors", n <= rating ? "fill-status-warning text-status-warning" : "text-muted-foreground/40")} />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Ваше имя (необязательно)", "Your name (optional)", "Атыңыз (милдеттүү эмес)")}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label={tr("Номер (необязательно)", "Room (optional)", "Бөлмө (милдеттүү эмес)")}><Input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="102" /></Field>
            </div>
            <Field label={tr("Комментарий (необязательно)", "Comment (optional)", "Комментарий (милдеттүү эмес)")}>
              <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={tr("Что вам понравилось или что стоит улучшить?", "What did you enjoy or what could we improve?", "Эмнеси жакты же эмнени жакшыртуу керек?")} />
            </Field>
            <Button className="w-full" onClick={submit}>{tr("Отправить отзыв", "Submit review", "Пикирди жөнөтүү")}</Button>
          </>
        )}
      </div>
    </div>
  );
}
