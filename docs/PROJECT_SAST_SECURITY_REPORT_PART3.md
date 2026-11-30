# SIT Students Hospital Portal — Static Security Audit (SAST) & Remediation Report (Part 3)

> **Continuation of Previous Project Reports:** Direct continuation of [SIT_Students_Hospital_Project_Report.pdf](./SIT_Students_Hospital_Project_Report.pdf) (Part 1, Commit `c7ee8f8`) and [SIT_Students_Hospital_Continuation_Report_Part2.pdf](./SIT_Students_Hospital_Continuation_Report_Part2.pdf) (Part 2, Commit `8aa3410`), capturing the 20-check Jenkins Static Security Audit (SAST) conducted by **Harsh Kumar Singh (`1SI24CS064`)** and all non-breaking security & dependency remediations engineered by **Abdullah Saad Sharief (`1SI24CS003`)**.

---

## Document Metadata & Role Attribution

| Field | Details |
| :--- | :--- |
| **Institution** | Siddaganga Institute of Technology (SIT), Tumakuru — Dept. of CSE (5th Semester Mini Project) |
| **Continuation Scope** | Post-Part 2 (`8aa3410` -> SAST Hardening & Dependency Remediation, November 30, 2026) |
| **SAST Security Audit & Testing** | **Harsh Kumar Singh (`1SI24CS064`)** — Ran the 20-check Jenkins SAST Pipeline (`sit-hospital-security-sast`, `SEC-001`–`SEC-020`) |
| **Remediation, Hardening & Live Verification** | **Abdullah Saad Sharief (`1SI24CS003`)** — Patched all 11 safe SAST findings, eliminated all 5 npm CVEs (`0 vulnerabilities`), cleaned `shared.js`/`verify.js` DOM sinks, documented deferred UI refactors, and verified live Render deployment |
| **Project Team** | Abdullah Saad Sharief (`1SI24CS003`), Harsh Kumar Singh (`1SI24CS064`), H Abhishek (`1SI25CS404`) |
| **Faculty Supervision** | Project Guide: Mrs. Nidhi L. G. (Asst. Prof., Dept. of CSE, SIT) \| Panel Convener: Dr. R. Sumathi |
| **Live Production URL** | https://sit-students-hospital-portal.onrender.com/ |
| **Ethereum Sepolia Contract** | `0xE37266F644210b73d25b281866533a6E922F9Ea5` |

---

## 1. Executive Summary & SAST Score Progression

Following sync of the Part 2 bug-hunter remediations (`25 / 25 PASS`), **Harsh Kumar Singh (`1SI24CS064`)** executed a second Jenkins CI pipeline — **Static Security Audit (`sit-hospital-security-sast`, `SEC-001`–`SEC-020`)** — performing defensive OWASP static code analysis, Express security header checks, Solidity contract hygiene audits, and `npm audit` CVE scanning.

- **Baseline SAST Run (Harsh Kumar Singh, `1SI24CS064`):** `7 / 20 PASS (35%)`, `13 / 20 FAIL`, `5 npm audit CVEs` (`4 High`, `1 Moderate`).
- **Post-Remediation Run (Abdullah Saad Sharief, `1SI24CS003`):** **`18 / 20 PASS (90%)`**, **`0 npm audit CVEs` (`0 Critical`, `0 High`, `0 Moderate`, `0 Low`)**, **`25 / 25` Adversarial Bug-Hunter PASS**, **`49 / 49` Project CI Tests (`npm test`) PASS**, and **zero UI breakage** on the live Render deployment.
- **Deliberately Deferred Items (`2 / 20`):** `SEC-006` (51 `escapeHtml()`-guarded dashboard `.innerHTML` templates in `public/js/app.js`; `shared.js` and `verify.js` were cleaned to 0) and `SEC-007` (86 legacy inline HTML event handlers across 7 HTML pages) are tracked in `docs/SECURITY_BACKLOG.md` as planned future framework migration items so no live UI buttons, modals, or tables are endangered.

