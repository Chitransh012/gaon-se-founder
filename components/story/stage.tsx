import { Actor } from "@/components/art/actor";
import { BACKGROUND_ART, CHARACTER_ART } from "@/components/art/cast";
import type { MoveName } from "@/components/art/moves";
import { cn } from "@/lib/cn";
import type { CharacterId, Option, StageScene } from "@/lib/story/format";
import { NotebookPage } from "./notebook-page";

/** These are too wide to lie between two people. */
const hasBoard = (notebook: StageScene["notebook"]) => notebook?.type === "money" || notebook?.type === "shop";

/** Where each character stands: the middle of their feet, in % of the stage's width. */
export function placeOf({ characters, notebook }: StageScene, i: number): number {
  if (hasBoard(notebook)) return [12, 31][i]; // the board needs the right half
  if (characters.length === 1) return characters[0].enter === "right" ? 68 : 32;
  return (characters.length === 2 ? [24, 76] : [17, 50, 83])[i];
}

/**
 * On phones its height follows the screen, so the Next button fits below it without scrolling.
 * Choice scenes get a smaller picture: all the options should be visible at once.
 * The picture above the speech bubble. Only one or two characters move at a time, and only with
 * transforms, which cheap phones draw smoothly. Hidden from screen readers: the bubbles tell the story.
 */
export function Stage({ scene, bubble, texts, picked, celebrate = false }: {
  scene: StageScene;
  bubble: number;
  texts: Record<string, string>;
  /** The option whose outcome is being shown. */
  picked?: Option;
  celebrate?: boolean;
}) {
  const Background = BACKGROUND_ART[scene.background];
  const small = scene.type === "choice";
  return (
    <div aria-hidden="true" className={cn("relative overflow-hidden rounded-card border border-border sm:aspect-video sm:h-auto", small ? "h-[max(9.5rem,22dvh)]" : "h-[max(12rem,min(75vw,31dvh))]")}>
      <Background className="absolute inset-0 size-full" />
      {scene.characters.map((c, i) => {
        const at = placeOf(scene, i);
        // The last bubble so far that this character said.
        const spoke = lastSpoke(scene, c.id, bubble);
        const entering = c.enter && spoke < 1;
        const move: MoveName = celebrate ? "happy" : entering ? (c.id === "phone-mitra" ? "rideIn" : c.enter === "left" ? "walkIn" : "walkInRight") : spoke >= 0 ? "bounce" : "still";
        return (
          <Actor
            // A new key plays the next movement; the same key leaves the character in peace.
            key={`${scene.id} ${c.id} ${celebrate ? "yay" : entering ? "enter" : spoke}`}
            character={CHARACTER_ART[c.id]}
            move={move}
            pose={celebrate ? "happy" : ((spoke === bubble ? scene.bubbles[bubble].pose : undefined) ?? c.pose)}
            at={at}
            flip={at > 50}
            // A cycle needs more room, at the same scale.
            className={cn("bottom-[4%]", c.id === "phone-mitra" ? "sm:w-[25.7%]" : "sm:w-[19%]", c.id === "phone-mitra" ? "w-[36.5%]" : small ? "w-[20%]" : hasBoard(scene.notebook) ? "w-[23%]" : "w-[27%]")}
          />
        );
      })}
      {scene.notebook && bubble >= (scene.notebook.from ?? 0) && (
        <NotebookPage key={scene.id} notebook={scene.notebook} texts={texts} bubble={bubble} middle={scene.characters.length > 1} solved={celebrate} picked={picked} />
      )}
    </div>
  );
}

function lastSpoke(scene: StageScene, id: CharacterId, bubble: number) {
  for (let i = bubble; i >= 0; i--) if (scene.bubbles[i].speaker === id) return i;
  return -1;
}
