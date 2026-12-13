import type { Dictionary } from "../translate";
import { auth } from "./auth";
import { common } from "./common";
import { errors } from "./errors";
import { equipment } from "./equipment";
import { events } from "./events";
import { members } from "./members";
import { nav } from "./nav";
import { profile } from "./profile";
import { setlists } from "./setlists";
import { settings } from "./settings";
import { songs } from "./songs";
import { stage } from "./stage";
import { status } from "./status";
import { superadmin } from "./superadmin";
import { trash } from "./trash";
import { uploads } from "./uploads";

export const en: Dictionary = { common, nav, auth, errors, profile, status, songs, setlists, stage, events, members, settings, superadmin, equipment, trash, uploads };
