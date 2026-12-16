# Al-Bayan Studio — Evidence-First Islamic Digital Knowledge Studio

An open-source, static Jekyll knowledge base hosted on GitHub Pages, dedicated to presenting Islamic rulings, authentic history, and the roots of scholarly disagreement (*Ikhtilaf*) grounded directly in the **Noble Quran** and **Sahih Sunnah** as understood by the *Salaf* and verifying scholars.

Built as a free, zero-cost *Sadaqah Jariyah* resource for students of knowledge (*Talab al-'Ilm*) and sincere seekers.

---

## Core Methodology (Manhaj)

1. **Primary Revelation First:** Every ruling opens with a clear conclusion (*Al-Khulasah*) supported by authentic texts (*Dalil*) from the Quran and *Sahih* / *Hasan* Hadith.
2. **Transparent Citations & Verification:** Every narration includes its exact collection, Hadith number, scholarly grading, and a direct verification link (e.g., Sunnah.com / Quran.com).
3. **Calm Analysis of *Ikhtilaf*:** Where valid differences exist among classical scholars, the historical and textual root cause (*Sabab al-Ikhtilaf*) is explained respectfully without sectarian bias.
4. **Progressive Disclosure:** Clear, readable prose comes first; full Arabic texts, narrator chains (*Isnad*), and deep scholarly notes stay neatly tucked inside expandable drawers.

---

## Repository Structure

* `_sunnah/` — Track 1: **Sunnah & Ibadah** (Proof-first worship guides)
* `_history/` — Track 2: **Authentic History** (Source-verified Seerah & Islamic civilization)
* `_ikhtilaf/` — Track 3: **Roots of Ikhtilaf** (Why scholars differed on secondary issues)
* `_projects/` — Track 4: **Deep-Dive Projects** (Multi-part thematic studies)
* `_glossary/` — **Concept Wiki** (Short plain-English guides that power hover/tap preview cards)
* `_includes/` — Reusable Liquid components (`dalil-box.html`, `compare-box.html`, `self-check.html`, `study-drawer.html`)
* `_layouts/` — Page templates (`default.html`, `lesson.html`, `glossary-item.html`)
* `assets/` — Global stylesheet (`css/style.css`) and client-side study engine (`js/studio.js`)
* `knowledge.json` & `glossary.json` — Auto-generated search, popup, and future AI grounding indexes

---

## How to Publish a New Lesson (Single-File Workflow)

1. Create a new `.md` file inside the matching track folder (for example, `_sunnah/02-wudu-step-by-step.md`).
2. Add the required front matter at the top:

```yaml
---
title: "Lesson Title"
order: 2
verdict: "Concise 2-sentence direct Sunnah conclusion."
primary_dalil: "Sahih al-Bukhari 159"
---
