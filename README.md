# OfferShield AI - n8n Backend Workflow Setup Guide

This folder contains the backend workflow configuration and mock data for testing the **OfferShield AI - Fake Internship Offer Detector**.

## Included Files
- `OfferShield_n8n_workflow.json`: The complete n8n workflow configuration file.
- `rule_engine.js`: The Javascript rule engine logic (for reference and local testing).
- `mock-data/`: Folder containing sample text and PDF files:
  - `safe_email.txt`: Legitimate internship offer email text.
  - `fake_email.txt`: Scam internship offer email text demanding payment.
  - `safe_offer.pdf`: PDF version of a legitimate offer letter.
  - `fake_offer.pdf`: PDF version of a scam offer letter.

---

## Steps to Setup the Backend in n8n

### 1. Start n8n
If n8n is not already running on your system, start it by running:
```bash
n8n start
```
By default, n8n will be available at `http://localhost:5678`.

### 2. Import the Workflow
1. Open your browser and navigate to the n8n interface (usually `http://localhost:5678`).
2. Click on **Workflows** in the left sidebar.
3. Click **Add workflow** (or open an empty workflow).
4. Click on the three dots menu (**...**) in the top right corner.
5. Select **Import from file**.
6. Select the `OfferShield_n8n_workflow.json` file from this folder.
7. Click **Save** to save the imported workflow.

### 3. Configure the Gemini API Key
To analyze offers, the workflow needs a Gemini API Key from Google AI Studio.
There are two ways to supply the key:

#### Option A: Set Environment Variable (Recommended)
Before starting n8n, export the environment variable in your terminal:
```bash
export GEMINI_API_KEY="your_gemini_api_key_here"
n8n start
```
The workflow is configured to automatically pick up `GEMINI_API_KEY` from the environment.

#### Option B: Configure Directly in Node
1. Double-click the **Gemini Analysis** node (HTTP Request) in n8n.
2. In the **URL** field, replace `REPLACE_WITH_YOUR_GEMINI_API_KEY` at the end of the query string with your actual Gemini API Key:
   `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_ACTUAL_API_KEY`
3. Click **Close**.

### 4. Activate the Webhook
1. Click the **Active** toggle in the top-right corner of the n8n interface to activate the workflow.
2. When active, n8n will listen for requests at:
   - **Production URL**: `http://localhost:5678/webhook/offer-analyzer`
   - **Test/Development URL** (used when building/running manually): `http://localhost:5678/webhook-test/offer-analyzer`

---

## How to Test the Webhook

You can test the backend using the mock files inside the `mock-data` directory with `curl`.

### Test Case 1: Safe Offer (Text Paste)
```bash
curl -X POST http://localhost:5678/webhook-test/offer-analyzer \
  -H "Content-Type: application/json" \
  -d "{\"type\":\"text\",\"content\":\"$(cat mock-data/safe_email.txt | sed 's/"/\\"/g' | tr '\n' ' ')\"}"
```

### Test Case 2: Fake Offer (Text Paste)
```bash
curl -X POST http://localhost:5678/webhook-test/offer-analyzer \
  -H "Content-Type: application/json" \
  -d "{\"type\":\"text\",\"content\":\"$(cat mock-data/fake_email.txt | sed 's/"/\\"/g' | tr '\n' ' ')\"}"
```

### Test Case 3: Fake Offer PDF (Multipart Upload)
```bash
curl -X POST http://localhost:5678/webhook-test/offer-analyzer \
  -F "file=@mock-data/fake_offer.pdf"
```

### Test Case 4: Safe Offer PDF (Multipart Upload)
```bash
curl -X POST http://localhost:5678/webhook-test/offer-analyzer \
  -F "file=@mock-data/safe_offer.pdf"
```
# TeamXYZ
