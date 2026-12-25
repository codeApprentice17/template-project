# Development guide

How to do work well here, for people and coding agents alike. [AGENTS.md](AGENTS.md) holds the branch and
release rules. [README.md](README.md) explains the layout. This is the template itself: the instructions new projects get are
written by `scripts/docs.js`, so update them there too.

## 1. Understand the request

- Read the code the request touches before answering or changing anything. Say what the app does today before
  saying what you will add.
- A small, clear request: build it.
- A feature with real choices (a new screen, new saved data): propose it first and wait. Give the design
  briefly, then the choices the owner might change, then the limits.
- When asked for ideas, rank them by use to the person, check that each gap really exists, and say which you
  would do first. Drop what the owner turns down.
- Stay within what was asked. Offer extras in a sentence instead of building them.

### Usability during feature work

Consider usability whenever a change affects a meaningful user-facing screen, interaction, or workflow, including internal tools. Do not force a UX process onto backend-only, library, or infrastructure work that has no material effect on how someone uses the product.

For relevant work:

1. Identify the user, their goal, and the workflow affected. Review the existing interface and behavior before proposing changes.
2. Check known feedback and previous usability findings when available. Verify older findings against the current implementation; do not assume they remain true.
3. Use a proportionate review method: inspect the source and interaction states, walk through the running app when available, check phone and desktop layouts, and consider keyboard access. Use real user feedback only when it is actually available and authorized.
4. Record findings with evidence, review method and scope, confidence, likely impact, and a candidate response. Keep observations separate from interpretations and recommendations.
5. Treat recommendations as candidates. The owner decides what to accept, defer, investigate, or reject. Do not turn an unapproved usability suggestion into a product requirement.
6. Validate the affected workflow after implementation. Consider loading, empty, success and error states, understandable feedback, consistent interactions, keyboard access, and responsive behavior where relevant.
7. State what was checked and what was not. Source inspection is not a browser walkthrough; an AI-led review is not user research or usability testing.

For a small interaction change, keep the review focused. Revisit broader usability after substantial navigation or onboarding changes, recurring feedback, or several meaningful feature slices. A review after roughly three to five substantial slices is a useful starting point, not a mandatory schedule.

For work with no material user-facing effect, mark usability review not applicable and briefly explain why.

## 2. Build it

- Work on a `feature/...` branch off an up-to-date `develop`. One feature to a branch.
- Plain HTML, CSS and JavaScript modules. No build step, no framework, and no new dependency without asking.
- Business work belongs in `src/app/`: rules and calculations in `rules/`, screens in `features/`.
  `src/core/` is the frame shared by every project; change it only when the frame itself needs to change,
  and consider sending the change back to the template.
- Calculations take today's date and the lists as arguments, so they can be tested without a page.
- Calendar days are `YYYY-MM-DD` strings; moments are ISO timestamps. Add up money in cents.
- Comments say why, in plain words.
- Messages to the user say what happened and what to do. Nothing relies on color alone.
- Think about a phone first.

### Checklists

A change to `src/core/`, setup or the generated instructions: `npm test` builds every combination, so keep
its expectations in `tests/template.test.js` current.

A new screen:
- A file in `src/app/features/`, listed in `src/app/features/index.js`.
- `npm run files`, so it opens offline (a test fails otherwise).
- Set `phone: false` or `adminOnly: true` if it should be hidden there.

A new saved list:
- Just use `context.list("name")`. The security rules already cover any name.
- In an invite-only app, name it `admin_...` if only admins may change it. Narrower limits go in
  `firestore.rules`, with a test in `security/rules.mjs`.
- Entries have an `id`. Leave out empty fields.
- Older copies of the app and the live app share the database. Give a new kind of record a new list rather
  than adding it to one that older code would misread.

## 3. Check it

- Add tests with the change: the rules in `src/app/rules/` directly, and screens through `startApp` in
  `tests/helpers.js`.
- `npm run lint` and `npm test` must both pass, and `npm run test:rules` if the rules changed.
- Look at the app in a real browser at phone width (375px) and at desktop width. Check for sideways
  scrolling, clipped labels and boxes too small for their contents. Tests do not catch these.
- Put test data back the way it was afterwards.
- When something fails, find the cause before changing things, and test the explanation.

## 4. Hand it over

- Let the owner try it on their machine (`npm start`, then a hard reload) before committing. Once Firebase is
  set up, `localhost` uses the live data, so say so.
- Say what changed, how to try it, what you checked and **what you could not check** (camera, real emails,
  syncing between devices, offline use). Never report something as working that was not run.
- After approval: commit with a message that says what the change does, push, and give the pull request link
  and a short description.

## 5. Release

1. Pull request into `develop`; merge once `Tests` passes. That publishes the test link.
2. Fast-forward local `develop`, confirm it has everything from the branch, then delete the branch here and
   on origin.
3. Check the workflow run succeeded and the test link serves the change.
4. Only when the owner asks: pull request from `develop` into `main`, merged with a merge commit. Check first
   what it will carry, especially changes to `firestore.rules`.
5. Check the live run succeeded and that the live files match `main`.

If a branch holds many small step commits, squash it when merging into `develop`.

## Things that catch people out

- The test link and `localhost` use the **live** accounts and database.
- Database rules deploy only from `main`, so a change to them does not work on the test link yet.
- A Firebase API key restricted to listed web addresses refuses new ones (a new test link or domain), which
  looks like a failed sign-in.
- The app keeps a copy for offline use. After a release, reload once or twice.
- Some embedded browsers cannot register a service worker, so test offline use in a normal one.
