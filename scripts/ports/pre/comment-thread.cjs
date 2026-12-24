module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/function rich\(text: string, people: string\[\]\): ReactNode\[\] \{[\s\S]*?\n\}\n/, () => `/** A comment in pieces: code between backticks, b between two stars, span for a mention, and plain words. */
function pieces(text: string, people: string[]): ["" | "code" | "b" | "span", string][] {
  /* longest name first, so "Hana Haddad" is not cut short at "Hana" */
  const names = [...people].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&"));
  const mention = names.length ? \`|(?<![\\\\p{L}\\\\p{N}])@(?:\${names.join("|")})(?![\\\\p{L}\\\\p{N}])\` : "";
  return text.split(new RegExp(\`(\\\`[^\\\`]+\\\`|\\\\*\\\\*[^*]+\\\\*\\\\*\${mention})\`, "u")).map((part, i) =>
    i % 2 === 0 ? ["", part] : part[0] === "\`" ? ["code", part.slice(1, -1)] : part[0] === "*" ? ["b", part.slice(2, -2)] : ["span", part],
  );
}
const Words = ({ text, people }: { text: string; people: string[] }) => <>{pieces(text, people).map(([tag, part], i) => (tag === "code" ? <code key={i}>{part}</code> : tag === "b" ? <b key={i}>{part}</b> : tag === "span" ? <span key={i}>{part}</span> : part))}</>;
`));
  edit((t) => t.replace(/\{rich\((\w\.text), thread\.people\)\}/g, '<Words text={$1} people={thread.people} />'));
  cut('onSend, ...rest }: Props) {', 'onSend, onLike, onEdit, onDelete, onRestore }: Props) {'); cut('patch, ...rest };', 'patch, onLike, onEdit, onDelete, onRestore };');
  cut('onLike, onEdit, onDelete, onRestore }: Props) {', 'onLike, onEdit, onDelete, onRestore, now }: Props) {'); cut('patch, onLike,', 'patch, now, onLike,');
  cut('patches.reduce((x, p)', 'patches.reduce<Comment>((x, p)');
};
