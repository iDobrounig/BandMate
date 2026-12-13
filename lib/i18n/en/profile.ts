import type { Dictionary } from "../translate";

export const profile: Dictionary["profile"] = {
  language: {
    label: "Language",
    hint: "Applies to you everywhere in BandMate. “Default” follows this installation's setting.",
    default: "Default ({language})",
    defaultName: { de: "German", en: "English" },
    own: { de: "Deutsch", en: "English" },
  },
  metaTitle: "Profile",
  title: "My profile",
  signedInAs: "Signed in as {email}",
  signedInAsAdmin: "Signed in as {email} · Band admin",
  data: "Details",
  emailHint: "This address is also used for signing in.",
  instrument: "Instrument",
  instrumentPlaceholder: "e.g. guitar",
  notifications: "Notifications",
  save: "Save profile",
  password: {
    current: "Current password",
    new: "New password",
    repeat: "Repeat new password",
    submit: "Change password",
  },
  contributions: {
    title: "My contributions",
    none: "No contributions recorded yet.",
    sum: "TOTAL",
  },
  about: {
    title: "About you",
    memberSince: "MEMBER SINCE",
    attendance: "REHEARSAL ATTENDANCE",
  },
  notify: {
    digestTitle: "Weekly digest on Sunday",
    digestHint:
      "What's coming up, what you haven't voted on yet — and everything set to “Digest” above.",
    digestWarning:
      "You've set something to “Digest” but turned off the weekly digest — you won't receive those notifications at all.",
    channelTitle: "How should notifications reach you?",
    channelHint:
      "Push goes to every device where you've enabled it. The weekly digest always comes by email.",
    noDevice: "Push isn't active on any device — you'll keep getting emails until it is.",
  },
  push: {
    promptTitle: "Enable notifications on this device?",
    promptText:
      "New events, reminders and suggestions will then arrive right on your device. You can change this any time in your profile.",
    promptFailed: "Enabling didn't work. You can try again later in your profile.",
    activate: "Enable",
    activating: "Enabling …",
    decline: "No, thanks",
    title: "Push notifications",
    intro: "Messages straight to your device, even when email delivery hiccups.",
    checking: "Checking this device …",
    unsupported: "This browser doesn't support push notifications.",
    iosIntro: "On iPhone and iPad, push only works in the installed app:",
    iosStep1: "In Safari, tap {share}",
    iosShare: "Share",
    iosStep2: "Choose {homescreen}",
    iosHomescreen: "Add to Home Screen",
    iosStep3: "Open BandMate from your home screen and enable it here",
    blocked:
      "Notifications are blocked for BandMate. Allow them in your device or browser settings (site settings → notifications) and reload the page.",
    activateHere: "Enable on this device",
    activeBadge: "Active",
    activeHere: "on this device",
    test: "Send test push",
    deactivate: "Disable",
    devices: "My devices",
    thisDevice: "this device",
    deviceLine: "enabled {date} · last delivered {delivered}",
    deviceLineNever: "enabled {date} · nothing delivered yet",
    permissionDenied: "Without permission BandMate can't send push messages.",
    enabled: "Push is active on this device.",
    enableFailed: "Enabling didn't work. Please try again later.",
    disabled: "Push is turned off on this device.",
    disableFailed:
      "Disabling didn't fully work. Please reload the page and check under “My devices”.",
    testSent: {
      one: "Test push sent.",
      other: "Test push sent to {count} devices.",
    },
    testHint:
      "Nothing arrived? Check “Do Not Disturb” or your Focus mode, and whether notifications are allowed for BandMate.",
    errors: {
      notConfigured: "Push isn't set up on the server.",
      invalidSubscription: "This device's push registration is invalid.",
      otherPerson:
        "This device is still registered for another person. Please disable push and enable it again.",
      tooManyTests: "Too many test pushes. Please try again in a minute.",
      deliveryFailed: "Delivery failed: {error}",
      expired:
        "The device had expired at the push service and was removed. Please enable it again.",
      noDevice: "Push isn't active on any device.",
    },
  },
};
