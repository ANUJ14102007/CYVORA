# Known issues

- Public CYVORA deployment protection and prior asset publication approval remain external blockers from the previous turn; this development batch does not resolve them.
- Physical microphone, Hindi/Hinglish accuracy, echo cancellation effectiveness and Vega 3 performance require real-device tests.
- New Voice workspace does local input analysis only. Speech recognition, AI speech, memory and voice actions are later batches, not finished features.
- Amplitude detection can classify background noise as sound. It does not claim semantic voice activity detection.
- The Cloud CISA feed can fail to connect; the existing app correctly labels bundled snapshot fallback. No live feed availability claim is made from local tests.
- No Supabase credentials were pulled into local files; database functionality was not tested here.
- Baseline headless canvas rendering is below the 60 FPS target. Offscreen suspension saves work but is not proof of target-hardware FPS.
