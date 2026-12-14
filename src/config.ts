// Edit these to make the app yours. Colors live in src/styles.css (:root).
export const config = {
  /** Shown in the header and browser tab. */
  clinicName: 'Your Clinic',
  /** What the person starting the visit is called in the UI. */
  hostRole: 'clinician',
  /** What the person joining from a link is called in the UI. */
  guestRole: 'patient',
  /** Text pre-filled when the clinician shares the link from a phone. */
  shareMessage: 'Join your video visit:',
  /**
   * HipaaRTC server. Leave undefined to use the free hosted service at
   * https://hipaartc.com, or point it at your own deployment.
   */
  server: undefined as string | undefined,
};
