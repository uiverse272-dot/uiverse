export type Upload = (file: File, progress: (share: number) => void, signal: AbortSignal) => Promise<unknown>;

export type Entry = {
  id: number;
  file: File;
  got: number;
  state: "going" | "done" | "failed";
  why?: string;
  retry?: boolean;
  picture?: string;
  stop?: AbortController;
};

export const sizeOf = (n: number) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`);

export const typeOf = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "file");
