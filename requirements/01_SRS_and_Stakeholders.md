# Software Requirements Specification (SRS) — Lock'd

## 1. Problem Context
Children frequently consume online video content passively for prolonged periods with minimal physical or cognitive engagement. Conventional parental controls rely on abrupt blocking or device lockouts, which feel punitive rather than constructive. **Lock'd** transforms viewing breaks into short, active, embodied learning challenges (*Math Fingers*, *Shape Shifter*, and *Action Slicer*) while keeping all webcam processing strictly on-device.

---

## 2. Stakeholder Analysis
| Stakeholder | Role | Goals & Expectations | Key Constraints & Concerns |
| :--- | :--- | :--- | :--- |
| **Child (Ages 5–12)** | Primary End User | Watch parent-approved YouTube videos; complete fun, responsive hand-gesture mini-games during breaks; receive clear visual/audio feedback. | Varying motor coordination; limited reading fluency; frustration if gesture detection has false negatives or lag. |
| **Parent / Guardian** | System Administrator | Curate permitted video IDs; configure break frequency, active challenges, and detection sensitivity; verify zero camera data leaves the laptop. | Needs simple, non-technical setup; requires PIN protection so the child cannot bypass locks or alter settings. |
| **Instructor / Evaluator (Dr. Anand R)** | Academic Reviewer | Evaluate software engineering methodology, balanced DFDs, traceability, privacy compliance, and equitable 4-member contribution evidence. | Adherence to Section 10 report guidelines and strict consistency between privacy claims and client-only storage. |

---

## 3. Functional Requirements (FR)
- **FR1 — Curated YouTube Embedding (`youtubeCtrl.js`):** The system shall embed parent-approved YouTube videos via the YouTube IFrame Player API with native player controls disabled (`controls: 0`) to prevent manual timeline scrubbing.
- **FR2 — Playback-Synchronized Watch Timer (`gameLogic.js`):** The system shall maintain an active watch timer that counts down exclusively while the player state is `PLAYING` (`YT.PlayerState.PLAYING`), pausing automatically during buffering or user pauses.
- **FR3 — Timed Lock & Anti-Bypass Guard (`gameLogic.js`, `youtubeCtrl.js`):** When the watch timer expires, the system shall invoke `lockVideo()` (`isLocked = true`), pause playback (`pauseVideo()`), display the full-screen puzzle overlay, and immediately force-pause the player if `onStateChange` reports `PLAYING` while `isLocked` is `true`.
- **FR4 — Local Webcam Capture & Hand Landmark Tracking (`vision.js`):** During active challenges, the browser shall request webcam access (`navigator.mediaDevices.getUserMedia`) and execute TensorFlow.js (`@tensorflow-models/hand-pose-detection` with MediaPipe Hands) locally on a mirrored `320×240` canvas to extract 21 3D hand keypoints.
- **FR5 — Sequential Multi-Game Challenge Engine (`shapeMatch.js`, `targetShooter.js`):** The system shall support modular mini-game plugins implementing a standard `start()`, `stop()`, `evaluate(keypoints)`, and `draw(ctx)` lifecycle:
  - *Math Fingers:* Count extended fingers (1–5) by comparing fingertip Y-coordinates against PIP/MCP knuckles.
  - *Shape Shifter (Stage 1):* Detect thumb–index pinch (`pinchDistance < 25px`), drag three shapes (`square`, `circle`, `triangle`), and snap them within a `30px` radius of their targets.
  - *Action Slicer / Target Shooter (Stage 2):* Detect directional swipes or pointing/aim poses to clear 10 on-screen targets in sequence.
- **FR6 — Playback Resumption & Camera Release (`gameLogic.js`, `vision.js`):** Once all active challenge stages succeed, the system shall stop all webcam `MediaStream` tracks (`track.stop()`), hide the puzzle overlay, reset the watch timer, and call `unlockVideo()` (`isLocked = false`, `playVideo()`).
- **FR7 — PIN-Protected Parent Dashboard (`localStorage`):** The system shall provide a Parent Dashboard secured by a salted SHA-256 PIN hash in browser `localStorage` to manage approved YouTube video IDs, interruption intervals, confidence thresholds, and an emergency Parent Override unlock.

---

## 4. Non-Functional Requirements (NFR)
- **NFR1 — Zero-Egress Privacy:** 0 bytes of raw webcam frames, facial imagery, or hand landmark telemetry shall be transmitted over the network or persisted to disk; all CV inference runs ephemerally in browser memory.
- **NFR2 — Client Frame Rate & Latency:** Gesture tracking shall sustain **10–30 FPS** ($\ge 15\text{ FPS}$ target) on standard entry-level laptop hardware (integrated GPU, 8 GB RAM) using a `320×240` input canvas, with gesture validation latency under **150 ms**.
- **NFR3 — Child-Friendly Usability & Accessibility:** Puzzle overlays shall use high-contrast visual outlines, $\ge 48\text{ px}$ interactive elements, audio cues, adjustable confidence thresholds, and a keyboard/pointer fallback mode for children with motor impairments.
- **NFR4 — Deterministic State Integrity:** Transitions across `LOCKED_INIT`, `CHALLENGE_STAGE1`, `CHALLENGE_STAGE2`, `VALIDATED`, `PLAYING`, and `PAUSED_INTERRUPT` shall be governed by a finite state machine to prevent race conditions or duplicate overlays.
- **NFR5 — Credential & Storage Security:** Parent PINs shall never be stored in plaintext; `localStorage` shall store only the salted SHA-256 hash, enforcing a 60-second cooldown after 3 consecutive failed PIN attempts.
