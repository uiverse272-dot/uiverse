export type Plan = { name: string; price: string; action: { label: string; href: string }; /** the one you'd recommend */ pick?: boolean };

export type Cell = string | boolean;
