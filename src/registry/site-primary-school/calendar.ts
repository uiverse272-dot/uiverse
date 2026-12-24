/** The September this school year began in. */
export const schoolYear = (today: Date) => today.getFullYear() - (today.getMonth() < 7 ? 1 : 0);
export const long = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" });
