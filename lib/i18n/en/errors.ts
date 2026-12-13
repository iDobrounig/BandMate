import type { Dictionary } from "../translate";

export const errors: Dictionary["errors"] = {
  notFound: {
    title: "Page not found",
    text: "This page doesn't exist (any more).",
    home: "Back to home",
  },
  file: {
    notLoggedIn: "Not logged in",
    notFound: "Not found",
    missing: "File is missing on the server",
  },
  error: {
    title: "Something went wrong",
    text: "Sorry about that. Try again or head back to the home page.",
    retry: "Try again",
    home: "Back to home",
  },
};
