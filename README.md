# EveryDoor

[Open EveryDoor on AWS Amplify](https://everydoor.amplify.app/) · English and हिन्दी · Social Good

Four students qualify for a book grant. Only one can finish the application. Can you change that without changing who qualifies?

![A student follows a winding path to an open door](docs/images/opening.webp)

## Try the guest edition

1. Follow the paths. Choose Meera. Compare her campus visit with what she can actually reach. Switch the process, then switch back. Digital copies and remote submission together let all four fictional applicants finish. Staff still have to review the files.
2. In **Guide**, choose a rehearsal. Try removing access to a printer. Check a sample record, inspect requirements and alternatives, then tick and download a preparation list. Verify current rules with the issuer. Never enter personal data or supply a real document.
3. In **Lab**, select a person and inspect the first blocked step. Edit an estimate, compare the group and undo the edit. On small screens move between the group, workflow, trace and results. Use **Tools** to test possible changes, save a comparison, export a report or load a model. **History** reopens saved work.
4. In **How it works**, try digital filing for Kabir. Look for the next requirement. Changing one barrier may leave another in place.

![Guide service selection](docs/images/prepare.webp)
![Lab with group, workflow and trace](docs/images/workspace.webp)

The book grant is fictional. Three other practice models cover NSP registration, CBSE duplicate certificates and the JNGEC book bank. Read the source and assumption notes for each. These are estimates and educational exercises. EveryDoor cannot decide eligibility, verify identity, submit an application or predict approval.

## Run locally

Use Node.js 24 or later and npm. From the extracted project folder in a terminal, run

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) and refresh after saving changes. Stop with Ctrl+C. Direct links use `#guide`, `#lab` and `#method`. No AWS login is required.

```sh
npm test
npm run guest
```

Open `dist/guest/index.html` directly to use offline. Keep the exact file intact. Browser storage is local to a profile and origin. File storage can vary by browser. Export important work before clearing data, changing devices or renaming a standalone copy. Use fictional values even in exports. Hosted sign-in and database sync are absent from this edition.

For optional local browser checks, install Playwright with `npm install --no-save --package-lock=false playwright axe-core` and `npx playwright install chromium`. Run `node tests/release.cjs`, `node tests/homepage.cjs` and `node tests/review.cjs dist/guest/index.html`. Use a disposable checkout for optional dependencies.

## Inside the project

- [Architecture and ownership](docs/Architecture.md) and [method, limits and release checks](docs/Release.md)
- [Agent Toolkit installation evidence](docs/proof/skill-v3.txt) and [how the Amplify guidance informed the code](docs/Amplify.md)
- [Startup integrity](docs/Startup.md) and [anonymous evaluation sheet](docs/Student-Study.md)

Only the single validated index file belongs in a prebuilt guest upload. The optional connected configuration in `amplify.jsonc` targets a different build. Never deploy this entire directory as the guest application.

![How it works with Kabir](docs/images/method.webp)
<img src="docs/images/pocket.webp" alt="Preparation checklist at phone width" width="285">

## License

[MIT](LICENSE) covers the application and original vector artwork. Bundled [DM Sans](fonts/dm-sans.OFL.txt) and [Fraunces](fonts/fraunces.OFL.txt) retain their SIL Open Font Licenses. Hindi uses system fallback fonts. No remote font, tracking script or paid API is needed for the guest experience.
