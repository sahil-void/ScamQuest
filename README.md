# 🛡️ ScamQuest — Adaptive Cyber-Fraud Awareness Game for India

ScamQuest is an interactive training game that teaches people in India to spot and stop scams: UPI and payment fraud, fake KYC messages, courier and customs scams, fake job offers, investment and crypto traps, and "digital arrest" calls.

Instead of giving every player the same quiz, ScamQuest **learns how each player behaves and adapts the missions to them in real time.**

> Built for **Nexus Spring of Code / CodeDia** with **Adaption** (Adaptive Data).

---

## 🔗 Quick links

| What | Link |
|---|---|
| 📊 Adaption dataset dashboard | https://recognizing-cyber-fraud-tactics-in-india.adaptionlabs.app |
| 🎥 Demo video | _add your YouTube link here_ |
| 📑 Presentation | _add link here (optional)_ |

---

## ✨ Features

- **135 realistic scenarios** (100 from the Adaption-built dataset + 35 hand-added, including genuine messages so players learn not to distrust everything).
- **Adaptive engine**
  - Phase 1 *Calibrating*: the first missions learn how the player plays.
  - Phase 2 *Dynamic Adaptation*: difficulty, topic and format change after every answer.
  - Wrong answers in a row lower difficulty and add a short explanation; fast, correct answers raise it.
  - Weak categories (for example UPI fraud) come back more often.
- **Forensic evidence log**: tap clues in the message or phone mockup before deciding.
- **Live Adaption AI panel**: shows the phase, difficulty tier, Elo, focus area and a plain-language reason for each adaptation.
- **Session analytics and progress radar** per category.
- **Levels, XP, badges and a participation certificate** (unlocks at Level 5).
- **Scam library** with all 135 scenarios, plus a safety guide with the 1930 helpline and cybercrime.gov.in.

---

## 🧠 How Adaption is used

| Part | What it does | Who provides it |
|---|---|---|
| **Adaptive Data** | The scenario dataset ("Recognizing cyber-fraud tactics in India": 100 rows, 56 columns, quality score 8.6, Grade B) was built and evaluated on Adaption. It supplies the scenario text, red-flag indicators and safer-response guidance used in the game. | **Adaption** |
| **Adaption-based dataset loading** | `adaption_engine.py` loads `adaption_dataset.csv` and indexes every scenario by category, difficulty and psychological pressure tactic. | This project |
| **Personalisation engine** | Cognitive Bayesian Knowledge Tracing (server) and an Elo-based question selector (browser) track correctness, speed, evidence inspected, streaks and weak categories, then choose the next mission. | This project |

An optional hook for the Adaption API is present (`ADAPTION_API_KEY` environment variable). It is **not required and not active** in this submission. The game runs fully offline using the local engine.

### Adaption evidence
Screenshots of the Adaption dashboard and the adaptation flow are in [`docs/`](docs/).

---

## 🚀 Run it (no installs needed)

Requirements: **Python 3.8 or newer**. Only Python's standard library is used.

**Windows**
1. Download or clone this repository and unzip it.
2. Double-click `start_server.bat`.
3. Open **http://127.0.0.1:8080** in your browser.

**Any system**
```bash
python server.py
# then open http://127.0.0.1:8080
```
To use another port: set the `PORT` environment variable before starting.

The database (`scamquest.db`) is created automatically the first time the server starts.

---

## 🔑 Judge accounts (created automatically)

| Account | Username | PIN | State |
|---|---|---|---|
| Senior Evaluator | `NSOC_Evaluator` | `1930` (or `CyberShield#2026`) | Level 5, completed flagship missions, certificate unlocked |
| Fresh Operative | `Investigator_Zero` | `1930` (or `Investigate#2026`) | Level 0, baseline calibration, certificate locked |

Open **/profile** and use the *Evaluation Quick Access* cards, or log in with the details above.

**Suggested 3-minute walkthrough**
1. Log in as `Investigator_Zero` and open **Missions**.
2. Answer 2–3 missions wrong, then watch the *Adaption AI Engine* panel lower the difficulty and explain why.
3. Answer a few quickly and correctly: difficulty rises.
4. Open **Session Analytics** and **Progress**.
5. Log in as `NSOC_Evaluator` and open the certificate.

See [`JUDGES_GUIDE.md`](JUDGES_GUIDE.md) for the architecture walkthrough.

---

## 🗂️ Project structure

```
server.py              Local web server, SQLite database, auth and API endpoints
adaption_engine.py     Dataset loader, Bayesian knowledge tracing, recommender
adaptiveEngine.js      In-browser adaptive question selection (Elo, phases)
adaptiveConfig.js      All adaptation thresholds in one place
missions.html          Main game
catalog.html / library.html   Scam library (135 scenarios)
profile.html / progress.html / safety.html / index.html
scenarios_clean.json   The 135 scenarios
adaption_dataset.csv   Adaption-enhanced dataset export
assets/                Images, badges, certificate templates, audio
```

**Tech stack:** Python (standard library), SQLite, HTML, CSS and JavaScript. No external services are required.

---

## ⚠️ Notes

- ScamQuest is an educational simulation. All scam messages are fictional examples; any phone numbers, links and emails in them are fake.
- The participation certificate is a training certificate. It is not an official government or court credential.
- If you ever suspect a real fraud in India, call **1930** or report at **https://cybercrime.gov.in**.

---

## 🗺️ Roadmap

- Hindi and Punjabi scenarios (the language tabs are placeholders for now).
- Live personalised coaching text using the Adaption API.
- More scenario types to raise dataset diversity.

---

Made by **Sahil** · Nexus Spring of Code / CodeDia
