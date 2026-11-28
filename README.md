<<<<<<< HEAD
# ResQBox OS — Disaster-Ready Offline Intranet in a Box

A modern Next.js + React local web platform designed for a **Raspberry Pi portable offline information server**. When disasters or connectivity failures occur, citizens connect to the Raspberry Pi Wi-Fi hotspot (`ResQBox-Emergency-5G`) and access preloaded **Emergency, Healthcare, Agricultural, and Educational** resources completely offline.

## Quick Start in VS Code

1. Open this folder (`disaster-intranet-box`) in **VS Code**.
2. Open the integrated terminal (`Ctrl + ~`) and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Viva Demo Credentials

On `/login`, you can click the **1-Click Demo Buttons** or sign in manually:
- **Field Responder (Admin):** `responder@resqbox.local` / `resq1234`
- **Citizen:** `citizen@resqbox.local` / `citizen123`
- You can also register new accounts on `/register`; accounts and SOS tickets persist locally in `data/runtime-state.json`.

## Key Modules Implemented

- **Captive Portal Landing (`/`)**: Live Raspberry Pi node telemetry preview, 4 offline knowledge pillars, and system architecture overview (`hostapd` -> `dnsmasq` -> `Next.js Edge`).
- **Authentication (`/login`, `/register`)**: Local scrypt password hashing + HMAC-signed session cookies (`src/app/api/auth/*`).
- **Command Overview (`/dashboard`)**: Live KPI stats, Recharts traffic & storage charts, Solar Eco Mode toggle, and real-time event feed.
- **Emergency & SOS (`/dashboard/emergency`)**: Submit local SOS distress beacons, filter/dispatch/resolve tickets, manage relief shelter occupancy, and view disaster SOPs.
- **Healthcare & First Aid (`/dashboard/healthcare`)**: Interactive offline symptom triage assistant, medical camp supply & cold-chain tracker, and WHO trauma manuals.
- **Agricultural Advisory (`/dashboard/agriculture`)**: Post-disaster crop rescue planner, organic pest IPM recipes, and livestock manuals.
- **Education & Quizzes (`/dashboard/education`)**: Offline Kiwix/NCERT study modules and a self-grading interactive mastery quiz.
- **Pi Node Telemetry (`/dashboard/system`)**: Live hardware stats, citizen load simulator, and captive-portal emergency alert banner publisher.
=======
# disaster-intranet-box-project
>>>>>>> 21ff7fa3ecab9cf09ef9bcdc8802ca5223463831
