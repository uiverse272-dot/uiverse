export type One<T extends string> = { label: string; value: T; onChange: (value: T) => void };
