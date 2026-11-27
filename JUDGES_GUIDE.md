# 🛡️ ScamQuest — Next-Gen Adaptive Cyber-Defense Simulator
### *Submission for Adaption AI Hackathon / Builderthon*

> **Interactive, Real-Time Adaptive Cyber-Fraud Training Platform Powered by Adaption AI & Cognitive Bayesian Knowledge Tracing (CBKT)**

---

## 🚀 Quick Start (Zero-Setup Execution)

ScamQuest has **zero external pip dependencies** and runs out-of-the-box on standard Python 3.8+:

### Option A: Windows One-Click (Recommended)
Double-click **`start_server.bat`** (or right-click **`start_server.ps1`** $\rightarrow$ *Run with PowerShell*).  
*This automatically launches the production server and opens your browser at `http://127.0.0.1:8080`.*

### Option B: Terminal Command
```bash
python server.py
```
Open **`http://127.0.0.1:8080`** in Chrome, Edge, Safari, or Firefox.

---

## 🔑 Pre-Seeded Evaluator Accounts (One-Click Sign-In)

On the **Profile** page (`/profile`), click either of the pre-seeded evaluation cards for instant access:

| Operative Role | Username / Call-Sign | PIN / Password | Initial Telemetry State | Certificate Status |
| :--- | :--- | :--- | :--- | :--- |
| **Senior Evaluator** | `NSOC_Evaluator` | `1930` *(or `CyberShield#2026`)* | Level 5 • 450 XP • 5 Missions Done • 5 Badges | **UNLOCKED** (ID: `SQ-2026-8801`) |
| **Fresh Operative** | `Investigator_Zero` | `1930` *(or `Investigate#2026`)* | Level 0 • 0 XP • Baseline Calibration Profile | **LOCKED** *(Unlocks at Level 5)* |

*You can also register any new custom username and PIN on the fly.*

---

## 🧠 Adaption AI Architecture & Core Innovations

### 1. The Dual-Layer Adaptive Learning Engine (`adaption_engine.py` & `adaptiveEngine.js`)
Traditional scam awareness quizzes are static and predictable. ScamQuest implements real-time cognitive adaptation:
- **Phase 1: Diagnostic Calibration (Missions 1–4)**: Observes response speed, evidence discovery patterns, and baseline vulnerability across distinct scam domains.
- **Phase 2: Dynamic Adaptation (Missions 5+)**: 
  - Continuously recalculates user **Elo rating** against scenario threat difficulty.
  - Detects **Psychological Manipulation Vector Vulnerabilities** (Urgency, Authority Coercion, Greed/Unrealistic Returns, Inversion Confusion, Impersonation).
  - Automatically shifts challenge difficulty and scenario formats (MCQ, Spoofed UI, Interactive Pilot, Verification Drill) to match the user's **Zone of Proximal Development (ZPD)**.
  - Drops difficulty and provides diagnostic cognitive hints if the user enters a mistake streak; elevates challenge and introduces multi-stage deception when on a winning streak.

### 2. 135 Forensic Scenarios (100 Adaption-enhanced + 35 hand-added) (`scenarios_clean.json` & `adaption_dataset.csv`)
Built from real Indian and global cyber-fraud typologies:
- UPI Collect & QR Deception (Money transfer inversion confusion)
- Digital Arrest & Fake Law Enforcement Video Coercion (CBI/ED/Police)
- Malicious Android APK Trojans & SMS Forwarding (Part-time job & courier scams)
- High-Yield VIP Investment & Telegram Task Schemes
- Biometric & Aadhaar/PAN Credential Harvesting

### 3. Interactive Forensic Simulation Mockup
- Live smartphone simulation showing caller screens, SMS notifications, and malicious bank alerts.
- Interactive evidence extraction: Tap suspicious VPAs, forged headers, and deceptive URLs to extract forensic indicators before making tactical choices.

### 4. Digital Credentialing & Registry
- Aligned with national cyber-safety guidance (1930 / NPCI / I4C awareness); this is a training participation certificate, not an official government credential.
- Each certificate receives a unique verification ID (e.g. `SQ-2026-8801`) stored in the SQLite central registry.
- Supports high-resolution certificate rendering, PNG export, and real-time verification lookup.

### 5. Multi-Sensory Command Center Experience
- Authentic cyber-ambient electronic background track at non-intrusive command-center volume.
- Sound effect telemetry (clue discovery chimes, keypad alerts, victory fanfare) toggleable from the responsive drawer.
- Full Arctic Cyber Light and Crimson Dark mode support.

