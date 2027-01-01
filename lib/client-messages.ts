import type { AbstractIntlMessages } from "next-intl";

/**
 * The texts that go to the phone with every page. The stories and the ending's spoken texts stay on the server:
 * a page sends just its own. `room` (the biggest group) goes only to pages with a room dashboard, which wrap it
 * in a provider with `{ room: true }`. The home page and the footer are drawn on the server.
 */
export function clientMessages(all: AbstractIntlMessages, { room = false } = {}): AbstractIntlMessages {
  const left = new Set(["story", "endingVoice", "home", "footer", "meta", ...(room ? [] : ["room"])]);
  return Object.fromEntries(Object.entries(all).filter(([group]) => !left.has(group)));
}
