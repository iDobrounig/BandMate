import type { Dictionary } from "../translate";

export const members: Dictionary["members"] = {
  title: "Members",
  introAdmin: "Add members, manage roles and set passwords.",
  introMember: "Who plays what — and how to reach whom.",
  create: "+ Add member",
  roles: {
    member: "Member",
    bandAdmin: "Band admin",
  },
  badge: {
    left: "left",
    pushTitle: "Web push is active on this many devices",
    push: {
      one: "Push · {count} device",
      other: "Push · {count} devices",
    },
  },
  stats: {
    title: "Attendance stats",
    hint: "Past rehearsals only, no gigs.",
    member: "Member",
    quote: "Rate",
  },
  new: {
    metaTitle: "Add member",
    back: "← Back to members",
    title: "Add member",
    directTitle: "Create directly",
    directText:
      "Set up the account and starting password yourself — handy when you hand the password over in person.",
    inviteTitle: "Add via invite link",
    inviteText:
      "For people who already have a BandMate account (from another band) — or who should set their own password. The link is valid for 7 days and can be used once.",
  },
  editMetaTitle: "Edit member",
  form: {
    startPassword: "Starting password",
    startPasswordPlaceholder: "at least 8 characters",
    instrument: "Instrument",
    instrumentPlaceholder: "e.g. bass",
    grantAdmin: "Grant band admin rights",
    create: "Add member",
    notifications: "Notifications",
    newPassword: "New password",
    setPassword: "Set password",
    setPasswordPending: "Setting …",
  },
  panel: {
    data: "Details",
    passwordTitle: "Set password",
    passwordText:
      "Sets a new password for {name}. They won't be notified automatically — let them know yourself.",
    roleTitle: "Role & band membership",
    roleAdminText: "Band admins can manage members and change settings.",
    roleMemberText: "Grant band admin rights or remove this person from the band.",
    confirmGrant: "Grant {name} band admin rights?",
    revoke: "Revoke admin rights",
    grant: "Grant band admin rights",
    confirmRemove: "Remove {name} from the band?",
    remove: "Remove from band",
    readd: "Re-add to band",
  },
  errors: {
    startPasswordShort: "The starting password needs at least 8 characters.",
    passwordShort: "The password needs at least 8 characters.",
    existingAccount:
      "This person already has a BandMate account. Add them with an invite link instead.",
    notMember: "Not a member of this band.",
    alreadyInBand: "This person is already in the band.",
  },
  success: {
    created: "{name} has been added.",
    passwordSet: "Password has been reset.",
  },
};
