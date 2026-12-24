export type UploadStatus = "uploading" | "done" | "failed" | "cancelled";

export const LABELS = {
  uploading: "Uploading",
  finishing: "Finishing",
  done: "Uploaded",
  failed: "Upload failed",
  cancelled: "Cancelled",
  cancel: "Cancel upload",
  retry: "Upload again",
};

export const MARKS = { uploading: "", done: "m8 15.5 5 5 9-10", failed: "M15 7v10M15 22.5v.1", cancelled: "m10 10 10 10M20 10 10 20" };

export const ROUND = 2 * Math.PI * 31;
