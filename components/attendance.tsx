"use client";

import { useState, useTransition } from "react";
import { setAttendance } from "@/lib/actions/events";
import { ATTENDANCE_STATUS } from "@/lib/constants";
import { useSavedHint, SavedHint } from "@/components/form";
import { useT } from "@/lib/i18n/client";
import type { AttendanceStatus } from "@/lib/db/schema";

const ORDER: AttendanceStatus[] = ["yes", "maybe", "no"];

export function AttendanceButtons({
  eventId,
  mine,
  myComment,
  withComment = false,
}: {
  eventId: number;
  mine: AttendanceStatus | null;
  myComment?: string | null;
  withComment?: boolean;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [comment, setComment] = useState(myComment ?? "");
  const [saved, showSaved] = useSavedHint();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {ORDER.map((status) => {
          const meta = ATTENDANCE_STATUS[status];
          return (
            <button
              key={status}
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(() => setAttendance(eventId, status, comment))
              }
              className={`btn btn-sm ${mine === status ? meta.btnActive : ""}`}
            >
              {meta.symbol} {t(`status.attendance.${status}`)}
            </button>
          );
        })}
      </div>
      {withComment && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            className="input max-w-xs py-1 text-sm disabled:opacity-50"
            value={comment}
            disabled={!mine}
            onChange={(e) => setComment(e.target.value)}
            onBlur={() => {
              if (mine && comment !== (myComment ?? "")) {
                startTransition(() => setAttendance(eventId, mine, comment));
                showSaved();
              }
            }}
            placeholder={
              mine
                ? t("events.attendance.commentPlaceholder")
                : t("events.attendance.commentDisabled")
            }
            maxLength={200}
          />
          <SavedHint show={saved} />
        </div>
      )}
    </div>
  );
}