---

## 📁 Project Directory Index & File Manifest

All essential files required for evaluation:

```
ScamQuest_Judge_Package/
├── index.html              # Main Landing Portal: Live defense counter, quick launch, feature showcase
├── missions.html           # Flagship Mission Control: 135-scenario adaptive training simulation engine
├── profile.html            # Operative Dossier: Authentication, evaluator cards, certificate generator
├── progress.html           # Cognitive Radar: Real-time CBKT telemetry, category mastery radar chart
├── safety.html             # National Cyber Safety Guide: Golden rules, emergency helpline 1930 protocol
├── catalog.html            # Threat Taxonomy: Full 135-scenario catalog with vector breakdown
├── library.html            # Cyber-Fraud Intelligence Library
│
├── server.py               # Full-Stack Backend: REST API, session auth, certificate verification, SQLite
├── adaption_engine.py      # Core Adaption AI Engine: CBKT knowledge tracing, Elo rating, vector analysis
├── scenarios_clean.json    # Complete structured dataset of 135 cyber-fraud scenarios
├── adaption_dataset.csv    # Adaption AI threat intelligence training dataset
├── scamquest.db            # SQLite database with pre-seeded evaluator accounts and registry
│
├── shared_nav.js           # Unified navigation, drawer menu, audio controller, badge modal system
├── cyber_theme.css         # Universal responsive cyber design system (Dark & Light mode)
├── adaptiveEngine.js       # Client-side adaptive selector & state management
├── adaptiveConfig.js       # Adaptive thresholds & category weight configurations
├── three_fallback.js       # Fallback 3D/canvas visualizer for older browser engines
│
├── start_server.bat        # Windows one-click launcher
├── start_server.ps1        # PowerShell launcher
├── README.md               # Quick overview documentation
├── JUDGES_GUIDE.md         # Comprehensive judges evaluation walkthrough (this file)
│
└── assets/                 # Production multimedia assets
    ├── cyber_ambient_track.mp3   # Authentic command-center background soundtrack
    ├── certificate_base.png      # High-res authentic certificate template
    ├── certificate_template.png  # Secondary certificate template
    └── badges/                   # 9 Forensic Milestone Badge Graphics
        ├── badge_1st.png   # First Case Accomplished
        ├── badge_eye.png   # Sharp Eye (Evidence Hunter)
        ├── badge_str.png   # Streak Master (Consecutive Wins)
        ├── badge_upi.png   # UPI Defense Shield
        ├── badge_leo.png   # Law Enforcement Coercion Repelled
        ├── badge_kyc.png   # Credential Harvesting Guard
        ├── badge_trj.png   # Trojan & APK Neutralizer
        ├── badge_esc.png   # Sunk-Cost Trap Escaped
        └── badge_cmd.png   # Cyber Commander Mastery (Level 5)
```

---

## 🧪 Recommended 5-Minute Judging Walkthrough

1. **Start Server**: Double-click `start_server.bat` $\rightarrow$ browser opens at `http://127.0.0.1:8080`.
2. **Examine Senior Evaluator (`/profile`)**:
   - Click the **SENIOR EVALUATOR** card (`NSOC_Evaluator`).
   - Observe Level 5 status, 5 completed missions, and the unlocked **Official Certificate of Participation**.
   - Click **View Official Certificate** to inspect the authentic credential (`SQ-2026-8801`).
   - Click any badge in the **Investigator Badges** grid to view forensic criteria, knowledge gained, and date achieved.
3. **Examine Fresh Operative (`/profile`)**:
   - Log out and click **FRESH OPERATIVE** (`Investigator_Zero`).
   - Note the baseline state: Level 0, 0 XP, certificate locked with clear progress requirements.
4. **Experience the Adaptive Engine (`/missions`)**:
   - Start Mission 1.
   - Click interactive clues on the smartphone mockup to extract forensic evidence.
   - Submit answers and watch the **Adaption AI Engine HUD** adapt in real-time. Notice how consecutive correct or incorrect decisions trigger difficulty and format calibration.
5. **Inspect the Cognitive Radar (`/progress`)**:
   - View category mastery telemetry, threat vector resilience scores, and real-time defense radar.
6. **Test Theme & Audio Toggle**:
   - Click the gear/settings icon in the top header or sidebar drawer to toggle between **Dark Cyber** and **Arctic Light** modes, and adjust ambient background audio.

---
*Built with passion for the Adaption AI Builderthon to empower citizens and defense operatives against modern cyber deception.*
