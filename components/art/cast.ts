// Every character and background, by the id used in content/chapters/*.json. Only the story player
// and /dev/art import this. The whole set is one small file that the phone keeps, so a scene can
// always be drawn, even if the internet drops in the middle of a chapter.
import type { ComponentType } from "react";
import { CityStreet } from "./backgrounds/city-street";
import { Incubator } from "./backgrounds/incubator";
import { JayRoom } from "./backgrounds/jay-room";
import { Kitchen } from "./backgrounds/kitchen";
import { Market } from "./backgrounds/market";
import { Mela } from "./backgrounds/mela";
import { MobileShop } from "./backgrounds/mobile-shop";
import { Rooftop } from "./backgrounds/rooftop";
import { Showcase } from "./backgrounds/showcase";
import { DadiHome, VillageHome } from "./backgrounds/village-home";
import { VillageRoad } from "./backgrounds/village-road";
import { Arjun } from "./characters/arjun";
import { Dadi } from "./characters/dadi";
import { Didi } from "./characters/didi";
import { Jay } from "./characters/jay";
import { NehaDi } from "./characters/neha-di";
import { Papa } from "./characters/papa";
import { PhoneMitra } from "./characters/phone-mitra";
import { RameshUncle } from "./characters/ramesh-uncle";
import { SalmaAunty } from "./characters/salma-aunty";
import { VikramBhaiya } from "./characters/vikram-bhaiya";
import { Designer } from "./jobs/designer";
import { Developer } from "./jobs/developer";
import { Finance } from "./jobs/finance";
import { Marketer } from "./jobs/marketer";
import type { ArtProps, CharacterProps } from "./svg";
import type { BackgroundId, CharacterId, JobId } from "@/lib/story/format";

export const CHARACTER_ART: Record<CharacterId, ComponentType<CharacterProps>> = {
  jay: Jay,
  didi: Didi,
  papa: Papa,
  "ramesh-uncle": RameshUncle,
  "salma-aunty": SalmaAunty,
  arjun: Arjun,
  "vikram-bhaiya": VikramBhaiya,
  "neha-di": NehaDi,
  dadi: Dadi,
  "phone-mitra": PhoneMitra,
};

/** People at work, for the job cards. */
export const JOB_ART: Record<JobId, ComponentType<ArtProps>> = { developer: Developer, designer: Designer, marketer: Marketer, finance: Finance };

export const BACKGROUND_ART: Record<BackgroundId, ComponentType<ArtProps>> = {
  "village-home": VillageHome,
  "dadi-home": DadiHome,
  market: Market,
  rooftop: Rooftop,
  mela: Mela,
  "mobile-shop": MobileShop,
  "city-street": CityStreet,
  incubator: Incubator,
  "jay-room": JayRoom,
  kitchen: Kitchen,
  showcase: Showcase,
  "village-road": VillageRoad,
};
