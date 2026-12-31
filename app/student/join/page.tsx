import { GraduationCap, KeyRound, Laptop, UserRound } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AuthCard, PlaceholderNote } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Segmented } from "@/components/ui/navigation";
import { placeholderJoinClass } from "@/lib/placeholder-actions";

export default function StudentJoinPage() {
  const t = useTranslations("join");
  const icon = "size-5";
  return (
    <AuthCard
      title={t("title")}
      subtitle={t("subtitle")}
      footer={
        <Link href="/teacher/login" className="inline-flex min-h-tap items-center text-violet hover:underline">
          {t("teacherHint")}
        </Link>
      }
    >
      <Segmented
        label={t("switchLabel")}
        options={[
          { label: t("studentTab"), href: "/student/join", active: true, icon: <GraduationCap className={icon} aria-hidden="true" /> },
          { label: t("teacherTab"), href: "/teacher/login", icon: <Laptop className={icon} aria-hidden="true" /> },
        ]}
      />
      <form action={placeholderJoinClass} className="flex flex-col gap-5">
        <TextField
          name="roomCode"
          label={t("roomCode")}
          helper={t("roomCodeHelp")}
          placeholder="GSF482"
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={6}
          required
          className="text-lg font-bold tracking-[0.3em] uppercase"
          icon={<KeyRound className={icon} aria-hidden="true" />}
        />
        <TextField
          name="name"
          label={t("name")}
          placeholder={t("namePlaceholder")}
          autoComplete="given-name"
          required
          icon={<UserRound className={icon} aria-hidden="true" />}
        />
        <TextField
          name="pin"
          label={t("pin")}
          helper={t("pinHelp")}
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="off"
          required
          className="tracking-[0.5em]"
        />
        <Button type="submit" variant="primary" size="lg" className="w-full">
          {t("submit")}
        </Button>
      </form>
      <PlaceholderNote />
    </AuthCard>
  );
}
