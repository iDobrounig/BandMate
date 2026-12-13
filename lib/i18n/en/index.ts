import type { Dictionary } from "../translate";
import { auth } from "./auth";
import { common } from "./common";
import { errors } from "./errors";
import { events } from "./events";
import { nav } from "./nav";
import { profile } from "./profile";
import { setlists } from "./setlists";
import { songs } from "./songs";
import { stage } from "./stage";
import { status } from "./status";

export const en: Dictionary = { common, nav, auth, errors, profile, status, songs, setlists, stage, events };
