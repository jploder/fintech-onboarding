# Acme Fintech - Landing + Onboarding + Admin

A simple static prototype with:

- Landing page with CTA "Start Here"
- 3-step onboarding with progress and validation
- Admin portal to configure onboarding per persona (localStorage)

## Run

Open `index.html` directly, or serve the folder:

```bash
cd "$HOME/fintech-onboarding" && python3 -m http.server 5173 | cat
```

Then visit http://localhost:5173

## Notes

- Admin config is saved in `localStorage` under key `onboardingAdminConfig`.
- Persona (Step 1) controls whether Step 2 and Step 3 are included and which options appear.
- Goals (Step 2) supports multi-select; Industry (Step 3) is single-select.
