export const ink = "#13201b",
  lamp = "#ff4a1c",
  yellow = "#e9b93a",
  blue = "#4b7f8c";

/** Someone in a coat of colour c, standing at x on a 90-high floor. */
export const person = (x: number, c: string) => (
  <>
    <path d={`M${x} 58q0-18 9-18t9 18v32h-6V68h-6v22h-6z`} fill={c} />
    <circle cx={x + 9} cy="32" r="7" fill="#c98f6a" />
  </>
);
