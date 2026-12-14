# Telehealth video visit starter

A complete, private video visit app you can fork and put online in a few minutes. A clinician clicks **Start a visit**, sends the link (copy, share sheet or QR code), and the patient joins from any browser. They don't need an account or an app.

- **Peer-to-peer and encrypted.** Video, audio and chat go directly between the two browsers using [HipaaRTC](https://hipaartc.com). No call content is stored.
- **No backend to run.** It's a static site, so it deploys free to GitHub Pages, Netlify, Vercel or Replit.
- **No signup or API key.** It uses the free hosted HipaaRTC service out of the box.
- **Built for AI coding tools.** `AGENTS.md` tells Claude, Cursor, Copilot, Replit Agent and others how the app works, so you can say "add a waiting room" or "make it match our brand" and it does the right thing.

## Put it online

**GitHub Pages (free):** click **Use this template** (or **Fork**), then in your copy go to **Settings → Pages → Source: GitHub Actions**. The next push to `main` deploys it to `https://<you>.github.io/<repo>/`.

**One click:**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/doxy-me-labs-team/hipaartc-starter)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/doxy-me-labs-team/hipaartc-starter)

**Replit:** Create App → Import from GitHub → paste this repo's URL → Run.

## Run it locally

```bash
npm install
npm run dev     # http://localhost:5173
```

To test a call, open the visit link in two browser windows, or on your phone. A phone needs an HTTPS address, so deploy first or use a tunnel.

## Make it yours

| What | Where |
|---|---|
| Clinic name, "clinician"/"patient" wording, share message | `src/config.ts` |
| Colors | `--accent` and friends at the top of `src/styles.css` |
| Screens and layout | `src/App.tsx` |
| Call logic (join, mute, camera, screen share, chat) | `src/useVisit.ts` |

Or ask your AI coding tool. Ideas:
- "Use our clinic name *Sunrise Pediatrics* and our brand color #e8590c."
- "Add a waiting room: the clinician sees 'patient is waiting' and clicks Admit."
- "Add a pre-call check page that previews the camera and tests the microphone."
- "Show a visit timer while connected."

## How it works

- Each visit gets a random 128-bit ID in the URL hash (`/#Jww10MaIZAq6QGXQjOeR7A`). Browsers never send the hash part of a URL to web servers, and the SDK sends HipaaRTC only a one-way hash of it, so the link stays between the two people.
- `hipaartc` (npm) handles everything else: connecting the two browsers, a relay for strict networks like hospital Wi-Fi, reconnecting after network changes, and chat.
- Visits are for **two people**. A third person opening the link sees "This visit already has two people in it."

## Privacy and HIPAA

HipaaRTC is designed so video, audio and chat never reach its servers in readable form: they're encrypted and peer-to-peer. It stores no call content and keeps only anonymous usage counts. Peer-to-peer HipaaRTC is designed as a transmission-only conduit under HIPAA, so it doesn't automatically require a BAA ([details](https://hipaartc.com/security#hipaa)).

Whether *your* app is HIPAA compliant depends on everything else you add (logins, scheduling, notes, storage) and on your agreements with vendors. This starter doesn't store patient information. If you add features that do, get compliance advice.

## License

MIT
