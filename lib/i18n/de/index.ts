import { auth } from "./auth";
import { common } from "./common";
import { errors } from "./errors";
import { nav } from "./nav";
import { profile } from "./profile";
import { songs } from "./songs";
import { status } from "./status";

export const de = { common, nav, auth, errors, profile, status, songs } as const;
