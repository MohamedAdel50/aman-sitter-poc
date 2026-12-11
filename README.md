# Aman - sitter care (proof of concept)

A working prototype of a babysitting app: a parent finds a sitter, checks how she was
verified, books her, and follows the session from a distance through a room view and a
timeline of updates the sitter posts.

**This is a proof of concept.** Every person, booking, review and camera tile in it is
simulated. It has no backend, sends nothing anywhere, and records nothing.

Live: https://mohamedadel50.github.io/aman-sitter-poc/

## Screenshots

Six screenshots of the live app, desktop and phone width: [open the gallery](https://mohamedadel50.github.io/aman-sitter-poc/screenshots.html)

## What you can do in it

1. **Parent - find a sitter.** Four sample profiles with experience, languages, hourly
   rate, rating and a verified or verifying badge.
2. **Parent - open a profile.** The verification checklist, the bio, and a booking form:
   date, start time, hours, number of children, a note to the sitter, and a running total.
3. **Parent - live session.** After booking, a status card, a wall of four room tiles and
   the session timeline. The tiles appear when the sitter checks in.
4. **Sitter - her side.** Switch the role at the top: she sees the booked session, checks
   in, posts feeding, nap, photo or note updates, and checks out.
5. **Timeline.** Every check-in, check-out and update with its time, newest at the bottom.

The role switch at the top is the demo shortcut: one browser, both sides of the same
session. Book as the parent, then switch to Sitter to check in and post, then switch back.

## What is simulated, exactly

| Thing | Reality in this prototype |
| --- | --- |
| Sitters, reviews, checks | Invented sample text in `app.js`. No real people. |
| Room tiles | Drawn on a `<canvas>` in the page: a moving glow and static, plus a clock. |
| Camera access | None. The app never calls `getUserMedia`, never opens a device camera. |
| Photo updates | A generated placeholder card, labelled "simulated photo". |
| Storage | `localStorage` in the visitor's own browser. Clearing it or pressing "Reset the demo data" wipes everything. |
| Booking and payment | Nothing is charged and nothing is sent. The total is a label. |

Every screen carries the banner at the top and the credit at the bottom, so a screenshot
cannot be mistaken for a live service.

## Run it locally

No build step and no dependencies. Any static server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight from disk works too, except the service worker and the
install prompt, which browsers only allow over http or https.

## Install it on a phone

Open the live link in Chrome on Android or Safari on iOS, then "Add to Home screen". The
web app manifest and service worker are included, so it opens full screen and loads
offline after the first visit.

## Tests

```bash
node smoke-test.js
```

The test loads `app.js` into a Node VM with a small fake DOM and walks the real screens:
the sitter list, a profile, the booking form, a scheduled session, check-in, the camera
wall, the timeline, the sitter view, the update composer, check-out and the escaping of
user text. It exits non-zero if any check fails.

## Files

```
index.html            the shell: banner, header with the role switch, footer credit
styles.css            all styling, mobile first, no framework
app.js                data, state, screens, the simulated feeds, event handling
manifest.webmanifest  installable web app metadata
sw.js                 service worker, caches the shell for offline use
icon.svg              app icon
icon-maskable.svg     icon for Android's maskable shape
smoke-test.js         the Node smoke test
```

## Honest limits

- **No backend, no accounts.** State lives in one browser's `localStorage`. Two devices do
  not share a session, and clearing site data deletes the booking.
- **Verification is text.** Nothing is checked against an ID issuer, a police record or a
  reference. In a real product this is the hard part and it needs real identity checks.
- **The room view is decoration.** Real camera streaming is a separate product problem:
  WebRTC, a signalling server, recording rules, retention, and consent from everyone in
  the room.
- **Child-safety and privacy obligations come with the idea.** Camera feeds of children,
  in someone's home, handled by a platform, bring data-protection and liability duties
  that this prototype does not touch. The parent side of a real version needs consent,
  access control and a deletion policy before a single camera is connected.
- **Payments, insurance, cancellation policy, support:** none of it is here.

## Where a real version would go next

1. A backend with real accounts, so the parent and the sitter see the same session.
2. Real identity verification for sitters, with the checks visible to the parent.
3. A booking and payment flow with a cancellation policy.
4. Session updates as real photos with consent and retention rules, instead of a camera
   wall that implies surveillance.

---

Designed by Eng. Mohamed Adel
