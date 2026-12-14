import { useEffect, useState } from 'react';
import { createRoomId } from 'hipaartc';
import QRCode from 'qrcode';
import { config } from './config';
import { useVisit } from './useVisit';

// The visit ID lives in the URL hash (#abc123…). Browsers never send the hash
// to any server, so the visit link stays between the two people.
const HOST_KEY = 'visit-host';

function readRoute() {
  const roomId = location.hash.slice(1);
  let isHost = false;
  try {
    isHost = !!roomId && sessionStorage.getItem(HOST_KEY) === roomId;
  } catch {}
  return { roomId, isHost };
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const startVisit = () => {
    const roomId = createRoomId();
    try {
      sessionStorage.setItem(HOST_KEY, roomId);
    } catch {}
    location.hash = roomId;
  };

  return (
    <main>
      <header>
        <span className="logo">🩺 {config.clinicName}</span>
        <span className="tag">Private video visits</span>
      </header>
      {route.roomId ? (
        <Visit key={route.roomId} roomId={route.roomId} isHost={route.isHost} onNew={startVisit} />
      ) : (
        <Home onStart={startVisit} />
      )}
      <footer>
        Encrypted peer-to-peer video powered by <a href="https://hipaartc.com">HipaaRTC</a>
      </footer>
    </main>
  );
}

function Home({ onStart }: { onStart: () => void }) {
  return (
    <section className="card hero">
      <h1>Start a video visit</h1>
      <p className="lead">
        Create a private visit link, send it to your {config.guestRole}, and meet face to face. They don’t need an
        account or an app.
      </p>
      <button className="primary big" onClick={onStart}>
        Start a visit
      </button>
    </section>
  );
}

function Visit({ roomId, isHost, onNew }: { roomId: string; isHost: boolean; onNew: () => void }) {
  const v = useVisit(roomId);
  const link = location.href;
  const inCall = v.state !== 'idle' && v.state !== 'ended';

  return (
    <>
      {!inCall && v.state !== 'ended' && (
        <section className="card">
          {isHost ? (
            <>
              <h1>Your visit is ready</h1>
              <p className="lead">Send the link to your {config.guestRole}, then join.</p>
              <ol className="steps">
                <li>
                  <h2>Send this link</h2>
                  <ShareLink link={link} showQr />
                  <p className="hint">Anyone with the link can join, so only send it to your {config.guestRole}.</p>
                </li>
                <li>
                  <h2>Join the visit</h2>
                  <JoinButton onJoin={v.join} busy={v.state === 'joining'} />
                </li>
              </ol>
            </>
          ) : (
            <>
              <h1>You’ve been invited to a video visit</h1>
              <p className="lead">No account or download needed. Your video goes directly to your {config.hostRole}.</p>
              <JoinButton onJoin={v.join} busy={v.state === 'joining'} />
            </>
          )}
          {v.error && <p className="error">{v.error}</p>}
        </section>
      )}

      {v.state === 'ended' && (
        <section className="card">
          <h1>You left the visit</h1>
          <p className="lead">You can rejoin with the same link.</p>
          <div className="row">
            <button className="primary big" onClick={v.join}>
              Rejoin
            </button>
            {isHost && <button onClick={onNew}>Start a new visit</button>}
          </div>
        </section>
      )}

      {/* Video elements stay mounted so the SDK can attach streams to them. */}
      <section className="call" hidden={!inCall}>
        <div className="stage">
          <video ref={v.remoteVideo} className="them" autoPlay playsInline />
          {v.state !== 'connected' && v.state !== 'connecting' && (
            <div className="overlay">
              <div className="box">
                <div className="title">{v.state === 'reconnecting' ? 'Reconnecting…' : 'Waiting for the other person to join…'}</div>
                {v.state !== 'reconnecting' && <ShareLink link={link} />}
              </div>
            </div>
          )}
          <div className="pill">
            <span className={'dot' + (v.state === 'connected' ? ' ok' : '')} />
            {LABELS[v.state] ?? v.state}
          </div>
          <video ref={v.localVideo} className="me" autoPlay playsInline muted />
        </div>
        <div className="controls">
          <button onClick={v.toggleMic}>{v.micOn ? '🎙️ Mute' : '🔇 Unmute'}</button>
          <button onClick={v.toggleCam}>{v.camOn ? '📷 Camera off' : '📷 Camera on'}</button>
          {'getDisplayMedia' in (navigator.mediaDevices ?? {}) && (
            <button onClick={v.toggleScreen}>{v.sharing ? '🖥️ Stop sharing' : '🖥️ Share screen'}</button>
          )}
          <button className="danger" onClick={v.leave}>
            Leave
          </button>
        </div>
        <Chat messages={v.messages} onSend={v.send} />
      </section>
    </>
  );
}

const LABELS: Record<string, string> = {
  joining: 'Joining…',
  waiting: 'Waiting for the other person',
  connecting: 'Connecting…',
  connected: 'Connected',
  reconnecting: 'Reconnecting…',
};

function JoinButton({ onJoin, busy }: { onJoin: () => void; busy: boolean }) {
  return (
    <>
      <button className="primary big" onClick={onJoin} disabled={busy}>
        {busy ? 'Starting camera…' : 'Join with camera & mic'}
      </button>
      <p className="hint">Your browser will ask to use your camera and microphone.</p>
    </>
  );
}

function ShareLink({ link, showQr }: { link: string; showQr?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState<string>();
  useEffect(() => {
    if (showQr) QRCode.toDataURL(link, { width: 256, margin: 1 }).then(setQr, () => {});
  }, [link, showQr]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const canShare = typeof navigator.share === 'function';

  return (
    <div className="share">
      <div>
        <div className="linkrow">
          <input className="link" readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Visit link" />
          <button className={'primary' + (copied ? ' copied' : '')} onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy link'}
          </button>
          {canShare && (
            <button onClick={() => navigator.share({ title: 'Video visit', text: config.shareMessage, url: link }).catch(() => {})}>
              Share…
            </button>
          )}
        </div>
      </div>
      {showQr && qr && (
        <figure className="qr">
          <img src={qr} alt="QR code for the visit link" width={128} height={128} />
          <figcaption>Or scan to join from a phone</figcaption>
        </figure>
      )}
    </div>
  );
}

function Chat({ messages, onSend }: { messages: { from: string; text: string; at: number }[]; onSend: (t: string) => boolean }) {
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  return (
    <div className="chat">
      <div className="log" aria-live="polite">
        {messages.map((m) => (
          <div key={m.at + m.text} className={m.from === 'me' ? 'mine' : 'theirs'}>
            <b>{m.from === 'me' ? 'You' : 'Them'}:</b> {m.text}
          </div>
        ))}
        {note && <div className="mine">{note}</div>}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = text.trim();
          if (!t) return;
          if (onSend(t)) {
            setText('');
            setNote('');
          } else setNote('Not sent: the other person isn’t connected yet.');
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message (sent directly, encrypted)" />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
