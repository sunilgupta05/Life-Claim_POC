# Life Claims — Client Demo Script & Walkthrough

**Product:** DH Digital — Life Claims Platform
**App URL (recording ke liye):** http://localhost:8088
**Date:** 30-Nov-2026

> Yeh script client ko dikhane ke liye hai. Har scene me 3 cheezein hain:
> - 🖥️ **SCREEN** — kaunsi screen pe ho
> - 👉 **KARO** — kya click/type karna hai
> - 🎙️ **BOLO** — client ko kya bolna hai (English narration, aap apne style me bol sakte ho)

---

## Recording se pehle (one-time setup)

1. Browser me kholo: **http://localhost:8088** (Chrome/Edge).
2. Screen recording start karo: **Win + Alt + R** (Xbox Game Bar). Mic on rakhna agar awaaz chahiye.
3. Logins ready rakho:

| Role | Username | Password |
|------|----------|----------|
| Pre-Assessor | `sujal` | `123456` |
| Assessor | `kishor` | `123456` |
| Verifier | `simran` | `123456` |
| Superuser (Admin) | `superuser` | `123456` |

> ⏱️ **Tip:** Session ~30 min me timeout hoti hai. Recording ke time briskly chalo; beech me zyada der ruk gaye toh dubara login kar lena.

---

## Scene 0 — Intro (10–15 sec)

🎙️ **BOLO:**
> "This is the DH Digital Life Claims Platform — an end-to-end system that manages a life-insurance claim from registration all the way to final approval. It has a role-based pipeline — Pre-Assessor, Assessor, Verifier — plus a Superuser admin console. Let me walk you through the complete flow."

---

## Scene 1 — Login & Dashboard (Pre-Assessor)

🖥️ **SCREEN:** Login page → Dashboard

👉 **KARO:**
1. Username `sujal`, password `123456` → **Sign In**.
2. Dashboard khulega — upar ke metric cards aur charts pe halka mouse ghumao.

🎙️ **BOLO:**
> "Every user logs in with their own role. This is the Pre-Assessor's dashboard. At a glance we can see the whole portfolio — 185 total claims, 110 pending review, 54 approved, 21 rejected, and a live pipeline value of over 14 crore rupees. We also track SLA compliance and overdue claims. Below, real-time charts show the 6-month claims trend, the approval status split, and the breakdown by claim type."

---

## Scene 2 — Register a New Claim (Pre-Assessor)

🖥️ **SCREEN:** Policy Search → Register New Claim (4-step wizard)

👉 **KARO:**
1. Top pe **Register New Claim** (ya left menu → **Policy Search**).
2. **Policy number** daalo (ek valid Life Asia policy number — _demo ke liye apna test policy number_), Claim type = **Death**, Information type = **Written Information**.
3. **Search policy** → policy details Life Asia se aa jaayenge.
4. 4-section wizard bharo (claimant details, policy/nominee, documents/IIB, etc.), har section ke baad **Next/Save**.
5. Last me **Submit/Register** → claim number generate hoga.

🎙️ **BOLO:**
> "A new claim always starts from the policy. The Pre-Assessor enters the policy number, and the system pulls the live policy details directly from our Life Asia core system — so there's no manual re-keying. Then we complete a guided four-step registration wizard: claimant information, policy and nominee details, and supporting documents including IIB verification. Notice the form validates each field as we go. Once submitted, the claim gets a unique number and automatically enters the assessment pipeline."

> 💡 Yahan highlight karo: "Life Asia integration", "guided wizard", "auto validation", "document & IIB check".

---

## Scene 3 — Assessment (Assessor)

🖥️ **SCREEN:** Logout → login as `kishor` → Pool Selection → My Tasks → Advance Intelligence

👉 **KARO:**
1. Upar-right profile → **Logout**. Login as `kishor` / `123456`.
2. Left menu → **Pool Selection** → apne pool se claim uthao (pick/assign).
3. **My Tasks** → claim kholo → assessment details bharo/review karo.
4. **Advance Intelligence** (ADD) screen dikhao — accidental-death exclusion rules / findings.
5. Apna assessment **decision** record karo (approve/refer/reject).

🎙️ **BOLO:**
> "Now the Assessor takes over. Claims are distributed through pools, so work is balanced across the team. The Assessor opens the claim from 'My Tasks' and reviews every detail captured at registration. For accidental-death claims, our 'Advance Intelligence' module runs the policy through an automated exclusion-rules engine — it instantly flags any clause that could affect the decision, which normally takes an assessor a lot of manual checking. The Assessor then records their assessment decision, and the claim moves forward for verification."

> 💡 Highlight: "pool-based workload", "automated exclusion rules engine (Drools)", "decision captured with full audit".

---

## Scene 4 — Verification & Approval (Verifier)

🖥️ **SCREEN:** Logout → login as `simran` → Pool Selection → My Tasks

👉 **KARO:**
1. Logout → login as `simran` / `123456`.
2. **Pool Selection** → **My Tasks** → wahi claim kholo.
3. Assessor ka assessment review karo → **Verify / Approve** (ya send back).

🎙️ **BOLO:**
> "The final step is independent verification. The Verifier is a separate role — this gives us a maker-checker control, so no single person can push a claim through alone. The Verifier reviews the assessor's work and either approves the claim or sends it back with remarks. Once approved, the claim is complete and ready for payout. Every action we've seen is time-stamped and logged for full auditability."

> 💡 Highlight: "maker-checker / four-eyes control", "approve or send-back", "full audit trail".

---

## Scene 5 — Superuser Admin Console

🖥️ **SCREEN:** Logout → login as `superuser` → Superuser menu

👉 **KARO:** Login as `superuser` / `123456`, phir yeh screens ek-ek karke dikhao:
1. **Overview / Claim Assignment** — claims ko pools/users ko assign karna.
2. **Access Control** — roles & permissions (RBAC) matrix, kaun kya kar sakta hai.
3. **Branding** — company name, colours, logo live change (theme badalke dikhao).
4. **Form Fields** — kaunsi field dikhe/required ho, bina code ke configure.
5. **Integration Health** — Life Asia, Keycloak, DB, rules engine — sabki live status.
6. **System Settings** + **Login Sessions** — config + kaun kab login hua.

🎙️ **BOLO:**
> "Finally, the Superuser console — this is what makes the platform configurable without any coding. Access Control lets admins define exactly what each role can do. Branding can be changed live — company name, colours and logo — so the same platform can be white-labelled for any insurer. Form Fields let an admin show, hide or make any field mandatory on the fly. The Integration Health dashboard shows the live status of every connected system, and System Settings plus the login-session log give complete operational control and security oversight."

> 💡 Highlight: "fully configurable, no-code", "white-label branding", "live integration monitoring", "enterprise security & audit".

---

## Scene 6 — Closing (10 sec)

🎙️ **BOLO:**
> "So in summary: a single platform takes a claim from registration, through intelligent assessment and independent verification, to final approval — with role-based security, automated rules, live integrations, and a no-code admin console. Thank you."

---

## Quick reference — flow in one line

**Pre-Assessor registers → Assessor assesses (with auto exclusion rules) → Verifier approves → Superuser configures & oversees.**

---

### Recording tips
- Mouse dheere ghumao, har screen pe 3–5 sec ruk ke bolo.
- Ek baar bina record kiye practice kar lo (flow yaad ho jaaye).
- Galti ho jaye toh ghabrao mat — baad me edit kar sakte ho, ya dobara us scene ko record karo.
- Agar ek hi role ka demo chahiye (short), toh Scene 1 + 2 kaafi impressive hai.
