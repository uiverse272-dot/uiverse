import type { Rich } from "./rich";

export type ChatMessage = {
  id: string;
  /** "me" is the visitor; "note" is a line across the thread, such as "Nadia joined"; anything else is a name */
  from: "me" | "note" | (string & {});
  time: string;
  text?: string;
  file?: { name: string; size: number };
  /** anything of your own under the text: a card to freeze, an order, a map */
  content?: Rich;
  /** a message of the visitor that was seen */
  read?: boolean;
};
