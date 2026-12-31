import { Actor } from "@/components/art/actor";
import { BACKGROUND_ART, CHARACTER_ART } from "@/components/art/cast";
import type { MoveName } from "@/components/art/moves";
import type { CharacterId, Scene, SceneCharacter } from "@/lib/story/format";

/** Where each character stands: the middle of their feet, in % of the stage's width. */
export function placeOf(characters: SceneCharacter[], i: number): number {
  if (characters.length === 1) return characters[0].enter === "right" ? 68 : 32;
  return (characters.length === 2 ? [24, 76] : [17, 50, 83])[i];
}

/**
 * On phones its height follows the screen, so the Next button fits below it without scrolling.
 * The picture above the speech bubble. Only one or two characters move at a time, and only with
 * transforms, which cheap phones draw smoothly. Hidden from screen readers: the bubbles tell the story.
 */
export function Stage({ scene, bubble, celebrate = false }: { scene: Scene; bubble: number; celebrate?: boolean }) {
  const Background = BACKGROUND_ART[scene.background];
  return (
    <div aria-hidden="true" className="relative h-[max(12rem,min(75vw,31dvh))] overflow-hidden rounded-card border border-border sm:aspect-video sm:h-auto">
      <Background className="absolute inset-0 size-full" />
      {scene.characters.map((c, i) => {
        const at = placeOf(scene.characters, i);
        // The last bubble so far that this character said.
        const spoke = lastSpoke(scene, c.id, bubble);
        const entering = c.enter && spoke < 1;
        const move: MoveName = celebrate ? "happy" : entering ? (c.enter === "left" ? "walkIn" : "walkInRight") : spoke >= 0 ? "bounce" : "still";
        return (
          <Actor
            // A new key plays the next movement; the same key leaves the character in peace.
            key={`${scene.id} ${c.id} ${celebrate ? "yay" : entering ? "enter" : spoke}`}
            character={CHARACTER_ART[c.id]}
            move={move}
            pose={celebrate ? "happy" : ((spoke === bubble ? scene.bubbles[bubble].pose : undefined) ?? c.pose)}
            at={at}
            flip={at > 50}
            className="bottom-[4%] w-[27%] sm:w-[19%]"
          />
        );
      })}
    </div>
  );
}

function lastSpoke(scene: Scene, id: CharacterId, bubble: number) {
  for (let i = bubble; i >= 0; i--) if (scene.bubbles[i].speaker === id) return i;
  return -1;
}
