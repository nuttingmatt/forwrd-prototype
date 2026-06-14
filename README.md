# FORWRD prototype

A responsive, dependency-free prototype for the FORWRD change-of-address assistant.

## Run locally

From this directory:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Prototype features

- Current and new address onboarding
- Personalized account-update checklist
- Full-address and field-level copy buttons
- Deep links with web fallbacks for popular apps
- Completion progress, filters, and persistent state
- Reminder interaction
- Responsive mobile and desktop layouts

This prototype stores entered data only in the browser's local storage.
