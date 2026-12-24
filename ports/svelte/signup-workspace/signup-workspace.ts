export type Workspace = { name: string; address: string; color: string };

/** "Moss & Fern" becomes "moss-fern" */
export const toAddress = (name: string) =>
  name
    .normalize("NFD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
