import type { Dictionary } from "../translate";

export const uploads: Dictionary["uploads"] = {
  noFile: "No file selected.",
  tooLarge: "File is too large (max. {max} MB).",
  audioOnly: "Audio files only (MP3, M4A, WAV, OGG, FLAC).",
  sheetOnly: "PDF or images only (PDF, PNG, JPG, WebP).",
  photoOnly: "Images only (PNG, JPG, WebP, HEIC).",
  invoiceOnly: "PDF or images only (PDF, PNG, JPG, WebP, HEIC).",
  badExtension: "File extension not allowed.",
};
