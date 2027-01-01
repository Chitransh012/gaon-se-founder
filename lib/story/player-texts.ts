// What the story player needs besides the chapter file: its texts, the characters' names, and which voices exist.
import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import voices from "@/content/audio.json";
import { hasStage, textKeys, type Chapter } from "./format";

export async function playerTexts(chapter: Chapter) {
  // The keys come from the chapter file; npm test checks that they all exist in both languages.
  const text = (await getTranslations()) as unknown as (key: string) => string;
  const cast = [...new Set(chapter.scenes.filter(hasStage).flatMap((s) => s.characters.map((c) => c.id)))];
  return {
    texts: Object.fromEntries(textKeys(chapter).map((k) => [k, text(k)])),
    names: Object.fromEntries(cast.map((id) => [id, text(`story.cast.${id}`)])),
    voices: ((voices as Record<string, string[]>)[await getLocale()] ?? []).filter((name) => name.startsWith(`ch${chapter.chapter}-`)),
  };
}
