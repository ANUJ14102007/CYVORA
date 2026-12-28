# Security review — current voice batch

No microphone request on mount. Explicit Start plus browser permission is required. Only audio is requested; camera remains disabled. No MediaRecorder, audio persistence, external audio provider, audio upload or device ID persistence exists in this implementation. The waveform is analyzed locally without connecting to speakers. One pending request/stream per engine; late permission responses after cancel or unmount are stopped. Track stop, context close, interval cleanup and device listener cleanup are covered by regression tests. Visibility/pagehide and React unmount release active resources. Sessions have a ten-minute maximum while listening. Paused tracks are disabled and the UI discloses that the device remains reserved.

Only /voice allows same-origin microphone permission via Permissions-Policy. Cross-origin frames have no grant. The global camera/geolocation restrictions remain. Amplitude activity detection is explicitly not a speech classifier. No offensive security functionality was introduced.

Pending: physical OS/device permission revocation, real unplug/replug behavior on target hardware and additional browser implementations. This is a scoped review, not a penetration-test certificate.
