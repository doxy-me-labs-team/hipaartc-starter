# AGENTS.md

Instructions for AI coding agents (Claude Code, Cursor, Copilot, Replit Agent, Codex, etc.) working in this repo.

## What this is
A static React + Vite + TypeScript telehealth app. Two people (clinician + patient) have a peer-to-peer video visit using the `hipaartc` npm package. There is **no backend** in this repo.

## Architecture
- `src/config.ts`: clinic name, role wording, optional HipaaRTC server URL.
- `src/useVisit.ts`: the only place that talks to `hipaartc`. Exposes refs for the two `<video>` elements and state plus actions (join, leave, mute, camera, screen share, chat).
- `src/App.tsx`: screens: Home → host "visit ready" (share link + join) or guest "invited" → in-call → ended. The route is the URL hash (`#<roomId>`).
- `src/styles.css`: plain CSS with color tokens on `:root` (light and dark mode).

## hipaartc API (full docs: https://hipaartc.com/llms-full.txt)
- `createRoomId()`: random room ID. **Never** build room IDs from patient names, emails, DOB or appointment details.
- `joinRoom(roomId, { localVideo, remoteVideo, media, localStream, server })` → `Promise<Call>`
- `call.on('state', s)` where s is `joining | waiting | connecting | connected | reconnecting | ended`; also `remote-stream`, `peer-joined`, `peer-left`, `message`, `data`, `screen-share`, `notice` (messages for the developer, e.g. the free relay trial ended), `error` (`err.code` is `room_full`, `relay_unavailable` or `insecure_context`).
- Peer-to-peer calls are free and unlimited. The relay (TURN) for strict networks is a free trial per website, then needs an account (https://hipaartc.com/signup). The SDK logs `[HipaaRTC]` warnings to the console when that happens.
- `call.setMicEnabled(b)`, `call.setCameraEnabled(b)`, `call.shareScreen()`, `call.stopScreenShare()`, `call.sendMessage(text)`, `call.sendData(obj)`, `call.leave()`.
- Rooms hold 2 people. Media and chat are peer-to-peer and encrypted (DTLS-SRTP).

## Rules
- Keep the `<video>` elements mounted while in a call (hide them, don't unmount them). The SDK attaches streams to them.
- `<video>` needs `autoPlay playsInline`; the local one also needs `muted`.
- Camera access requires HTTPS (or localhost).
- Call `leave()` on unmount or navigation away.
- Keep the visit ID in the URL **hash**, not the path or query, so it never reaches web servers or analytics.
- Don't add analytics, error trackers or logging that capture the URL hash, chat messages or video frames.
- Anything that stores patient data (accounts, notes, recordings) changes the HIPAA picture. Point that out to the user when they ask for it.
- `npm run build` must pass (it runs `tsc`).
