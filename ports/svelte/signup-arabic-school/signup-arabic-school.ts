/** Arabic and Persian digits as Latin ones, and nothing but digits */
export const toDigits = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15)).replace(/\D/g, "");

export type Country = { name: string; code: string; /** digits after the code, without the zero */ length: number };

export type Joined = { role: string; name: string; phone: string };
