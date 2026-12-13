"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";

/**
 * Klappt eine Noten-Datei inline auf: PDFs über den nativen Browser-Viewer
 * (<object>), Bilder als <img>. Fallback-Link für Browser ohne
 * Inline-PDF (z.B. iOS Safari).
 */
export function SheetViewer({
  fileId,
  mime,
  name,
}: {
  fileId: number;
  mime: string;
  name: string;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const url = `/api/files/${fileId}`;

  return (
    <div>
      <button
        type="button"
        className="text-xs text-mute transition hover:text-accent-hi cursor-pointer"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? t("songs.sheetViewer.close") : t("songs.sheetViewer.open")}
      </button>
      {open && (
        <div className="mt-2 overflow-hidden rounded-lg border border-line">
          {mime === "application/pdf" ? (
            <object
              data={url}
              type="application/pdf"
              className="h-[75vh] w-full bg-white"
              aria-label={name}
            >
              <p className="p-4 text-sm text-mute">
                {t("songs.sheetViewer.noInline")}{" "}
                <a
                  href={url}
                  target="_blank"
                  rel="noopener"
                  className="text-accent-hi hover:underline"
                >
                  {t("songs.sheetViewer.openPdf")}
                </a>
              </p>
            </object>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={name} className="w-full bg-white" />
          )}
        </div>
      )}
    </div>
  );
}
