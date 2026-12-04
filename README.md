# OccasionAI — AI/ML & NLP Occasion-Based Product Recommendation Engine

AI, ML, and NLP gift recommendation engine built with **Python, Scikit-learn (TF-IDF + Cosine Similarity), and FastAPI**, with a **React + TypeScript** UI for testing. Classifies occasion intent, prevents cross-occasion bleed, and ranks items with match scores and evidence.

---

## Problem Statement
- Title keyword search misses relevant gifts when the occasion name isn't in the title.
- Loose matching causes cross-occasion bleed (e.g., Valentine items in Corporate or Baby Shower results).
- Cold-start catalogs lack user click history.
- Unexplained lists hide why an item fits.

---

## Project Goal
- Keep occasion recommendations accurate (`Precision@5 = 1.00`) using an AI/ML & NLP occasion classifier and **6-stage gated TF-IDF recommender**.
- Run offline catalog enrichment (`preprocessing.py` → `data/enriched_products.json`) and local ranking with zero runtime LLM API cost.
- Show similarity scores and match evidence per item.

---

## Use Cases
- Personal: *Birthday, Wedding, Anniversary, Engagement, Housewarming, Baby Shower*
- Festive: *Diwali, Holi, Christmas*
- *Corporate Gifting* without personal/romantic overlap
- AI/ML & NLP cold-start ranking on product payloads (`product_id`, `vendor_id`, `vendor_category`, `vendor_category_desc`, `title`, `description`, `files`)

---

## Approach
1. **Enrichment (`data_loader.py`, `preprocessing.py`):** Cleans catalog fields and builds NLP text features in `data/enriched_products.json`.
2. **Occasion Classifier (`occasion_classifier.py`, `config.py`):** Maps queries/aliases to occasions with evidence and empty-state handling.
3. **6-Stage Gated TF-IDF Ranking (`recommender.py`):** Applies occasion gating rules with `TfidfVectorizer` and `cosine_similarity`.

---

## Tech Stack
- **AI / ML / NLP & Backend:** Python, FastAPI, Pydantic v2, Scikit-learn (`TfidfVectorizer`, `cosine_similarity`), Uvicorn
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Tests:** Pytest (`38` tests), Headless Chromium UI checks

---

## API & Frontend
- **FastAPI (`http://127.0.0.1:8000/docs`):** `GET /health` and occasion recommendation endpoint serving the AI/ML & NLP ranking pipeline with scores, evidence, category, snippet, and `files`.
- **React + TypeScript:** Calls the API (`VITE_API_URL`), shows results inline with Light/Dark mode and local images.

---

## Project Structure
```text
OccasionAI/
├── data/
│   ├── products.json
│   └── enriched_products.json
├── app/
│   ├── main.py
│   ├── config.py
│   ├── data_loader.py
│   ├── preprocessing.py
│   ├── occasion_classifier.py
│   ├── recommender.py
│   └── schemas.py
├── frontend/
│   ├── public/image/
│   └── src/
├── tests/
│   ├── test_classifier.py
│   ├── test_recommender.py
│   └── test_api.py
├── docs/
│   ├── DATASET_AUDIT.md
│   └── RECOMMENDATION_EVALUATION.md
├── screenshots/
│   ├── occasion-input-state.png
│   └── product-results-state.png
├── products.json
├── requirements.txt
├── .gitignore
└── README.md

## Local Setup & Run

### 1. Clone Repository

```bash
git clone https://github.com/kailashPatel1/ai-gift-recommender.git
cd ai-gift-recommender
```

### 2. Backend Setup

```bash
python -m venv .venv
```

**Windows:**
```bash
.venv\Scripts\activate
```

**macOS / Linux:**
```bash
source .venv/bin/activate
```

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

**Open:** http://localhost:5173

### Note

Designed, implemented, and tested by me using **Python, Scikit-learn, FastAPI, React, and TypeScript** for AI/ML and NLP-based recommendations.

Used **Gemini** occasionally for brainstorming and quick reference, alongside my own implementation, code review, and testing.
