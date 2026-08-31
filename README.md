# Gemini Reflection Journal — Production Deployment Guide

A secure, full-stack reflection studio and AI brainstorming partner powered by **Google Cloud Run**, **Google Gemini Flash** (via `@google/genai`), **Firebase Authentication (Google Sign-In)**, and **Cloud Firestore**.

---

## 🏛️ Architecture & Threat Modeling

| Threat Zone | Implementation | Security & Isolation Countermeasure |
| :--- | :--- | :--- |
| **Authentication** | Firebase Auth (Google Sign-In) | Federated Google OAuth 2.0; zero custom password handling or credential storage in code. |
| **Database** | Cloud Firestore | Owner-bound security rules (`request.auth.uid == userId`) isolating private reflections under `/users/{userId}/entries/{entryId}`. |
| **AI Engine** | Gemini 3.6 Flash (`@google/genai`) | Server-side Express API proxy with resilient fallback ladder (`gemini-3.6-flash` → `gemini-3.1-flash-lite` → `gemini-flash-latest` → `gemini-3.7-flash`). |
| **Secret Management** | Google Cloud Secret Manager | API keys stored in Secret Manager, dynamically injected into Cloud Run at runtime; zero secrets exposed to client-side code. |
| **Compute & Serving** | Google Cloud Run | Single unified container running Node.js/Express backend with compiled React single-page application. |

---

## 📋 Prerequisites & Tooling

Before deploying, ensure you have:
1. Google Cloud SDK (`gcloud` CLI) installed and authenticated:
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```
2. Firebase CLI installed and authenticated:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
3. Set your target environment variables in your terminal:
   ```bash
   export PROJECT_ID="gen-ai-lab-507212"
   export PROJECT_NUMBER="$(gcloud projects describe ${PROJECT_ID} --format='value(projectNumber)')"
   export REGION="us-central1"
   export SERVICE_NAME="gemini-reflection-journal"
   ```

---

## 1. Enable Required Google Cloud APIs

Enable Cloud Run, Secret Manager, and Cloud Firestore APIs:

```bash
gcloud services enable \
  run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  --project="${PROJECT_ID}"
```

---

## 2. Configure Google Cloud Secret Manager

Store your Gemini API key in Secret Manager and grant the Cloud Run runtime service account access:

```bash
# 1. Create the secret in Secret Manager
gcloud secrets create GEMINI_API_KEY \
  --replication-policy="automatic" \
  --project="${PROJECT_ID}"

# 2. Add your Gemini API key as the latest secret version
echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY \
  --data-file=- \
  --project="${PROJECT_ID}"

# 3. Grant Cloud Run default compute service account access to read the secret
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor" \
  --project="${PROJECT_ID}"
```

---

## 3. Deploy Cloud Firestore Security Rules

Ensure your `firestore.rules` file enforces strict owner-bound data isolation:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User root document isolation
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // User interactions subcollection
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // User journal entries collection and nested subdocuments
    match /users/{userId}/entries/{entryId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      match /{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

Deploy the security rules using the Firebase CLI:

```bash
firebase deploy --only firestore:rules --project="${PROJECT_ID}"
```

---

## 4. Build & Deploy to Google Cloud Run

Deploy the full-stack container application to Cloud Run with Secret Manager integration and the mandatory campaign verification label:

```bash
# 1. Deploy the service to Cloud Run
gcloud run deploy ${SERVICE_NAME} \
  --source . \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --project="${PROJECT_ID}"

# 2. Apply the mandatory verification label
gcloud run services update ${SERVICE_NAME} \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region=${REGION} \
  --project="${PROJECT_ID}"
```

---

## 🧪 Functional Walkthrough & Manual Verification Matrix

| # | Feature / User Flow | Action Steps | Expected Outcome | Status |
|---|---|---|---|---|
| **1** | **Google Authentication** | Click **"Sign In with Google"** on landing page. | Google OAuth popup completes; user lands in private studio with Firebase UID associated. | **PASS** |
| **2** | **Session Restoration** | Refresh the browser while signed in. | `onAuthStateChanged` restores session and loads Firestore reflections seamlessly. | **PASS** |
| **3** | **Clean Draft Creation** | Click **"+ New Reflection"**. | Workspace resets to a clean draft without writing an empty document to Firestore. | **PASS** |
| **4** | **Mode Switching** | Click mode chips (*Deep Reflection*, *Action Strategy*, etc.). | Mode guidance changes; tone prompt parameters update accordingly. | **PASS** |
| **5** | **Reflection Submission** | Type a reflection thought and press `Cmd+Enter` or click Send. | Message immediately persists to Firestore; loading indicator shows. | **PASS** |
| **6** | **Gemini AI Response** | Wait for Gemini assistant generation. | Assistant response renders formatted Markdown; response and detected mood persist to Firestore. | **PASS** |
| **7** | **Dynamic Follow-Up Prompts** | Click any suggested follow-up prompt pill. | Populates input and triggers follow-up inquiry contextually. | **PASS** |
| **8** | **Synthesis / Summarization** | Click **"Summarize Insights"** button. | Generates structured summary (Executive Summary, Key Takeaways, Action Items) and saves to Firestore. | **PASS** |
| **9** | **Action Item Toggle** | Click the checkbox next to any action item. | Item toggles completed status and immediately syncs to Cloud Firestore. | **PASS** |
| **10** | **Copy Summary** | Click **"Copy Summary"** in Insights modal. | Formatted Markdown summary is copied to clipboard with confirmation toast. | **PASS** |
| **11** | **Export Transcript** | Click **"Export (.md)"** in top navbar. | Downloads formatted `.md` file containing timestamps, conversation, and insights. | **PASS** |
| **12** | **Search Reflection History** | Type a keyword into the sidebar search bar. | Real-time filter matches titles, messages, summaries, modes, and tags. | **PASS** |
| **13** | **Category Filter** | Select category chips (*Strategy & Work*, *Gratitude*, etc.). | Entries filter dynamically; combines with active search query. | **PASS** |
| **14** | **Reflection Deletion** | Click the trash icon on an entry and confirm. | Confirmation modal opens; deletes doc from `/users/{uid}/entries/{entryId}` and switches focus. | **PASS** |
| **15** | **Retry Save on Failure** | Simulate a network write failure. | Error banner surfaces with accessible **"Retry Save"**; unsaved input is retained. | **PASS** |
| **16** | **Retry Delete on Failure** | Simulate a network delete failure. | Error banner surfaces with **"Retry Delete"**; target entry is preserved in UI. | **PASS** |
| **17** | **Sign Out** | Click user avatar and select **"Sign Out"**. | Firebase session ends, in-memory drafts are purged, and view safely redirects to Landing Page. | **PASS** |
| **18** | **Multi-Tenant Isolation** | Sign in as User B and attempt to query User A's path. | Firestore security rules return `PERMISSION_DENIED`; User B only accesses `/users/UserB/entries/*`. | **PASS** |
