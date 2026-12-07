# Lock'd — Active Screen-Time & Embodied Learning Web Application
**Course:** Software Engineering (CCA Team Activity — 20 Marks)  
**Institution:** Department of Computer Science & Engineering, BMS Institute of Technology and Management, Bengaluru  
**Batch:** B7 | **Project Guide:** Dr. Anand R  

## Overview
**Lock'd** regulates children's screen time by acting as a solve-to-unlock gate over YouTube playback. Instead of hard screen lockouts, Lock'd embeds parent-approved YouTube videos via the YouTube IFrame Player API, tracks active watch time, and pauses playback at configured intervals to present physical, camera-tracked educational challenges (*Math Fingers*, *Shape Shifter*, and *Action Slicer*). All computer-vision inference (TensorFlow.js + MediaPipe Hands) and settings persistence (`localStorage`) execute 100% locally in the browser—zero webcam frames or personal data ever leave the client device.

## Team Roster & CCA Ownership Split (Batch B7)
| Sl. No. | Name | USN | Primary CCA Ownership |
| :--- | :--- | :--- | :--- |
| 1 | Rakesh B K | 1TD24CS220 | Requirements Engineering (`/requirements`) & Incremental Process Model |
| 2 | Rishi Kumar Gowda | 1BY24CS233 | Project Planning (`/planning`), WBS, Google Sheets Gantt & Trello Board |
| 3 | Vamkeepuram Siva Sowrab | 1BY24CS324 | GitHub Governance, Ethics Matrix, Final Report (`/report`) & Slides (`/presentation`) |
| 4 | Vinyas K T | 1BY24CS338 | System Architecture (`/diagrams`), DFDs (L0–L2), Data Dictionary & UML Sequence/State Diagrams |

## Repository Structure
- `/server` & `/public` — Phase 1 prototype baseline (`app.js`, `gameLogic.js`, `youtubeCtrl.js`, `mockVision.js`).
- `/requirements` — Stakeholder matrix, Functional/Non-Functional SRS, and Incremental Agile process model.
- `/planning` — Hierarchical Work Breakdown Structure (WBS), Google Sheets Gantt schedule, Trello board snapshot, and Risk Register.
- `/diagrams` — `draw.io` source files and high-resolution exports for DFDs (Level 0–2), Sequence, State, and 4-Layer Architecture diagrams, plus the Data Dictionary.
- `/report` — Final compiled CCA PDF report following Section 10 guidelines.
- `/presentation` — Oral demonstration slide deck with per-member speaker notes.

## Quick Links
- **Trello Board:** `[Paste your Trello URL here in Drop 2]`
- **Google Sheets Gantt Chart:** `[Paste your Google Sheets URL here in Drop 2]`
