"use client";

import { useTransition } from "react";
import { deleteEquipment } from "@/lib/actions/equipment";
import { useT } from "@/lib/i18n/client";

/** Gerät löschen (Papierkorb), an derselben Stelle wie bei Song/Setliste/Termin. */
export function DeleteEquipmentButton({
  equipmentId,
  name,
}: {
  equipmentId: number;
  name: string;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className="btn btn-sm btn-danger"
      onClick={() => {
        if (confirm(t("equipment.actions.confirmTrash", { name })))
          startTransition(() => deleteEquipment(equipmentId));
      }}
    >
      {t("equipment.actions.toTrash")}
    </button>
  );
}
