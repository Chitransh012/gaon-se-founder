// The drawings for student avatars and the picture PIN. Lucide line icons, each with its own
// colour AND shape, so they can be told apart without seeing colour.
import {
  Apple, Bike, Bird, BookOpen, Cat, Dog, Fish, Flower2, House, Key, Moon, Rabbit, Squirrel, Star, Sun, TreeDeciduous, Turtle,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/app-header";
import { cn } from "@/lib/cn";
import { isAvatar, type AvatarName, type PinPicture } from "@/lib/students/rules";

export const AVATAR_ART: Record<AvatarName, { Icon: LucideIcon; tone: string }> = {
  bird: { Icon: Bird, tone: "bg-teal/20 text-teal" },
  cat: { Icon: Cat, tone: "bg-amber/20 text-amber" },
  dog: { Icon: Dog, tone: "bg-coral/25 text-coral-soft" },
  rabbit: { Icon: Rabbit, tone: "bg-pink/20 text-pink" },
  fish: { Icon: Fish, tone: "bg-indigo/25 text-indigo" },
  turtle: { Icon: Turtle, tone: "bg-success-tint text-success" },
  squirrel: { Icon: Squirrel, tone: "bg-violet/25 text-violet" },
  flower: { Icon: Flower2, tone: "bg-magenta/25 text-pink" },
};

export const PIN_ART: Record<PinPicture, { Icon: LucideIcon; tone: string }> = {
  sun: { Icon: Sun, tone: "text-amber" },
  moon: { Icon: Moon, tone: "text-indigo" },
  star: { Icon: Star, tone: "text-violet" },
  tree: { Icon: TreeDeciduous, tone: "text-success" },
  apple: { Icon: Apple, tone: "text-danger-solid" },
  bike: { Icon: Bike, tone: "text-teal" },
  house: { Icon: House, tone: "text-coral-soft" },
  book: { Icon: BookOpen, tone: "text-teal-soft" },
  key: { Icon: Key, tone: "text-pink" },
};

/** A student's chosen picture; the first letter of their name if they have none. */
export function StudentAvatar({ avatar, name }: { avatar: string | null; name: string }) {
  if (!isAvatar(avatar)) return <Avatar name={name} />;
  const { Icon, tone } = AVATAR_ART[avatar];
  return (
    <span aria-hidden="true" className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", tone)}>
      <Icon className="size-6" />
    </span>
  );
}
