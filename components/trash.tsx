"use client";

import { useTransition } from "react";
import { restoreItem, purgeItem } from "@/lib/actions/trash";
import type { TrashKind } from "@/lib/trash";
import { useT } from "@/lib/i18n/client";

export function RestoreButton({
  kind,
  id,
  label,
  className = "btn btn-sm",
  children,
}: {
  kind: TrashKind;
  id: number;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      title={label ? t("trash.restoreTitle", { label }) : undefined}
      onClick={() => startTransition(() => restoreItem(kind, id))}
    >
      {pending ? t("trash.pending") : (children ?? t("trash.restore"))}
    </button>
  );
}

export function PurgeButton({
  kind,
  id,
  label,
  count,
}: {
  kind: TrashKind;
  id: number;
  label: string;
  count: number;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className="btn btn-sm btn-danger"
      onClick={() => {
        const text =
          count > 1
            ? t("trash.confirmPurgeSeries", { count, label })
            : t("trash.confirmPurge", { label });
        if (confirm(text))
          startTransition(() => purgeItem(kind, id));
      }}
    >
      {pending ? t("trash.purging") : t("trash.purge")}
    </button>
  );
}
