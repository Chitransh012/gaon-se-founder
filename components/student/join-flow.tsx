"use client";

import { ArrowLeft, ArrowRight, BookOpen, KeyRound, Pause, Play, UserRound } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { FormAlert } from "@/components/teacher-auth/form-alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { checkRoomAction, joinRoomAction, signInStudentAction } from "@/lib/student-actions";
import { AVATARS, cleanNickname, cleanRoomCode, NICKNAME_MAX, PIN_LENGTH, type AvatarName } from "@/lib/students/rules";
import { useHydrated } from "@/lib/use-hydrated";
import { AVATAR_ART } from "./pictures";
import { PinPad } from "./pin-pad";

// code -> choose -> (new) you -> newPin   or   (returning) signIn
type Step = "code" | "choose" | "you" | "newPin" | "signIn";

/** The student join form, one small screen at a time. `intro` and `outro` show on the first only. */
export function JoinFlow({ intro, outro }: { intro: ReactNode; outro: ReactNode }) {
  const t = useTranslations("join");
  const te = useTranslations("authErrors");
  const tc = useTranslations("common");
  const hydrated = useHydrated();
  const [pending, startTransition] = useTransition();

  const [step, setStep] = useState<Step>("code");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<{ name: string; open: boolean } | null>(null);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState<AvatarName | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [taken, setTaken] = useState<{ idea: string | null } | null>(null);

  // On each new screen, move focus to its heading so screen readers announce it.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step !== "code") heading.current?.focus();
  }, [step]);

  function clearErrors() {
    setError(null);
    setNameError(null);
    setTaken(null);
  }
  function go(next: Step) {
    clearErrors();
    setPin("");
    setStep(next);
  }
  /** Runs a server call; a lost connection or a server problem becomes a friendly message. */
  function run(call: () => Promise<void>) {
    clearErrors();
    startTransition(async () => {
      try {
        await call();
      } catch (e) {
        unstable_rethrow(e); // a redirect to the map: let Next.js do it
        setError(te(e instanceof TypeError || !navigator.onLine ? "offline" : "generic"));
      }
    });
  }

  function submitCode(event: FormEvent) {
    event.preventDefault();
    if (!cleanRoomCode(code)) return setError(t("wrongCode"));
    run(async () => {
      const found = await checkRoomAction(code);
      if (!found) return setError(t("wrongCode"));
      setRoom(found);
      setStep("choose");
    });
  }

  function submitYou(event: FormEvent) {
    event.preventDefault();
    clearErrors();
    const badName = !cleanNickname(nickname);
    if (badName) setNameError(t("badNickname"));
    if (!avatar) setError(t("avatarMissing"));
    if (!badName && avatar) go("newPin");
  }

  function submitJoin(event: FormEvent) {
    event.preventDefault();
    if (!avatar) return setStep("you");
    run(async () => {
      const result = await joinRoomAction({ code, nickname, avatar, pin });
      if (result.reason === "taken") {
        go("you");
        setNameError(t("taken", { name: nickname.trim() }));
        setTaken({ idea: result.idea });
      } else if (result.reason === "badNickname") {
        go("you");
        setNameError(t("badNickname"));
      } else if (result.reason === "busy") {
        // Already added to the class: only signing in is left. Otherwise just press Join again.
        if (result.joined) go("signIn");
        setError(t(result.joined ? "busyJoined" : "busy"));
      } else if (result.reason === "paused") {
        setRoom((r) => r && { ...r, open: false });
        go("choose");
      } else {
        go("code");
        setError(result.reason === "wrongCode" ? t("wrongCode") : te("generic"));
      }
    });
  }

  function submitSignIn(event: FormEvent) {
    event.preventDefault();
    run(async () => {
      const result = await signInStudentAction({ code, nickname, pin });
      setPin("");
      if (result.reason !== "locked") return setError(t(result.reason));
      const minutes = Math.ceil(result.waitSeconds / 60);
      setError(minutes < 60 ? t("lockedMinutes", { n: minutes }) : t("lockedHours", { n: Math.ceil(minutes / 60) }));
    });
  }

  const back = (to: Step) => (
    <Button variant="ghost" className="self-start" disabled={pending} onClick={() => go(to)} icon={<ArrowLeft className="size-5" aria-hidden="true" />}>
      {tc("back")}
    </Button>
  );
  const title = (text: string, eyebrow?: string) => (
    <div className="flex flex-col gap-1">
      {eyebrow && <p className="text-sm font-semibold text-teal">{eyebrow}</p>}
      <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold focus:outline-none">{text}</h2>
    </div>
  );
  const nicknameField = (
    <TextField
      name="nickname"
      label={t("nickname")}
      helper={step === "you" ? t("nicknameHelp") : undefined}
      error={nameError}
      placeholder={t("nicknamePlaceholder")}
      value={nickname}
      onChange={(e) => setNickname(e.target.value)}
      maxLength={NICKNAME_MAX}
      autoComplete="off"
      required
      icon={<UserRound className="size-5" aria-hidden="true" />}
    />
  );

  if (step === "code" || !room) {
    return (
      <>
        {intro}
        <form method="post" onSubmit={submitCode} className="flex flex-col gap-5">
          <TextField
            name="roomCode"
            label={t("roomCode")}
            helper={t("roomCodeHelp")}
            error={error}
            placeholder="GSF482"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={7}
            required
            className="text-lg font-bold tracking-[0.3em] uppercase"
            icon={<KeyRound className="size-5" aria-hidden="true" />}
          />
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={!hydrated} loading={pending} loadingLabel={t("checking")}>
            {t("next")}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        </form>
        {outro}
      </>
    );
  }

  if (step === "choose") {
    return (
      <div className="flex flex-col gap-4">
        {back("code")}
        {room.open ? (
          <>
            {title(t("joining", { room: room.name }))}
            <Button variant="primary" size="lg" className="w-full" onClick={() => go("you")}>{t("newHere")}</Button>
            <Button size="lg" className="w-full" onClick={() => go("signIn")}>{t("playedBefore")}</Button>
          </>
        ) : (
          <>
            {title(room.name)}
            <p className="flex items-start gap-2 rounded-control border border-warning/30 bg-warning-tint px-3 py-3 text-warning">
              <Pause className="mt-1 size-4 shrink-0" aria-hidden="true" />
              <span>{t("paused")}</span>
            </p>
            <Button variant="primary" size="lg" className="w-full" onClick={() => go("signIn")} icon={<BookOpen className="size-5" aria-hidden="true" />}>
              {t("openNotebook")}
            </Button>
          </>
        )}
      </div>
    );
  }

  if (step === "you") {
    return (
      <form method="post" onSubmit={submitYou} noValidate className="flex flex-col gap-5">
        {back("choose")}
        {title(t("aboutYou"), `${t("joining", { room: room.name })} · ${t("step", { n: 2, total: 3 })}`)}
        {nicknameField}
        {taken && (
          <div className="flex flex-wrap gap-2">
            {taken.idea && (
              <Button variant="teal" onClick={() => { setNickname(taken.idea ?? ""); clearErrors(); }}>{t("useIdea", { name: taken.idea })}</Button>
            )}
            <Button onClick={() => go("signIn")}>{t("isThatYou")}</Button>
          </div>
        )}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t("avatar")}</legend>
          <div className="grid grid-cols-4 gap-2">
            {AVATARS.map((name) => {
              const { Icon, tone } = AVATAR_ART[name];
              return (
                <label
                  key={name}
                  className={
                    "flex cursor-pointer flex-col items-center gap-1 rounded-control border border-border-strong bg-surface-2 px-1 py-2 text-center text-xs font-semibold " +
                    "has-checked:border-teal has-checked:bg-info-tint has-checked:text-info has-checked:shadow-glow-teal has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
                  }
                >
                  <input type="radio" name="avatar" value={name} checked={avatar === name} onChange={() => { setAvatar(name); setError(null); }} className="sr-only" />
                  <span aria-hidden="true" className={cn("flex size-12 items-center justify-center rounded-full", tone)}>
                    <Icon className="size-7" />
                  </span>
                  {t(`avatars.${name}`)}
                </label>
              );
            })}
          </div>
        </fieldset>
        {error && <FormAlert>{error}</FormAlert>}
        <Button type="submit" variant="primary" size="lg" className="w-full">
          {t("next")}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Button>
      </form>
    );
  }

  const making = step === "newPin";
  return (
    <form method="post" onSubmit={making ? submitJoin : submitSignIn} className="flex flex-col gap-5">
      {back(making ? "you" : "choose")}
      {making
        ? title(t("newPinTitle"), `${t("joining", { room: room.name })} · ${t("step", { n: 3, total: 3 })}`)
        : title(t("signInTitle"), t("returning", { room: room.name }))}
      {making ? <p className="text-text-muted">{t("newPinHelp")}</p> : nicknameField}
      <PinPad value={pin} onChange={setPin} reveal={making} disabled={pending} />
      {error && <FormAlert>{error}</FormAlert>}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={pin.length !== PIN_LENGTH || !nickname.trim()}
        loading={pending}
        loadingLabel={making ? t("joiningNow") : t("signingIn")}
        icon={<Play className="size-5" aria-hidden="true" />}
      >
        {making ? t("submit") : t("signIn")}
      </Button>
    </form>
  );
}