| SAST Suite | Total Checks | Baseline (Harsh Kumar Singh) | Post-Fix (Abdullah Saad Sharief) | Status |
| :--- | :---: | :---: | :---: | :--- |
| **SAST 1:** HTTP Headers, CSP & Express Hardening (`SEC-001`–`SEC-005`) | 5 | 0 / 5 PASS | **5 / 5 PASS (100%)** | Fully Remediated |
| **SAST 2:** Frontend DOM XSS & Token Hygiene (`SEC-006`–`SEC-009`) | 4 | 1 / 4 PASS | **2 / 4 PASS** (`+2` deferred UI-safe) | `SEC-008` Fixed; `shared.js` & `verify.js` Cleaned |
| **SAST 3:** Backend Code, Crypto & Smart Contract (`SEC-010`–`SEC-016`) | 7 | 3 / 7 PASS | **7 / 7 PASS (100%)** | Fully Remediated |
| **SAST 4:** Dependency CVEs & Secret Hygiene (`SEC-017`–`SEC-020`) | 4 | 3 / 4 PASS | **4 / 4 PASS (100%)** | **0 npm CVEs Remaining** |
| **TOTAL** | **20** | **7 / 20 (35%)** | **18 / 20 (90%)** | **11 Fixed, 7 Already Secure, 2 UI-Safe Backlog** |

---

## 2. Complete 20-Check SAST Audit & Remediation Matrix (`SEC-001` – `SEC-020`)

