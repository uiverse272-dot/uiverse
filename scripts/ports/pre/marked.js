exports.marked = (body) => `/** The text in pieces: the ones to mark come with true. */
export function pieces(text: string, ${body[0]}): [boolean, string][] {
${body[1]}
}
function Marked({ text, ${body[2]} }: { text: string; ${body[0]} }) {
  return <>{pieces(text, ${body[2]}).map(([hit, part], i) => (hit ? <mark key={i}>{part}</mark> : part))}</>;
}
`;
