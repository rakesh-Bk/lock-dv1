# Software Process Model — Lock'd

## 1. Selected Model: Incremental Agile (Scrum)
Lock'd follows an **Incremental Agile (Scrum)** process model organized into four iterative phases/sprints. Each increment delivers a testable vertical slice of the client-side application before introducing higher-complexity computer vision and multi-stage game chaining.

## 2. Justification Over Waterfall / V-Model
1. **Computer Vision Threshold Uncertainty:** Hand landmark detection accuracy varies significantly across ambient room lighting, webcam quality, and children's hand sizes. Thresholds (such as the `25px` pinch distance and `30px` snap radius) require empirical tuning after each build rather than rigid upfront specification.
2. **Risk Isolation via Mock Decoupling:** By building the Express static wrapper, YouTube IFrame API controller, and `isLocked` state machine in Increment 1 using `mockVision.js` ("Cheat Menu"), playback locking and anti-bypass guards are verified independently before integrating TensorFlow.js in Increment 2.
3. **Iterative Mini-Game Expansion:** Adding *Math Fingers*, *Shape Shifter* (`shapeMatch.js`), and *Target Shooter* (`targetShooter.js`) sequentially via a standardized plugin contract (`start`, `stop`, `evaluate`, `draw`) allows usability feedback after each game without rewriting core playback logic.

## 3. Four-Increment Delivery Roadmap
| Increment | Focus Area | Key Artifacts & Modules | Verification Gate |
| :--- | :--- | :--- | :--- |
| **Increment 1** | Web Infrastructure & Mock State | `server/app.js`, `index.html`, `gameLogic.js`, `youtubeCtrl.js`, `mockVision.js` | Verify `lockVideo()`, `unlockVideo()`, and `onStateChange` anti-bypass pause guard via Cheat Menu. |
| **Increment 2** | On-Device ML & Gesture Math | `vision.js`, TF.js WebGL + MediaPipe Hands (`320×240` mirrored canvas), *Math Fingers* | Verify 10–30 FPS webcam loop, 21-keypoint extraction, and zero network egress. |
| **Increment 3** | Shape Match Plugin Architecture | `shapeMatch.js` decoupled plugin interface (`pinchDistance < 25px`, `30px` snap radius) | Verify smooth drag-and-drop snapping on mirrored coordinates across 3 shapes. |
| **Increment 4** | Sequential Pipeline & Parent Settings | `targetShooter.js`, Stage 1 $\rightarrow$ Stage 2 $\rightarrow$ Unlock chain, SHA-256 PIN `localStorage` dashboard | Verify end-to-end sequential unlock, webcam track release, and PIN lockout security. |
