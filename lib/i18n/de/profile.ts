export const profile = {
  language: {
    label: "Sprache",
    hint: "Gilt für dich überall in BandMate. „Standard“ folgt der Einstellung dieser Installation.",
    default: "Standard ({language})",
    defaultName: { de: "Deutsch", en: "Englisch" },
    own: { de: "Deutsch", en: "English" },
  },
  metaTitle: "Profil",
  title: "Mein Profil",
  signedInAs: "Angemeldet als {email}",
  signedInAsAdmin: "Angemeldet als {email} · Band-Admin",
  data: "Stammdaten",
  emailHint: "Diese Adresse dient auch zum Anmelden.",
  instrument: "Instrument",
  instrumentPlaceholder: "z.B. Gitarre",
  notifications: "Benachrichtigungen",
  save: "Profil speichern",
  password: {
    current: "Aktuelles Passwort",
    new: "Neues Passwort",
    repeat: "Neues Passwort wiederholen",
    submit: "Passwort ändern",
  },
  contributions: {
    title: "Meine Beteiligungen",
    none: "Noch keine Beteiligungen eingetragen.",
    sum: "SUMME",
  },
  about: {
    title: "Über dich",
    memberSince: "MITGLIED SEIT",
    attendance: "ANWESENHEIT PROBEN",
  },
  notify: {
    digestTitle: "Wochen-Digest am Sonntag",
    digestHint:
      'Was ansteht, worüber du noch nicht abgestimmt hast — und alles, was oben auf „Gesammelt" steht.',
    digestWarning:
      'Du hast etwas auf „Gesammelt" gestellt, aber den Wochen-Digest abgeschaltet — diese Benachrichtigungen erreichen dich dann gar nicht.',
    channelTitle: "Wie sollen Benachrichtigungen kommen?",
    channelHint:
      "Push kommt auf jedes Gerät, auf dem du es aktiviert hast. Der Wochen-Digest kommt immer per Mail.",
    noDevice: "Auf keinem Gerät ist Push aktiv — du bekommst bis dahin weiter Mails.",
  },
  push: {
    promptTitle: "Benachrichtigungen auf diesem Gerät aktivieren?",
    promptText:
      "Neue Termine, Erinnerungen und Vorschläge kommen dann direkt aufs Gerät. Im Profil jederzeit änderbar.",
    promptFailed: "Aktivieren hat nicht geklappt. Du kannst es später im Profil erneut versuchen.",
    activate: "Aktivieren",
    activating: "Aktiviere …",
    decline: "Nein, danke",
    title: "Push-Benachrichtigungen",
    intro: "Nachrichten direkt aufs Gerät, auch wenn der Mailversand mal hakt.",
    checking: "Prüfe dieses Gerät …",
    unsupported: "Dieser Browser unterstützt keine Push-Benachrichtigungen.",
    iosIntro: "Auf iPhone und iPad geht Push nur in der installierten App:",
    iosStep1: "In Safari auf {share} tippen",
    iosShare: "Teilen",
    iosStep2: "{homescreen} wählen",
    iosHomescreen: "Zum Home-Bildschirm",
    iosStep3: "BandMate vom Home-Bildschirm öffnen und hier aktivieren",
    blocked:
      "Benachrichtigungen sind für BandMate blockiert. Erlaube sie in den Einstellungen deines Geräts bzw. Browsers (Website-Einstellungen → Benachrichtigungen) und lade die Seite danach neu.",
    activateHere: "Auf diesem Gerät aktivieren",
    activeBadge: "Aktiv",
    activeHere: "auf diesem Gerät",
    test: "Test-Push senden",
    deactivate: "Deaktivieren",
    devices: "Meine Geräte",
    thisDevice: "dieses Gerät",
    deviceLine: "aktiviert {date} · zuletzt zugestellt {delivered}",
    deviceLineNever: "aktiviert {date} · noch nichts zugestellt",
    permissionDenied: "Ohne Erlaubnis kann BandMate keine Push-Nachrichten schicken.",
    enabled: "Push ist auf diesem Gerät aktiv.",
    enableFailed: "Aktivieren hat nicht geklappt. Bitte später noch einmal versuchen.",
    disabled: "Push ist auf diesem Gerät ausgeschaltet.",
    disableFailed:
      "Deaktivieren hat nicht ganz geklappt. Bitte Seite neu laden und unter „Meine Geräte“ prüfen.",
    testSent: {
      one: "Test-Push verschickt.",
      other: "Test-Push an {count} Geräte verschickt.",
    },
    testHint:
      "Nichts angekommen? Prüfe „Nicht stören“ bzw. den Fokus und ob Mitteilungen für BandMate erlaubt sind.",
    errors: {
      notConfigured: "Push ist auf dem Server nicht eingerichtet.",
      invalidSubscription: "Die Push-Anmeldung dieses Geräts ist ungültig.",
      otherPerson:
        "Dieses Gerät ist noch für eine andere Person angemeldet. Bitte Push deaktivieren und erneut aktivieren.",
      tooManyTests: "Zu viele Test-Pushes. Bitte in einer Minute erneut versuchen.",
      deliveryFailed: "Zustellung fehlgeschlagen: {error}",
      expired:
        "Das Gerät war beim Push-Dienst abgelaufen und wurde entfernt. Bitte neu aktivieren.",
      noDevice: "Auf keinem Gerät ist Push aktiv.",
    },
  },
} as const;
