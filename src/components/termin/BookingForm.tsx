"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import k from "@/app/(de)/kontakt/_components/Kontakt.module.css";
import { trackEvent } from "@/components/consent/track";
import CallText from "@/components/kontakt-i18n/CallText";
import Icon from "@/components/ui/Icon/Icon";
import type { TerminContent } from "@/i18n/content/termin.types";
import { addMonth, monthCells, monthOf } from "@/lib/termin/calendar";
import { holdLabel } from "@/lib/termin/hold";
import { LIMITS, MEETING_TYPE_KEYS, HOLD_MINUTES, MEETING_TYPES } from "@/lib/termin/config";
import { typeLabels, type L } from "@/lib/termin/labels";
import { validateBooking, type BookingErrors } from "@/lib/termin/validate";
import BookingDone from "./BookingDone";
import styles from "./Termin.module.css";

type Props = { locale: L; t: TerminContent["form"]; /** Begrüßung über den Karten anzeigen (im Fenster ja, auf der Seite steht sie links) */ welcome?: boolean; /** Schließt das Fenster (nur im Fenster): Schaltfläche im Hinweis nach dem Absenden */ onClose?: () => void };
type SlotsResponse = { ok: boolean; holdMinutes?: number; days?: Record<string, string[]>; grid?: Record<string, string[]>; from?: string; to?: string };

