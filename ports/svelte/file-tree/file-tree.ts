export type TreeFile = {
  name: string;
  /** makes it a folder */ files?: TreeFile[];
  /** starts open */ open?: boolean;
  /** such as "M" for changed or "A" for added */ badge?: string;
};

export const hues: Record<string, string> = { tsx: "#3b82f6", ts: "#2563eb", css: "#a855f7", json: "#eab308", md: "#64748b", svg: "#f97316" };

export type Row = { file: TreeFile; path: string; parent: string; depth: number };

export const flat = (files: TreeFile[], parent = "", depth = 0): Row[] =>
  files.flatMap((file) => {
    const path = parent ? `${parent}/${file.name}` : file.name;
    return [{ file, path, parent, depth }, ...flat(file.files ?? [], path, depth + 1)];
  });
