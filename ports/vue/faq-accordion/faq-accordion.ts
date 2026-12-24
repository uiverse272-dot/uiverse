/* with no script there is nothing to search or switch with, so every topic is shown */
export type Question = {
  /** the part after # in a link to it, so it must be unique on the page */ id: string;
  question: string;
  /** paragraphs; [words in brackets] are bold, for names of buttons and pages */ answer: string[];
};

export type Topic = {
  id: string;
  name: string;
  /** the d of a 24px outline icon */ icon?: string;
  /** beside the name, such as who checked the answers */ note?: string;
  items: Question[];
};

/* accents and case never stop a match; NFC keeps the letters at the same index as in the text */
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase();

export const count = (n: number) => `${n} ${n === 1 ? "question" : "questions"}`;

/** The text in pieces: the ones to mark come with true. */
export function pieces(text: string, words: string[]): [boolean, string][] {
  if (!words.length) return [[false, text]];
  const find = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g"),
    out: [boolean, string][] = [];
  let last = 0;
  for (const m of fold(text).matchAll(find)) {
    out.push([false, text.slice(last, m.index)], [true, text.slice(m.index, m.index + m[0].length)]);
    last = m.index + m[0].length;
  }
  return [...out, [false, text.slice(last)]];
}

export type VoteProps = { onVote: (id: string, helpful: boolean, reason?: string) => unknown; id: string; reasons: string[] };