| Check ID | Sev. | Target File | Audit Check (Harsh Kumar Singh) | Before | Remediation / Status (Abdullah Saad Sharief) | After |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC-001` | HIGH | `server.js` | Enable Helmet Content-Security-Policy (not `false`) | FAIL | Enabled explicit Helmet CSP directives (`default-src 'self'`, `connect-src 'self'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self'`, Google Fonts, `blob:` PDF frames, `data:` QR images, prod `upgrade-insecure-requests`). | **PASS** |
| `SEC-002` | MEDIUM | `server.js` | Configure explicit HSTS header for production | FAIL | Configured explicit Helmet `hsts: { maxAge: 31536000, includeSubDomains: true }`. | **PASS** |
| `SEC-003` | MEDIUM | `middleware/authMiddleware.js` | Password-change gate should inspect `originalUrl`/`baseUrl` | FAIL | Updated gate to evaluate `(req.originalUrl \|\| (req.baseUrl + req.path)).split('?')[0]` for sub-router safety. | **PASS** |
| `SEC-004` | MEDIUM | `middleware/uploadMiddleware.js` | Strict extension-to-MIME pairing map in `fileFilter` | FAIL | Replaced separate allow-lists with strict `ALLOWED_MIME_BY_EXT` map pairing each extension to its exact valid MIME types. | **PASS** |
| `SEC-005` | LOW | `middleware/uploadMiddleware.js` | Unexpected non-Multer errors must return HTTP `500`, not `415` | FAIL | Defaulted non-Multer errors lacking `err.statusCode` to HTTP `500` while preserving `415` from `fileFilter`. | **PASS** |
| `SEC-006` | HIGH | `public/js/` | Avoid unsafe `innerHTML`/`outerHTML`/`document.write` sinks | FAIL | Eliminated all `.innerHTML` sinks in `shared.js` (1) & `verify.js` (2) using `replaceChildren()`/`textContent`. Deferred `app.js` (51 templates, already guarded by `escapeHtml()`) to `SECURITY_BACKLOG.md` to prevent live UI breakage. | **DEFERRED (UI-SAFE)** |
| `SEC-007` | HIGH | `public/*.html` | Avoid inline HTML event handlers (`onclick`/`onsubmit`) | FAIL | Deliberately deferred (86 legacy handlers across 7 pages) to `SECURITY_BACKLOG.md` to keep live UI buttons/forms 100% stable; mitigated by active Helmet CSP. | **DEFERRED (UI-SAFE)** |
| `SEC-008` | MEDIUM | `public/js/`, `authController.js` | Do not store JWT session tokens in browser `localStorage` | FAIL | Migrated all JWT tokens (`hc_auth_token`, `sit_rec_token`) out of persistent `localStorage` into ephemeral `sessionStorage`, plus issued `HttpOnly; SameSite=Strict` `sit_session` cookies and `POST /api/auth/logout`. | **PASS** |
| `SEC-009` | HIGH | `public/js/` | No `eval()` or `new Function()` in frontend JS | PASS | Verified clean — zero dynamic code execution. | **PASS** |
| `SEC-010` | HIGH | Backend JS | No `eval()`, `new Function()`, or `child_process` in backend | PASS | Verified clean — zero dynamic execution or shell spawning. | **PASS** |
| `SEC-011` | MEDIUM | Backend JS | Use `crypto.randomBytes`/`randomInt`, not `Math.random()` | PASS | Verified clean — CSPRNG used throughout. | **PASS** |
| `SEC-012` | MEDIUM | `utils/passwords.js` | Validate non-empty hex buffer length before `timingSafeEqual` | PASS | Already secured in Part 2 (`BUG-001` remediation). | **PASS** |
| `SEC-013` | MEDIUM | `blockchain/Block.js` | Clamp `mineBlock()` difficulty bounds to prevent DoS | FAIL | Clamped `difficulty` to integer range `[0, 6]` via `Math.max(0, Math.min(..., 6))`. | **PASS** |
| `SEC-014` | MEDIUM | `SITStudentsHospitalLedger.sol` | Emit audit event on `authorizeDepartmentNode` changes | FAIL | Declared and emitted `DepartmentNodeAuthorizationUpdated(nodeAddress, status, msg.sender, block.timestamp)`. | **PASS** |
| `SEC-015` | MEDIUM | `SITStudentsHospitalLedger.sol` | Pin exact Solidity compiler version (no floating `^`) | FAIL | Pinned exact `pragma solidity 0.8.39;` matching locked `solc@0.8.39` compiler. | **PASS** |
| `SEC-016` | HIGH | `blockchain/ethereumClient.js`, `reportController.js` | Surface explicit degraded state instead of silent `return null;` on RPC outage | FAIL | Replaced `return null;` with structured `{ anchored, checkedOnChain, degraded, warning }` status, tracked `lastRpcError`/`degraded`, and logged `ONCHAIN_DUPLICATE_CHECK_DEGRADED` audit entries. | **PASS** |
| `SEC-017` | HIGH | `package.json`, `package-lock.json` | Zero HIGH or CRITICAL vulnerabilities in `npm audit` | FAIL | Upgraded `body-parser`, `multer`, and `qs` via `npm audit fix` and applied `"overrides": { "tmp": ">=0.2.7" }` with exact `solc@0.8.39` -> **`found 0 vulnerabilities`**. | **PASS** |
| `SEC-018` | HIGH | `.gitignore` | Exclude `.env`, private keys, and Firebase service accounts | PASS | Verified clean. | **PASS** |
| `SEC-019` | HIGH | All source files | No hardcoded Gemini keys (`AIza...`) or Ethereum private keys | PASS | Verified clean. | **PASS** |
| `SEC-020` | MEDIUM | `utils/ocrHelper.js` | Attach OCR worker `errorHandler`/timeout against corrupt images | PASS | Already secured in Part 2 (`BUG-025` remediation). | **PASS** |

---

## 3. Multi-Suite & Live Production Verification

- **Jenkins SAST Security Audit (`security-sast-audit.test.cjs`):** **18 / 20 PASS (90%)**, 0 npm CVEs (`0 Critical`, `0 High`, `0 Moderate`, `0 Low`).
- **Adversarial Bug-Hunter Suite (`bug-hunter.test.cjs`, `BUG-001`–`BUG-025`):** **25 / 25 PASS (100%)**.
- **Project Automated Test Suite (`npm test`):** **49 / 49 PASS (100%)** (including Solidity `0.8.39` compilation, route-guard verification with `POST /api/auth/logout`, and Firebase cloud persistence).
- **Live Render Production Check (`https://sit-students-hospital-portal.onrender.com`):** Active `Content-Security-Policy` & `Strict-Transport-Security` headers verified live, all UI routes HTTP `200`, `15 / 15` live Firebase Firestore blockchain blocks `isChainValid: true`, and zero UI regressions.