const INTL: Record<L, string> = { de: "de-DE", en: "en-GB", ru: "ru-RU" };
const asDate = (d: string) => new Date(`${d}T00:00:00Z`);
export default function BookingForm({ locale, t, onClose, welcome = true }: Props) {
  const uid = useId();
  const id = (x: string) => `${uid}-${x}`;

  const [type, setType] = useState<string>("kurz");
  const [more, setMore] = useState(false); // Begrüßung: zweiter Absatz mobil eingeklappt
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [website, setWebsite] = useState(""); // Honeypot
  const [errors, setErrors] = useState<BookingErrors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false); // abgesendet: Hinweis „Bitte in der E-Mail bestätigen“ statt Formular
  const lock = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const [days, setDays] = useState<Record<string, string[]> | null>(null);
  const [grid, setGrid] = useState<Record<string, string[]>>({}); // alle Zeiten eines Tages (belegte erscheinen ausgegraut)
  const [holdMinutes, setHoldMinutes] = useState(HOLD_MINUTES);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [slotError, setSlotError] = useState(false);
  const [month, setMonth] = useState(""); // angezeigter Monat "JJJJ-MM"
  const [reload, setReload] = useState(0);
  const dateRef = useRef("");
  const timeRef = useRef("");
  useEffect(() => {
    dateRef.current = date;
    timeRef.current = time;
  });

  // Verfügbare Zeiten je Terminart laden (keine Personendaten in der Anfrage)
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/termin/slots?type=${type}`, { signal: ctrl.signal })
      .then((r) => r.json() as Promise<SlotsResponse>)
      .then((d) => {
        if (!d.ok || !d.days || !d.from || !d.to) throw new Error("slots");
        setDays(d.days);
        setGrid(d.grid ?? d.days);
        if (d.holdMinutes) setHoldMinutes(d.holdMinutes);
        setRange({ from: d.from, to: d.to });
        setSlotError(false);
        // Gewählten Tag und gewählte Zeit nur behalten, wenn sie weiterhin buchbar sind
        const stillThere = !!dateRef.current && !!timeRef.current && !!d.days[dateRef.current]?.includes(timeRef.current);
        if (!stillThere) setTime("");
        if (!dateRef.current || !d.days[dateRef.current]) setDate("");
        // Beim ersten Laden den Monat des ersten verfügbaren Tages zeigen
        setMonth((m) => m || monthOf(Object.keys(d.days!).sort()[0] ?? d.from!));
      })
      .catch((e) => {
        if (e?.name !== "AbortError") {
          setDays({});
          setSlotError(true);
        }
      });
    return () => ctrl.abort();
  }, [type, reload]);

  const dayFmt = useMemo(() => new Intl.DateTimeFormat(INTL[locale], { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }), [locale]);
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(INTL[locale], { timeZone: "UTC", month: "long", year: "numeric" }), [locale]);
  const weekdayFmt = useMemo(() => new Intl.DateTimeFormat(INTL[locale], { timeZone: "UTC", weekday: "short" }), [locale]);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => weekdayFmt.format(new Date(Date.UTC(2024, 0, 1 + i)))), [weekdayFmt]); // 1.1.2024 = Montag
  const minutes = (key: string) => MEETING_TYPES[key as keyof typeof MEETING_TYPES].minutes;
  const minutesText = (key: string) => t.minutes.replace("{n}", String(minutes(key)));

  const cells = useMemo(() => (month ? monthCells(month) : []), [month]);
  const canPrev = !!range && !!month && month > monthOf(range.from);
  const canNext = !!range && !!month && month < monthOf(range.to);
  const noDays = days !== null && !slotError && Object.keys(days).length === 0;

  const err = (key: keyof BookingErrors) => (errors[key] ? `${id(key)}-err` : undefined);
  const msg = (key: keyof BookingErrors) => {
    if (key === "email") return t.errors.email;
    if (key === "phone") return t.errors.phone;
    if (key === "privacy") return t.errors.privacy;
    if (key === "date" || key === "time") return t.errors.slot;
    return t.errors.required;
  };

  function focusFirst(e: BookingErrors) {
    const order: (keyof BookingErrors)[] = ["date", "time", "name", "email", "phone", "comment", "privacy"];
    const first = order.find((x) => e[x]);
    if (!first) return;
    const form = formRef.current;
    const el = first === "date" || first === "time" ? form?.querySelector<HTMLElement>('[data-step="date"]') : form?.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.focus();
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (lock.current) return;
    setFormError("");
    const input = { type, date, time, name, phone, email, comment, privacy };
    const found = validateBooking(input);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirst(found);
      return;
    }
    lock.current = true;
    setSending(true);
    try {
      const res = await fetch("/api/termin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, website, locale }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; fields?: BookingErrors } | null;
      if (res.ok && data?.ok) {
        if (website.trim() === "") trackEvent("termin_angefragt"); // nur mit Einwilligung, ohne Personendaten
        setDone(true);
        return;
      }
      if (data?.fields) {
        setErrors(data.fields);
        focusFirst(data.fields);
      } else if (data?.error === "taken") {
        setFormError(t.errors.taken);
        setTime("");
        setReload((n) => n + 1);
      } else if (data?.error === "too_soon") {
        setFormError(t.errors.tooSoon);
        setTime("");
        setReload((n) => n + 1);
      } else if (data?.error === "too_many") setFormError(t.errors.tooMany);
      else if (data?.error === "rate") setFormError(t.errors.rate);
      else setFormError(t.errors.generic);
    } catch {
      setFormError(t.errors.generic);
    }
    lock.current = false;
    setSending(false);
  }

  const selectedDay = date ? dayFmt.format(asDate(date)) : "";
  const whenValue = date && time ? `${selectedDay}, ${time}` : t.summary.empty;

  if (done) return <BookingDone locale={locale} email={email.trim()} holdMinutes={holdMinutes} onClose={onClose} />;

  return (
    <form ref={formRef} className={k.form} onSubmit={onSubmit} noValidate>
      {welcome && (
        <section className={styles.welcome} aria-labelledby={id("welcome")}>
          <h3 id={id("welcome")} className={styles.welcomeTitle}>
            {t.welcome.title}
          </h3>
          <p className={`${styles.welcomeLead} ${more ? styles.welcomeLeadOpen : ""}`}>{t.welcome.p1}</p>
          <button type="button" className={styles.welcomeToggle} onClick={() => setMore((v) => !v)} aria-expanded={more} aria-controls={id("welcome-more")}>
            {more ? t.welcome.less : t.welcome.more}
          </button>
          <div id={id("welcome-more")} className={`${styles.welcomeMore} ${more ? styles.welcomeMoreOpen : ""}`}>
            <p>{t.welcome.p2}</p>
            <p className={styles.welcomeSign}>
              {t.welcome.sign}
              <span>{t.welcome.who}</span>
            </p>
          </div>
        </section>
      )}

      <fieldset className={k.topics}>
        <legend className={k.legend}>1. {t.steps.type}</legend>
        <div className={styles.typeGrid}>
          {MEETING_TYPE_KEYS.map((key) => (
            <label key={key} className={`${styles.typeCard} ${type === key ? styles.typeCardOn : ""}`}>
              <input type="radio" name="type" value={key} checked={type === key} onChange={() => setType(key)} />
              <span className={styles.typeTitle}>
                {typeLabels[locale][key]} · {minutesText(key)}
              </span>
              <span className={styles.typeText}>{t.typeText[key]}</span>
              <i className={k.radio} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={k.topics} aria-describedby={err("date") ?? err("time")} data-step="date" tabIndex={-1}>
        <legend className={k.legend}>2. {t.steps.date}</legend>
        <p className={k.hint}>{t.tz}</p>
        {days === null && <p className={k.hint} role="status">{t.loading}</p>}
        {slotError && <p className={k.err} role="alert">{t.loadError}</p>}
        {noDays && <p className={k.hint}>{t.noSlots}</p>}
        {days !== null && !slotError && !noDays && (
          <div className={styles.calendar}>
            <div className={styles.calMain}>
              <div className={styles.calHead}>
                <button type="button" className={styles.pagerBtn} onClick={() => setMonth((m) => addMonth(m, -1))} disabled={!canPrev} aria-label={t.prevMonth}>
                  <Icon name="arrow" size={16} strokeWidth={1.6} className={styles.flip} />
                </button>
                <p className={styles.calTitle} aria-live="polite">
                  {month ? monthFmt.format(asDate(`${month}-01`)) : ""}
                </p>
                <button type="button" className={styles.pagerBtn} onClick={() => setMonth((m) => addMonth(m, 1))} disabled={!canNext} aria-label={t.nextMonth}>
                  <Icon name="arrow" size={16} strokeWidth={1.6} />
                </button>
              </div>
              <div className={styles.calGrid} role="group" aria-label={t.pickDay}>
                {weekdays.map((w) => (
                  <span key={w} className={styles.calWeekday} aria-hidden="true">
                    {w}
                  </span>
                ))}
                {cells.map((d, i) =>
                  d === null ? (
                    <span key={`e${i}`} />
                  ) : (
                    <button
                      key={d}
                      type="button"
                      className={`${styles.calDay} ${days[d] ? styles.calDayOn : ""} ${date === d ? styles.calDaySel : ""}`}
                      disabled={!days[d]}
                      aria-pressed={date === d}
                      aria-label={dayFmt.format(asDate(d))}
                      onClick={() => {
                        setDate(d);
                        setTime("");
                      }}
                    >
                      {Number(d.slice(8))}
                    </button>
                  ),
                )}
              </div>
              <p className={styles.calLegend}>
                <i aria-hidden="true" /> {t.legend}
              </p>
            </div>
            <div className={styles.calTimes}>
              {date && days[date] ? (
                <>
                  <p className={styles.timesTitle}>{t.timesFor.replace("{day}", selectedDay)}</p>
                  <div className={styles.times} role="radiogroup" aria-label={t.time}>
                    {(grid[date] ?? days[date]).map((x) => {
                      const free = days[date].includes(x);
                      return (
                        <label key={x} className={`${styles.chip} ${free ? styles.chipFree : styles.chipOff} ${time === x ? styles.chipOn : ""}`}>
                          <input type="radio" name="time" value={x} checked={time === x} disabled={!free} onChange={() => setTime(x)} />
                          <span>{x}</span>
                        </label>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className={k.hint}>{t.pickDayFirst}</p>
              )}
            </div>
          </div>
        )}
        {(errors.date || errors.time) && (
          <p id={err("date") ?? err("time")} className={k.err} role="alert">
            {t.errors.slot}
          </p>
        )}
      </fieldset>

      <div className={styles.summary} aria-live="polite">
        <p className={styles.summaryTitle}>{t.summary.title}</p>
        <dl>
          <div>
            <dt>{t.summary.type}</dt>
            <dd>{typeLabels[locale][type as keyof typeof typeLabels.de]}</dd>
          </div>
          <div>
            <dt>{t.summary.when}</dt>
            <dd>{whenValue}</dd>
          </div>
          <div>
            <dt>{t.summary.duration}</dt>
            <dd>{minutesText(type)}</dd>
          </div>
        </dl>
      </div>

      <fieldset className={k.topics}>
        <legend className={k.legend}>3. {t.steps.contact}</legend>
        <div className={k.form}>
          <div className={k.row}>
            <div className={k.field}>
              <label htmlFor={id("name")}>{t.name}</label>
              <input id={id("name")} name="name" type="text" autoComplete="name" maxLength={LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={err("name")} />
              {errors.name && <p id={err("name")} className={k.err}>{msg("name")}</p>}
            </div>
            <div className={k.field}>
              <label htmlFor={id("email")}>{t.email}</label>
              <input id={id("email")} name="email" type="email" autoComplete="email" maxLength={LIMITS.email} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={err("email")} />
              {errors.email && <p id={err("email")} className={k.err}>{msg("email")}</p>}
            </div>
          </div>
          <div className={k.field}>
            <label htmlFor={id("phone")}>{t.phone}</label>
            <input id={id("phone")} name="phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={errors.phone ? true : undefined} aria-describedby={err("phone")} />
            {errors.phone && <p id={err("phone")} className={k.err}>{msg("phone")}</p>}
          </div>
          <div className={k.field}>
            <label htmlFor={id("comment")}>{t.comment}</label>
            <textarea id={id("comment")} name="comment" rows={3} maxLength={LIMITS.comment} placeholder={t.commentPlaceholder} value={comment} onChange={(e) => setComment(e.target.value)} aria-describedby={`${id("comment")}-hint`} />
            <p id={`${id("comment")}-hint`} className={k.hint}>
              {t.commentHint}
            </p>
          </div>
        </div>
      </fieldset>

      {/* Honeypot: für Menschen unsichtbar und nicht erreichbar */}
      <div className={k.trap} aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div className={k.foot}>
        {formError && (
          <p className={k.formErr} role="alert">
            <CallText text={formError} linkClassName={k.callLink} />
          </p>
        )}
        <div className={k.privacy}>
          <label className={k.privacyLabel}>
            <input type="checkbox" name="privacy" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} required aria-invalid={errors.privacy ? true : undefined} aria-describedby={err("privacy")} />
            <span>
              {t.privacyBefore}
              <Link href="/datenschutz" target="_blank" rel="noopener noreferrer">
                {t.privacyLink}
              </Link>
              {t.privacyAfter}
            </span>
          </label>
          {errors.privacy && <p id={err("privacy")} className={k.err}>{msg("privacy")}</p>}
        </div>
        <div className={k.submitRow}>
          <button type="submit" className={k.submit} disabled={sending} aria-disabled={sending}>
            {sending ? t.sending : t.submit}
            {!sending && <Icon name="arrow" size={18} strokeWidth={1.6} />}
          </button>
          <p className={k.req}>{t.required}</p>
        </div>
        <p className={k.hint}>{t.note.replace("{n}", holdLabel(holdMinutes, locale))}</p>
      </div>
    </form>
  );
}
