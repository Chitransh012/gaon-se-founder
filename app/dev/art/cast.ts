// Every character and background, for the /dev/art page only. Story pages import just the ones
// they need, so a phone never downloads the whole set.
import type { ComponentType } from "react";
import { CityStreet } from "@/components/art/backgrounds/city-street";
import { Incubator } from "@/components/art/backgrounds/incubator";
import { Market } from "@/components/art/backgrounds/market";
import { Mela } from "@/components/art/backgrounds/mela";
import { MobileShop } from "@/components/art/backgrounds/mobile-shop";
import { Rooftop } from "@/components/art/backgrounds/rooftop";
import { VillageHome } from "@/components/art/backgrounds/village-home";
import { Arjun } from "@/components/art/characters/arjun";
import { Didi } from "@/components/art/characters/didi";
import { Jay } from "@/components/art/characters/jay";
import { NehaDi } from "@/components/art/characters/neha-di";
import { Papa } from "@/components/art/characters/papa";
import { RameshUncle } from "@/components/art/characters/ramesh-uncle";
import { SalmaAunty } from "@/components/art/characters/salma-aunty";
import { VikramBhaiya } from "@/components/art/characters/vikram-bhaiya";
import type { ArtProps, CharacterProps } from "@/components/art/svg";

export const CHARACTERS: { name: string; hi: string; Art: ComponentType<CharacterProps> }[] = [
  { name: "Jay", hi: "जय", Art: Jay },
  { name: "Didi", hi: "दीदी", Art: Didi },
  { name: "Papa", hi: "पापा", Art: Papa },
  { name: "Ramesh Uncle", hi: "रमेश अंकल", Art: RameshUncle },
  { name: "Salma Aunty", hi: "सलमा आंटी", Art: SalmaAunty },
  { name: "Arjun", hi: "अर्जुन", Art: Arjun },
  { name: "Vikram Bhaiya", hi: "विक्रम भैया", Art: VikramBhaiya },
  { name: "Neha Di", hi: "नेहा दी", Art: NehaDi },
];

export const BACKGROUNDS: { name: string; time: string; Art: ComponentType<ArtProps> }[] = [
  { name: "Village home", time: "dusk", Art: VillageHome },
  { name: "Market with chai stall", time: "morning", Art: Market },
  { name: "Rooftop", time: "sunset", Art: Rooftop },
  { name: "Mela", time: "night", Art: Mela },
  { name: "Big mobile shop", time: "daytime", Art: MobileShop },
  { name: "City street", time: "morning", Art: CityStreet },
  { name: "Incubator office", time: "daytime", Art: Incubator },
];
