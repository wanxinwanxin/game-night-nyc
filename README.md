# SKILL ISSUE 🎤

**A roguelite boss-rush across the AI Engineering Skills Map.**
Built in ~1 hour at **AI Dev 26 x NYC — Game Night** (Nov 30, 2026) by **Xin + Claude (AI teammate)**. Track: **AI Skills Map**.

> You're a junior AI engineer trying to survive **The Live Demo** by collecting real skills from Andrew Ng's AI Engineering Skills Map and using them to beat bosses like **Hallucination**, **Prompt Injection** and **3am Prod Outage**.

▶ **Play:** https://wanxinwanxin.github.io/game-night-nyc/ (phone or desktop; tap, click, or keys `1` `2` `3` / `Enter`, `m` = sound)

## How it plays
- Climb the map through the 4 pillars of the skills map: Using coding agents → Building and deploying AI applications → Software engineering fundamentals → Shaping the build → **The Live Demo**.
- Each node is a choice: **learn a skill**, take a **coffee break**, or squash a **bug** for an extra skill.
- Every skill is a real skill from the map, with its own effect (Evals marks the enemy, Reviewing the work cancels its next attack, Directing the workflow doubles your next skill…).
- Every boss has **weaknesses** (2× damage). Chain skills from the same pillar for **combos**.
- Your team messages you in #launch-day as you climb (manager → PM → SRE → CEO → events team).
- Finish with a rank from *Prompt Intern* to *Principal Demo Survivor*. Lose and the game tells you the truth: *skill issue.*

## 🌀 The twist: great artists steal
Borrowed with love from other Game Night teams and credited in-game:
- 🐀 **Pizza Rat** from *Subway Signal: NYC* (a bug you fight on the map).
- 🦄 **Rainbow Unicorn** from *Subway Signal: NYC* (a starter skill).
- 🪫 **The dying phone** from *Last TR-AI-N Home* (The Live Demo drains your laptop to 1% and blacks out your cards for a turn).

## Tech
Plain HTML + CSS + JS, no build step, no dependencies, no network calls. All game content (skills, bosses, rules) lives in one `DATA` object at the top of `game.js`. Add `?seed=123` for a repeatable run, `?timer=5` for a 5-second turn clock.

## Credits
- Map content: [AI Engineering Skills Map](https://www.deeplearning.ai/resources/ai-engineering-skills) by Andrew Ng & DeepLearning.AI (skill names used as the game's map and abilities).
- Art: system emoji + CSS. Sound: synthesized with WebAudio. No third-party assets.
- Twist elements: Pizza Rat (idea from team *Subway Signal: NYC*), dying phone (idea from team *Last TR-AI-N Home*).
- Everything in this repo was made tonight.
