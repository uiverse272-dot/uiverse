export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export const monthOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export type Zone = { name: string; /** hours ahead of the place you visit */ offset: number };
