import type { Rich } from "./rich";

export type DialogProps = { open: boolean; onClose: () => void; title: Rich; sticky?: boolean };
