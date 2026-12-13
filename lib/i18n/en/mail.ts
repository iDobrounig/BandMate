import type { Dictionary } from "../translate";

export const mail: Dictionary["mail"] = {
  footer: "BandMate · Internal band dashboard",
  manageNotifications: "Manage notifications",
  test: {
    heading: "Test email",
    intro: "This test email confirms that BandMate can send mail via SMTP.",
    notConfigured:
      "SMTP_HOST is not set. Check .env and restart the app afterwards (pm2 restart --update-env).",
    smtpError: "SMTP error: {message}",
  },
  reset: {
    heading: "Reset your password",
    intro:
      "You asked for a new password for your BandMate account. The link is valid for one hour.",
    cta: "Set a new password",
  },
};
