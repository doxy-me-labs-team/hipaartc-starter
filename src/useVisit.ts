import { useCallback, useEffect, useRef, useState } from 'react';
import { joinRoom, type Call, type CallState } from 'hipaartc';
import { config } from './config';

export type ChatMessage = { from: 'me' | 'them'; text: string; at: number };

/**
 * All the video-call logic in one hook. Attach the returned refs to <video>
 * elements, call join(), and render from the returned state.
 */
export function useVisit(roomId: string) {
  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const callRef = useRef<Call | null>(null);

  const [state, setState] = useState<CallState | 'idle'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const join = useCallback(async () => {
    setError(null);
    setState('joining');
    try {
      const call = await joinRoom(roomId, {
        localVideo: localVideo.current,
        remoteVideo: remoteVideo.current,
        server: config.server,
      });
      callRef.current = call;
      setMicOn(true);
      setCamOn(true);
      call.on('state', setState);
      call.on('screen-share', setSharing);
      call.on('message', (text) => setMessages((m) => [...m, { from: 'them', text, at: Date.now() }]));
      call.on('error', (e) => {
        if (e.code === 'room_full') setError('This visit already has two people in it.');
      });
    } catch (e) {
      setState('idle');
      const err = e as Error;
      setError(
        err.name === 'NotAllowedError'
          ? 'Camera or microphone access was blocked. Allow it in your browser’s address bar, then try again.'
          : err.name === 'NotFoundError'
            ? 'No camera or microphone was found on this device.'
            : err.message,
      );
    }
  }, [roomId]);

  const leave = useCallback(() => {
    callRef.current?.leave();
    callRef.current = null;
    setState('ended');
  }, []);

  // Hang up if the component unmounts (e.g. navigating away).
  useEffect(() => () => callRef.current?.leave(), []);

  return {
    localVideo,
    remoteVideo,
    state,
    error,
    micOn,
    camOn,
    sharing,
    messages,
    join,
    leave,
    toggleMic: () => {
      callRef.current?.setMicEnabled(!micOn);
      setMicOn(!micOn);
    },
    toggleCam: () => {
      callRef.current?.setCameraEnabled(!camOn);
      setCamOn(!camOn);
    },
    toggleScreen: () => {
      const call = callRef.current;
      if (!call) return;
      (sharing ? call.stopScreenShare() : call.shareScreen()).catch(() => {});
    },
    send: (text: string) => {
      if (!callRef.current?.sendMessage(text)) return false;
      setMessages((m) => [...m, { from: 'me', text, at: Date.now() }]);
      return true;
    },
  };
}
