// Names for the /dev/art page. The drawings themselves are in components/art/cast.ts.
import { BrokenScreen } from "@/components/art/journey/broken-screen";
import { CityFlight } from "@/components/art/journey/city-flight";
import { Finish } from "@/components/art/journey/finish";
import { FirstCustomer } from "@/components/art/journey/first-customer";
import { GoesWrong } from "@/components/art/journey/goes-wrong";
import { MoneyMath } from "@/components/art/journey/money-math";
import { BACKGROUND_ART, CHARACTER_ART, JOB_ART } from "@/components/art/cast";

export const CHARACTERS = [
  { name: "Jay", hi: "जय", Art: CHARACTER_ART.jay },
  { name: "Didi", hi: "दीदी", Art: CHARACTER_ART.didi },
  { name: "Papa", hi: "पापा", Art: CHARACTER_ART.papa },
  { name: "Ramesh Uncle", hi: "रमेश अंकल", Art: CHARACTER_ART["ramesh-uncle"] },
  { name: "Salma Aunty", hi: "सलमा आंटी", Art: CHARACTER_ART["salma-aunty"] },
  { name: "Arjun", hi: "अर्जुन", Art: CHARACTER_ART.arjun },
  { name: "Vikram Bhaiya", hi: "विक्रम भैया", Art: CHARACTER_ART["vikram-bhaiya"] },
  { name: "Neha Di", hi: "नेहा दी", Art: CHARACTER_ART["neha-di"] },
  { name: "Dadi", hi: "दादी", Art: CHARACTER_ART.dadi },
  { name: "Phone Mitra", hi: "फ़ोन मित्र", Art: CHARACTER_ART["phone-mitra"] },
];

export const JOBS = [
  { name: "Software developer", Art: JOB_ART.developer },
  { name: "Designer", Art: JOB_ART.designer },
  { name: "Marketer", Art: JOB_ART.marketer },
  { name: "Finance manager", Art: JOB_ART.finance },
];

export const BACKGROUNDS = [
  { name: "Village home", time: "dusk", Art: BACKGROUND_ART["village-home"] },
  { name: "Market with chai stall", time: "morning", Art: BACKGROUND_ART.market },
  { name: "Rooftop", time: "sunset", Art: BACKGROUND_ART.rooftop },
  { name: "Mela", time: "night", Art: BACKGROUND_ART.mela },
  { name: "Big mobile shop", time: "daytime", Art: BACKGROUND_ART["mobile-shop"] },
  { name: "City street", time: "morning", Art: BACKGROUND_ART["city-street"] },
  { name: "Incubator office", time: "daytime", Art: BACKGROUND_ART.incubator },
  { name: "Jay's room", time: "evening", Art: BACKGROUND_ART["jay-room"] },
  { name: "Kitchen", time: "dinner time", Art: BACKGROUND_ART.kitchen },
  { name: "Dadi's home", time: "dusk", Art: BACKGROUND_ART["dadi-home"] },
  { name: "Showcase stage", time: "event", Art: BACKGROUND_ART.showcase },
  { name: "Village road", time: "morning", Art: BACKGROUND_ART["village-road"] },
];

/** The isometric scenes on the student's map. */
export const JOURNEY = [
  { name: "Chapter 1", Art: BrokenScreen },
  { name: "Chapter 2", Art: FirstCustomer },
  { name: "Chapter 3", Art: MoneyMath },
  { name: "Chapter 4", Art: GoesWrong },
  { name: "Chapter 5", Art: CityFlight },
  { name: "Finish", Art: Finish },
];
