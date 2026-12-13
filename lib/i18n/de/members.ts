export const members = {
  title: "Mitglieder",
  introAdmin: "Mitglieder anlegen, Rollen verwalten und Passwörter setzen.",
  introMember: "Wer spielt was — und wie erreicht man wen.",
  create: "+ Mitglied anlegen",
  roles: {
    member: "Mitglied",
    bandAdmin: "Band-Admin",
  },
  badge: {
    left: "ausgetreten",
    pushTitle: "Web Push ist auf so vielen Geräten aktiv",
    push: {
      one: "Push · {count} Gerät",
      other: "Push · {count} Geräte",
    },
  },
  stats: {
    title: "Anwesenheits-Statistik",
    hint: "Nur vergangene Proben, ohne Gigs.",
    member: "Mitglied",
    quote: "Quote",
  },
  new: {
    metaTitle: "Mitglied anlegen",
    back: "← Zurück zu den Mitgliedern",
    title: "Mitglied anlegen",
    directTitle: "Direkt anlegen",
    directText:
      "Konto samt Startpasswort selbst vergeben — praktisch, wenn du das Passwort persönlich weitergibst.",
    inviteTitle: "Per Einladungslink aufnehmen",
    inviteText:
      "Für Leute, die schon ein BandMate-Konto haben (aus einer anderen Band) — oder wenn sie ihr Passwort selbst setzen sollen. Der Link ist 7 Tage gültig und einmal verwendbar.",
  },
  editMetaTitle: "Mitglied bearbeiten",
  form: {
    startPassword: "Startpasswort",
    startPasswordPlaceholder: "mind. 8 Zeichen",
    instrument: "Instrument",
    instrumentPlaceholder: "z.B. Bass",
    grantAdmin: "Band-Admin-Rechte geben",
    create: "Mitglied anlegen",
    notifications: "Benachrichtigungen",
    newPassword: "Neues Passwort",
    setPassword: "Passwort setzen",
    setPasswordPending: "Setze …",
  },
  panel: {
    data: "Stammdaten",
    passwordTitle: "Passwort setzen",
    passwordText:
      "Setzt ein neues Passwort für {name}. Die Person wird nicht automatisch benachrichtigt — teile es ihr selbst mit.",
    roleTitle: "Rolle & Bandzugehörigkeit",
    roleAdminText: "Band-Admins können Mitglieder verwalten und Einstellungen ändern.",
    roleMemberText: "Gib Band-Admin-Rechte oder entferne die Person aus der Band.",
    confirmGrant: "{name} Band-Admin-Rechte geben?",
    revoke: "Admin-Rechte entziehen",
    grant: "Band-Admin-Rechte geben",
    confirmRemove: "{name} aus der Band entfernen?",
    remove: "Aus Band entfernen",
    readd: "Wieder aufnehmen",
  },
  errors: {
    startPasswordShort: "Das Startpasswort braucht mindestens 8 Zeichen.",
    passwordShort: "Das Passwort braucht mindestens 8 Zeichen.",
    existingAccount:
      "Diese Person hat schon ein BandMate-Konto. Nimm sie über einen Einladungslink auf.",
    notMember: "Kein Mitglied dieser Band.",
    alreadyInBand: "Diese Person ist bereits in der Band.",
  },
  success: {
    created: "{name} wurde angelegt.",
    passwordSet: "Passwort neu gesetzt.",
  },
} as const;
