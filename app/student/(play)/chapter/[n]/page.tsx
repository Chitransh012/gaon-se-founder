import { ArrowLeft, PenLine } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PlaceholderNote } from "@/components/auth-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireOpenRoom } from "@/lib/backend/student";
import { chapterKeyFromParam } from "@/lib/chapters";

export default async function ChapterPage({ params }: PageProps<"/student/chapter/[n]">) {
  await requireOpenRoom();
  const { n } = await params;
  const key = chapterKeyFromParam(n); // only 1..5 exist
  if (!key) notFound();

  const t = await getTranslations("chapter");
  const tc = await getTranslations("chapters");
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-teal">{t("title", { n: Number(n) })}</p>
        <h1 className="text-3xl font-bold">{tc(key)}</h1>
      </div>
      <EmptyState
        icon={<PenLine className="size-7" aria-hidden="true" />}
        title={t("storyTitle")}
        description={t("storyText")}
        action={
          <ButtonLink href="/student/map" icon={<ArrowLeft className="size-5" aria-hidden="true" />}>
            {t("backToMap")}
          </ButtonLink>
        }
      />
      <PlaceholderNote />
    </>
  );
}
