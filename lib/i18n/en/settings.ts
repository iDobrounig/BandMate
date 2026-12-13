import type { Dictionary } from "../translate";

export const settings: Dictionary["settings"] = {
  metaTitle: "Settings",
  title: "Settings",
  intro: "Band settings and maintenance.",
  smtp: {
    title: "Test SMTP connection",
    text: "Checks the SMTP connection and sends a real test email — handy for verifying new SMTP credentials in <code>.env</code> without having to open the server logs.",
    submit: "Send test email",
    pending: "Sending …",
    addressRequired: "Please enter an email address.",
    sent: "Test email sent to {to}.",
  },
};
