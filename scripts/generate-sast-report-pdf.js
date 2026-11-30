const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const ROOT = path.resolve(__dirname, '..');
const OUT_PDF = path.join(ROOT, 'docs', 'SIT_Students_Hospital_SAST_Security_Report_Part3.pdf');

const COLORS = {
    navy: '#162d4c',
    teal: '#0d9488',
    tealSoft: '#f0fdfa',
    blue: '#0369a1',
    blueSoft: '#f0f9ff',
    amber: '#92400e',
    amberSoft: '#fffbeb',
    amberBorder: '#fcd34d',
    green: '#065f46',
    greenSoft: '#ecfdf5',
    red: '#991b1b',
    purple: '#5b21b6',
    purpleSoft: '#f5f3ff',
    slate900: '#0f172a',
    slate700: '#334155',
    slate500: '#64748b',
    slate200: '#e2e8f0',
    slate100: '#f8fafc',
    white: '#ffffff'
};

function generateSastReportPDF() {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            margins: { top: 54, bottom: 50, left: 48, right: 48 },
            bufferPages: true,
            info: {
                Title: 'SIT Students Hospital Portal — Static Security Audit (SAST) & Remediation Report (Part 3)',
                Author: 'Abdullah Saad Sharief (1SI24CS003) | SAST Security Testing by Harsh Kumar Singh (1SI24CS064)',
                Subject: 'Continuation Part 3 — OWASP Static Security Audit (SEC-001..SEC-020), CVE Remediation & Live Verification'
            }
        });

        const outStream = fs.createWriteStream(OUT_PDF);
        doc.pipe(outStream);

        const pageW = doc.page.width;
        const pageH = doc.page.height;
        const left = 48;
        const contentW = pageW - 96;
        const bottomLimit = pageH - 50;

        function ensureSpace(neededHeight) {
            if (doc.y + neededHeight > bottomLimit) {
                doc.addPage();
            }
        }

        function sectionHeading(num, title) {
            doc.font('Helvetica-Bold').fontSize(13.2);
            const titleH = doc.heightOfString(`${num}. ${title}`, { width: contentW - 12 });
            ensureSpace(titleH + 30);
            doc.moveDown(0.32);
            const y = doc.y;
            doc.rect(left, y, 4, titleH + 4).fill(COLORS.teal);
            doc.font('Helvetica-Bold').fontSize(13.2).fillColor(COLORS.navy)
                .text(`${num}. ${title}`, left + 12, y + 1, { width: contentW - 12 });
            doc.moveTo(left, y + titleH + 7).lineTo(left + contentW, y + titleH + 7).strokeColor(COLORS.slate200).lineWidth(1).stroke();
            doc.y = y + titleH + 14;
        }

        function subHeading(title) {
            ensureSpace(22);
            doc.moveDown(0.1);
            doc.font('Helvetica-Bold').fontSize(9.6).fillColor(COLORS.blue)
                .text(title, left, doc.y, { width: contentW });
            doc.moveDown(0.1);
        }

        function bodyPara(text) {
            doc.font('Helvetica').fontSize(8.85).fillColor(COLORS.slate700)
                .text(text, left, doc.y, { width: contentW, align: 'justify', lineGap: 1.9 });
            doc.moveDown(0.22);
        }

        function bulletItem(lead, text) {
            ensureSpace(20);
            const y = doc.y;
            doc.circle(left + 5, y + 4.4, 2.0).fill(COLORS.teal);
            doc.font('Helvetica-Bold').fontSize(8.45).fillColor(COLORS.slate900)
                .text(`${lead}: `, left + 14, y, { width: contentW - 14, continued: true, lineGap: 1.5 });
            doc.font('Helvetica').fontSize(8.45).fillColor(COLORS.slate700)
                .text(text, { lineGap: 1.5 });
            doc.moveDown(0.12);
        }

        function calloutBox(title, lines, bg = COLORS.tealSoft, border = COLORS.teal, titleColor = COLORS.navy) {
            const textLines = Array.isArray(lines) ? lines : [lines];
            doc.font('Helvetica').fontSize(8.35);
            let h = 21;
            for (const ln of textLines) {
                h += doc.heightOfString(ln, { width: contentW - 24, lineGap: 1.6 }) + 2.4;
            }
            h += 6;
            ensureSpace(h + 6);
            const y = doc.y;
            doc.roundedRect(left, y, contentW, h, 4).fillAndStroke(bg, COLORS.slate200);
            doc.rect(left, y, 4, h).fill(border);
            doc.font('Helvetica-Bold').fontSize(9.0).fillColor(titleColor)
                .text(title, left + 12, y + 6, { width: contentW - 22 });
            let cy = y + 20;
            doc.font('Helvetica').fontSize(8.35).fillColor(COLORS.slate700);
            for (const ln of textLines) {
                const lh = doc.heightOfString(ln, { width: contentW - 24, lineGap: 1.6 });
                doc.text(ln, left + 12, cy, { width: contentW - 24, lineGap: 1.6 });
                cy += lh + 2.4;
            }
            doc.y = y + h + 6;
        }

        function drawTable(headers, rows, colWidths, options = {}) {
            const fontSize = options.fontSize || 7.7;
            const rowPadY = options.rowPadY || 3.6;
            const rowPadX = options.rowPadX || 4.5;

            doc.font('Helvetica-Bold').fontSize(fontSize + 0.1);
            let maxHdrH = 11;
            headers.forEach((h, idx) => {
                const hh = doc.heightOfString(String(h), { width: colWidths[idx] - rowPadX * 2, lineGap: 1.2 });
                if (hh > maxHdrH) maxHdrH = hh;
            });
            const headerH = maxHdrH + 9;

            function renderHeader() {
                ensureSpace(headerH + 20);
                const y = doc.y;
                doc.rect(left, y, contentW, headerH).fill(COLORS.navy);
                let cx = left;
                doc.font('Helvetica-Bold').fontSize(fontSize + 0.1).fillColor(COLORS.white);
                headers.forEach((h, idx) => {
                    doc.text(h, cx + rowPadX, y + 4.5, { width: colWidths[idx] - rowPadX * 2, lineGap: 1.2 });
                    cx += colWidths[idx];
                });
                doc.y = y + headerH;
            }

            renderHeader();

            rows.forEach((row, rIdx) => {
                let maxH = 11;
                row.forEach((cell, idx) => {
                    const isBoldCell = idx === 0 || (options.highlightStatusCols && options.highlightStatusCols.includes(idx)) || options.severityCol === idx;
                    doc.font(isBoldCell ? 'Helvetica-Bold' : 'Helvetica').fontSize(fontSize);
                    const ch = doc.heightOfString(String(cell), { width: colWidths[idx] - rowPadX * 2, lineGap: 1.35 });
                    if (ch > maxH) maxH = ch;
                });
                const rowH = maxH + rowPadY * 2;
                if (doc.y + rowH > bottomLimit) {
                    doc.addPage();
                    renderHeader();
                }
                const y = doc.y;
                doc.rect(left, y, contentW, rowH).fill(rIdx % 2 === 0 ? COLORS.white : COLORS.slate100);
                doc.rect(left, y, contentW, rowH).strokeColor(COLORS.slate200).lineWidth(0.5).stroke();

                let cx = left;
                row.forEach((cell, idx) => {
                    const cellStr = String(cell);
                    let fill = idx === 0 ? COLORS.slate900 : COLORS.slate700;
                    let font = idx === 0 ? 'Helvetica-Bold' : 'Helvetica';

                    if (options.highlightStatusCols && options.highlightStatusCols.includes(idx)) {
                        font = 'Helvetica-Bold';
                        if (cellStr.startsWith('PASS')) fill = COLORS.green;
                        else if (cellStr.startsWith('FAIL')) fill = COLORS.red;
                        else if (cellStr.startsWith('DEFERRED')) fill = COLORS.amber;
                    }
                    if (options.severityCol === idx) {
                        font = 'Helvetica-Bold';
                        if (cellStr === 'CRITICAL') fill = COLORS.red;
                        else if (cellStr === 'HIGH') fill = COLORS.amber;
                        else if (cellStr === 'MEDIUM') fill = COLORS.blue;
                        else fill = COLORS.slate500;
                    }

                    doc.font(font)
                        .fontSize(fontSize)
                        .fillColor(fill)
                        .text(cellStr, cx + rowPadX, y + rowPadY, {
                            width: colWidths[idx] - rowPadX * 2,
                            lineGap: 1.35
                        });
                    cx += colWidths[idx];
                });
                doc.y = y + rowH;
            });
            doc.moveDown(0.28);
        }

        // =====================================================================
        // PAGE 1 — PART 3 SAST CONTINUATION COVER PAGE
        // =====================================================================
        doc.rect(0, 0, pageW, 205).fill(COLORS.navy);
        doc.rect(0, 205, pageW, 6).fill(COLORS.teal);

        doc.font('Helvetica-Bold').fontSize(10).fillColor('#99f6e4')
            .text('SIDDAGANGA INSTITUTE OF TECHNOLOGY (SIT), TUMAKURU', left, 38, { width: contentW, align: 'center' });
        doc.font('Helvetica').fontSize(9.5).fillColor('#cbd5e1')
            .text('Department of Computer Science & Engineering  •  5th Semester (3rd Year) Mini Project', left, 54, { width: contentW, align: 'center' });

        const pillW = 415;
        const pillX = (pageW - pillW) / 2;
        doc.roundedRect(pillX, 74, pillW, 20, 10).fill('#0f766e');
        doc.font('Helvetica-Bold').fontSize(8.1).fillColor(COLORS.white)
            .text('CONTINUATION OF PREVIOUS REPORTS  •  PART 3 (POST-COMMIT 8aa3410 — SAST AUDIT)', pillX, 80, { width: pillW, align: 'center' });

        doc.font('Helvetica-Bold').fontSize(21).fillColor(COLORS.white)
            .text('SIT Students Hospital Portal', left, 106, { width: contentW, align: 'center' });
        doc.font('Helvetica').fontSize(11.3).fillColor('#e2e8f0')
            .text('Static Security Audit (SAST), OWASP Hardening & Zero-CVE Dependency Remediation', left, 134, { width: contentW, align: 'center' });
        doc.font('Helvetica-Bold').fontSize(9.0).fillColor('#5eead4')
            .text('SAST TESTING BY HARSH KUMAR SINGH (1SI24CS064)  •  REMEDIATION BY ABDULLAH SAAD SHARIEF (1SI24CS003)', left, 164, { width: contentW, align: 'center' });

        doc.y = 226;

        calloutBox(
            'Scope: Continuation Part 3 — Static Security Audit (SEC-001 to SEC-020) After Part 2 (Commit 8aa3410)',
            [
                'This report is the direct continuation of SIT_Students_Hospital_Project_Report.pdf (Part 1, Commit c7ee8f8) and SIT_Students_Hospital_Continuation_Report_Part2.pdf (Part 2, Commit 8aa3410).',
                'After merging the 25/25 bug-hunter patches into main, Harsh Kumar Singh (1SI24CS064) ran a 20-check Jenkins Static Security Audit (SAST) Pipeline (SEC-001 through SEC-020). This dossier documents all 11 safe, non-breaking security & CVE remediations engineered by Abdullah Saad Sharief (1SI24CS003) and the 2 deliberately deferred frontend backlog items protecting live UI stability.'
            ],
            COLORS.tealSoft,
            COLORS.teal,
            COLORS.navy
        );

        const metrics = [
            { val: '7/20 -> 18/20', lbl: 'SAST Score (90% PASS)' },
            { val: '0 CVEs Left', lbl: 'npm audit (305 pkgs)' },
            { val: '25/25 + 49/49', lbl: 'Bug-Hunter & npm test' },
            { val: '0 UI Breaks', lbl: 'Live Render & Chain OK' }
        ];
        const mW = (contentW - 18) / 4;
        const mY = doc.y + 4;
        metrics.forEach((m, i) => {
            const mx = left + i * (mW + 6);
            doc.roundedRect(mx, mY, mW, 54, 5).fillAndStroke(COLORS.blueSoft, COLORS.slate200);
            doc.font('Helvetica-Bold').fontSize(11.3).fillColor(COLORS.navy).text(m.val, mx + 4, mY + 11, { width: mW - 8, align: 'center' });
            doc.font('Helvetica').fontSize(7.6).fillColor(COLORS.slate500).text(m.lbl, mx + 4, mY + 32, { width: mW - 8, align: 'center' });
        });
        doc.y = mY + 68;

        // Clear Role Attribution Box (dynamic heights — zero overlap!)
        const attrY = doc.y;
        const attrTextW = contentW - 28;
        const devDesc = 'Abdullah Saad Sharief (1SI24CS003) — Evaluated all 20 SAST security checks, patched all 11 non-breaking backend/header/session/blockchain/Solidity/dependency findings (eliminating all 4 High + 1 Moderate npm CVEs to 0 vulnerabilities), cleaned DOM sinks in shared.js and verify.js, documented compensating controls for 2 deferred UI-refactor items in SECURITY_BACKLOG.md, and verified all 3 test suites + live Render production headers.';
        const qaDesc = 'Harsh Kumar Singh (1SI24CS064) — Executed the 20-check Jenkins Static Security Audit (SAST) Pipeline ("sit-hospital-security-sast", SEC-001 through SEC-020) against the live repository, identifying HTTP header hardening gaps, upload MIME pairing gaps, localStorage token storage, PoW difficulty bounds, Solidity audit/pragma items, RPC fail-open behavior, and 5 npm dependency CVEs.';

        doc.font('Helvetica').fontSize(8.9);
        const devDescH = doc.heightOfString(devDesc, { width: attrTextW, lineGap: 1.9 });
        const qaDescH = doc.heightOfString(qaDesc, { width: attrTextW, lineGap: 1.9 });
        const attrH = 29 + 14 + devDescH + 11 + 14 + qaDescH + 12;

        doc.roundedRect(left, attrY, contentW, attrH, 6).fillAndStroke(COLORS.amberSoft, COLORS.amberBorder);
        doc.rect(left, attrY, 5, attrH).fill('#f59e0b');
        doc.font('Helvetica-Bold').fontSize(9.8).fillColor(COLORS.amber)
            .text('CONTRIBUTION & AUTHORSHIP ATTRIBUTION (PART 3 SAST AUDIT)', left + 16, attrY + 10, { width: attrTextW });

        let ay = attrY + 28;
        doc.font('Helvetica-Bold').fontSize(9.0).fillColor(COLORS.slate900)
            .text('SAST Security Remediation, CVE Patching & Production Verification:', left + 16, ay, { width: attrTextW });
        ay += 13;
        doc.font('Helvetica').fontSize(8.9).fillColor(COLORS.slate700)
            .text(devDesc, left + 16, ay, { width: attrTextW, lineGap: 1.9 });
        ay += devDescH + 10;

        doc.font('Helvetica-Bold').fontSize(9.0).fillColor(COLORS.slate900)
            .text('Static Security Audit (SAST) Testing by Harsh Kumar Singh (1SI24CS064):', left + 16, ay, { width: attrTextW });
        ay += 13;
        doc.font('Helvetica').fontSize(8.9).fillColor(COLORS.slate700)
            .text(qaDesc, left + 16, ay, { width: attrTextW, lineGap: 1.9 });

        doc.y = attrY + attrH + 12;

        // Team & Supervision Box
        const metaY = doc.y;
        doc.roundedRect(left, metaY, contentW, 120, 6).fillAndStroke(COLORS.slate100, COLORS.slate200);
        doc.font('Helvetica-Bold').fontSize(9.6).fillColor(COLORS.navy).text('PROJECT TEAM MEMBERS', left + 16, metaY + 11);
        doc.font('Helvetica').fontSize(9.1).fillColor(COLORS.slate700)
            .text('• Abdullah Saad Sharief   (1SI24CS003)  [Lead Remediation & Deploy]', left + 16, metaY + 29)
            .text('• Harsh Kumar Singh       (1SI24CS064)  [SAST & Adversarial QA]', left + 16, metaY + 45)
            .text('• H Abhishek                  (1SI25CS404)  [Project Team Member]', left + 16, metaY + 61);

        doc.font('Helvetica-Bold').fontSize(9.6).fillColor(COLORS.navy).text('FACULTY SUPERVISION', left + 314, metaY + 11);
        doc.font('Helvetica').fontSize(9.1).fillColor(COLORS.slate700)
            .text('Project Guide: Mrs. Nidhi L. G.', left + 314, metaY + 29)
            .text('Asst. Professor, Dept. of CSE, SIT', left + 314, metaY + 45)
            .text('Panel Convener: Dr. R. Sumathi', left + 314, metaY + 61);

        doc.moveTo(left + 16, metaY + 83).lineTo(left + contentW - 16, metaY + 83).strokeColor(COLORS.slate200).stroke();
        doc.font('Helvetica-Bold').fontSize(8.2).fillColor(COLORS.teal)
            .text('Live Website: https://sit-students-hospital-portal.onrender.com/  (Helmet CSP + HSTS Active)', left + 16, metaY + 91)
            .text('Ethereum Sepolia Contract: 0xE37266F644210b73d25b281866533a6E922F9Ea5   |   npm audit: 0 Vulnerabilities', left + 16, metaY + 104);

        doc.y = metaY + 134;
        doc.font('Helvetica').fontSize(8.2).fillColor(COLORS.slate500)
            .text('Part 3 SAST Report Generated: November 30, 2026  •  GitHub: github.com/Abdullahsaadsharief/sit-students-hospital-blockchain-portal', left, doc.y, { width: contentW, align: 'center' });

        // =====================================================================
        // PAGE 2 — SAST PIPELINE SUMMARY & KEY ENGINEERING REMEDIATIONS
        // =====================================================================
        doc.addPage();
        sectionHeading('1', 'Static Security Audit (SAST) Overview & Suite Progression');
        bodyPara(
            'Unlike Part 2\'s runtime exploit suite (BUG-001..BUG-025), Harsh Kumar Singh\'s Part 3 Jenkins pipeline ("sit-hospital-security-sast") performed 20 non-destructive OWASP Static Application Security Testing (SAST), smart contract hygiene, and npm dependency CVE checks (SEC-001 through SEC-020). Seven checks passed immediately on baseline (confirming prior Part 1 & Part 2 hardening including SEC-012 scrypt verification and SEC-020 OCR worker error handling), while 13 hardening items were surfaced.'
        );

        drawTable(
            ['SAST Audit Suite', 'Checks', 'Baseline (Harsh Kumar Singh)', 'Post-Remediation (Abdullah Saad Sharief)', 'Final Outcome'],
            [
                ['SAST 1: HTTP Headers, CSP & Express\n(SEC-001 to SEC-005)', '5', 'FAIL\n0 / 5 PASS', 'PASS\n5 / 5 PASS (100%)', 'All 5 headers & middleware controls hardened'],
                ['SAST 2: Frontend DOM XSS & Tokens\n(SEC-006 to SEC-009)', '4', 'FAIL\n1 / 4 PASS', '2 / 4 PASS\n(2 UI-Safe Deferred)', 'SEC-008 fixed; shared.js & verify.js cleaned; app.js/HTML deferred safely'],
                ['SAST 3: Backend, Crypto & Solidity\n(SEC-010 to SEC-016)', '7', 'FAIL\n3 / 7 PASS', 'PASS\n7 / 7 PASS (100%)', 'PoW clamp, Solidity event+pragma, RPC degraded logging complete'],
                ['SAST 4: Dependency CVEs & Secrets\n(SEC-017 to SEC-020)', '4', 'FAIL\n3 / 4 PASS', 'PASS\n4 / 4 PASS (100%)', 'All 4 High + 1 Moderate npm CVEs fixed -> 0 vulnerabilities'],
                ['TOTAL SAST AUDIT SCORE', '20', '7 / 20 (35%)', 'PASS\n18 / 20 (90%)', '11 Fixed, 7 Already Secure, 2 UI-Safe Backlog (0 UI Breaks)']
            ],
            [144, 38, 80, 96, contentW - 358],
            { fontSize: 7.5, highlightStatusCols: [2, 3] }
        );

        sectionHeading('2', 'Technical Deep Dive — Key SAST Security Remediations');
        bodyPara(
            'Every remediation below was engineered by Abdullah Saad Sharief (1SI24CS003) under a strict zero-UI-breakage mandate — hardening real attack surfaces while keeping all 5 user roles, modals, PDF previews, and live Firebase/Sepolia integrations intact:'
        );

        subHeading('2.1 Helmet Content-Security-Policy & Explicit HSTS Headers (SEC-001, SEC-002)');
        bulletItem('Active Browser CSP (server.js)', 'Replaced contentSecurityPolicy: false with explicit directives locking default-src, connect-src, base-uri, form-action, and frame-ancestors to \'self\', permitting only Google Fonts, data: QR images, and blob: PDF preview frames (plus upgrade-insecure-requests in production only so local HTTP dev stays seamless).');
        bulletItem('Strict Transport Security (HSTS)', 'Configured explicit Helmet hsts: { maxAge: 31536000, includeSubDomains: true } (1-year HTTPS enforcement on Render).');

        subHeading('2.2 Middleware Route Safety & Strict Upload MIME Pairing (SEC-003, SEC-004, SEC-005)');
        bulletItem('Sub-Router Safe Password Gate (authMiddleware.js)', 'Updated mustChangePassword lock checks to inspect (req.originalUrl || (req.baseUrl + req.path)).split("?")[0] so routes mounted on Express sub-routers can never bypass the gate.');
        bulletItem('Strict Extension-to-MIME Pairing & 500 Fallback (uploadMiddleware.js)', 'Replaced independent extension and MIME sets with ALLOWED_MIME_BY_EXT so spoofed cross-type pairs (e.g., .pdf labeled text/plain) are rejected with HTTP 415, while unexpected non-Multer runtime errors return HTTP 500 instead of misleading 415.');

        subHeading('2.3 Session Token Hygiene: Moving JWTs Out of localStorage (SEC-008)');
        bulletItem('Ephemeral sessionStorage + HttpOnly Cookie', 'Migrated hc_auth_token and sit_rec_token out of persistent localStorage across app.js, verify.js, and reception.html into per-tab sessionStorage so credentials automatically clear when the browser closes. Simultaneously issued HttpOnly; SameSite=Strict sit_session cookies on login/password-change (with POST /api/auth/logout cleanup and fallback support in authMiddleware.js) so cross-tab verification links keep working seamlessly.');

        subHeading('2.4 Blockchain DoS Clamping, Solidity Auditability & RPC Fail-Open Logging (SEC-013..016)');
        bulletItem('PoW Difficulty Clamp (Block.js)', 'Clamped mineBlock(difficulty) to integer bounds [0, 6] via Math.max/Math.min so negative values never throw RangeError and excessive difficulty values cannot trigger CPU DoS loops.');
        bulletItem('Solidity Audit Event & Exact Compiler Pin (SITStudentsHospitalLedger.sol)', 'Added DepartmentNodeAuthorizationUpdated event emission inside authorizeDepartmentNode() and pinned exact pragma solidity 0.8.39; matching locked solc@0.8.39 (0 compile errors, unchanged deployed Sepolia ABI).');
        bulletItem('Explicit RPC Degradation Tracking (ethereumClient.js & reportController.js)', 'Replaced silent return null; in isHashAnchoredOnChain() with a structured { anchored, checkedOnChain, degraded, warning } object, exposed degraded/lastRpcError in /api/config/public, and recorded ONCHAIN_DUPLICATE_CHECK_DEGRADED audit events during RPC outages.');

        subHeading('2.5 Dependency CVE Remediation — 5 Vulnerabilities -> 0 CVEs (SEC-017)');
        bulletItem('Zero-CVE Lockfile (package.json & package-lock.json)', 'Resolved High CVEs in body-parser (GHSA-27r3), multer (GHSA-q7qp), and Moderate CVE in qs (GHSA-6pq8) via npm audit fix, and eliminated the High tmp@0.2.6 path-traversal CVE (GHSA-7c78) inside solc@0.8.39 using npm "overrides": { "tmp": ">=0.2.7" } — achieving 0 vulnerabilities across all 305 installed packages.');

        // =====================================================================
        // PAGE 3 — COMPLETE 20-CHECK SAST MATRIX (SEC-001..SEC-020)
        // =====================================================================
        doc.addPage();
        sectionHeading('3', 'Complete 20-Check SAST Audit & Remediation Matrix (SEC-001 to SEC-020)');
        bodyPara(
            'Every static security check from Harsh Kumar Singh\'s Jenkins SAST pipeline is recorded below alongside its baseline result, remediation engineered by Abdullah Saad Sharief (1SI24CS003), and verified post-fix outcome:'
        );

        drawTable(
            ['ID', 'Sev.', 'Target File', 'SAST Check (Harsh Kumar Singh)', 'Before', 'Remediation / Decision (Abdullah Saad Sharief)', 'After'],
            [
                ['SEC-001', 'HIGH', 'server.js', 'Helmet Content-Security-Policy (CSP) should be enabled (not false)', 'FAIL', 'Enabled explicit Helmet CSP directives blocking external scripts, clickjacking, and data exfiltration while preserving UI/PDF/QR.', 'PASS'],
                ['SEC-002', 'MEDIUM', 'server.js', 'Explicit HSTS security header configured for production', 'FAIL', 'Configured explicit Helmet hsts: { maxAge: 31536000, includeSubDomains: true }.', 'PASS'],
                ['SEC-003', 'MEDIUM', 'authMiddleware.js', 'Forced password-change gate should inspect originalUrl/baseUrl', 'FAIL', 'Evaluated (req.originalUrl || (req.baseUrl + req.path)).split("?")[0] for sub-router safety.', 'PASS'],
                ['SEC-004', 'MEDIUM', 'uploadMiddleware.js', 'fileFilter should enforce strict extension-to-MIME pairing map', 'FAIL', 'Replaced separate Sets with strict ALLOWED_MIME_BY_EXT extension-to-MIME pairing map.', 'PASS'],
                ['SEC-005', 'LOW', 'uploadMiddleware.js', 'Unexpected non-Multer errors should return HTTP 500, not 415', 'FAIL', 'Returned HTTP 500 for non-Multer runtime errors lacking err.statusCode; kept 415 for fileFilter.', 'PASS'],
                ['SEC-006', 'HIGH', 'public/js/', 'Avoid unsafe innerHTML / outerHTML / document.write sinks', 'FAIL', 'Cleaned shared.js (1) & verify.js (2) to replaceChildren()/textContent. Deferred app.js (51 escapeHtml()-guarded templates) to protect live UI.', 'DEFERRED\n(UI-SAFE)'],
                ['SEC-007', 'HIGH', 'public/*.html', 'Avoid inline HTML event handlers (onclick/onsubmit) for strict CSP', 'FAIL', 'Deferred 86 legacy handlers across 7 HTML pages to SECURITY_BACKLOG.md to guarantee 0% UI breakage; mitigated by Helmet CSP.', 'DEFERRED\n(UI-SAFE)'],
                ['SEC-008', 'MEDIUM', 'public/js/,\nauthController.js', 'JWT session tokens should not be stored in browser localStorage', 'FAIL', 'Migrated JWT tokens to ephemeral sessionStorage + issued HttpOnly SameSite=Strict sit_session cookies & POST /api/auth/logout.', 'PASS'],
                ['SEC-009', 'HIGH', 'public/js/', 'No eval() or new Function() in frontend scripts', 'PASS', 'Already clean — zero dynamic code execution in client JS.', 'PASS'],
                ['SEC-010', 'HIGH', 'Backend JS', 'No eval(), new Function(), or child_process in backend code', 'PASS', 'Already clean — zero dynamic execution or shell commands.', 'PASS'],
                ['SEC-011', 'MEDIUM', 'Backend JS', 'Use crypto.randomBytes/randomInt, not Math.random()', 'PASS', 'Already clean — CSPRNG used for all IDs and security tokens.', 'PASS'],
                ['SEC-012', 'MEDIUM', 'utils/passwords.js', 'Validate non-empty hex buffer length before timingSafeEqual', 'PASS', 'Already hardened in Part 2 (BUG-001 remediation).', 'PASS'],
                ['SEC-013', 'MEDIUM', 'blockchain/Block.js', 'mineBlock() should clamp difficulty bounds against DoS', 'FAIL', 'Clamped difficulty to [0, 6] via Math.max(0, Math.min(..., 6)).', 'PASS'],
                ['SEC-014', 'MEDIUM', 'HospitalLedger.sol', 'Emit audit event on authorizeDepartmentNode changes', 'FAIL', 'Declared & emitted DepartmentNodeAuthorizationUpdated event on signer updates.', 'PASS'],
                ['SEC-015', 'MEDIUM', 'HospitalLedger.sol', 'Pin exact Solidity compiler version (no floating ^)', 'FAIL', 'Pinned exact pragma solidity 0.8.39; matching locked solc@0.8.39 compiler.', 'PASS'],
                ['SEC-016', 'HIGH', 'ethereumClient.js,\nreportController.js', 'Surface explicit warning/degraded state on RPC outage (no null)', 'FAIL', 'Returned structured { anchored, checkedOnChain, degraded, warning } & logged ONCHAIN_DUPLICATE_CHECK_DEGRADED audit events.', 'PASS'],
                ['SEC-017', 'HIGH', 'package-lock.json', 'npm audit should report zero HIGH or CRITICAL CVEs', 'FAIL', 'Upgraded body-parser, multer, qs & overrode tmp>=0.2.7 with solc@0.8.39 -> 0 vulnerabilities across 305 packages.', 'PASS'],
                ['SEC-018', 'HIGH', '.gitignore', '.gitignore must exclude .env, private keys & service accounts', 'PASS', 'Already hardened — all local secret files excluded.', 'PASS'],
                ['SEC-019', 'HIGH', 'All source files', 'No hardcoded Gemini API keys or Ethereum private keys', 'PASS', 'Already clean — zero secrets in tracked repository files.', 'PASS'],
                ['SEC-020', 'MEDIUM', 'utils/ocrHelper.js', 'OCR worker must attach errorHandler/timeout against corrupt images', 'PASS', 'Already hardened in Part 2 (BUG-025 remediation).', 'PASS']
            ],
            [40, 38, 76, 117, 32, 148, 48],
            { fontSize: 6.7, rowPadY: 2.5, rowPadX: 3.2, highlightStatusCols: [4, 6], severityCol: 1 }
        );

        // =====================================================================
        // PAGE 4 — DEFERRED UI-SAFE DECISIONS & MULTI-SUITE VERIFICATION PROOF
        // =====================================================================
        sectionHeading('4', 'UI-Preservation Engineering Decision (SEC-006 & SEC-007 Backlog)');
        calloutBox(
            'Why SEC-006 (app.js Templates) & SEC-007 (Inline HTML Handlers) Were Deliberately Deferred',
            [
                '• Risk Assessment: public/js/app.js renders all 5 role dashboards, report tables, prescription pads, blockchain cards, and modals through 51 multi-line HTML templates, while 7 HTML files bind 86 interactive controls via inline handlers. Rewriting 1,500+ lines of working vanilla SPA DOM code without a frontend framework (React/Vue) carries high regression risk right before viva evaluation.',
                '• Safe Partial Cleanup Completed: All 3 standalone DOM sinks in public/js/shared.js (1) and public/js/verify.js (2) were safely rewritten to textContent / replaceChildren(), eliminating the ethNote HTML injection sink with zero visual change.',
                '• Active Compensating Controls: Every dynamic field interpolated in app.js passes through escapeHtml(), active Helmet CSP blocks external script loading and data exfiltration (connect-src \'self\'), and both items are formally tracked in docs/SECURITY_BACKLOG.md #4 for future component-framework migration.'
            ],
            COLORS.purpleSoft,
            COLORS.purple,
            COLORS.purple
        );

        sectionHeading('5', 'Consolidated Multi-Suite & Live Production Verification');
        bodyPara(
            'After applying all 11 SAST remediations, every automated quality gate — Part 3 SAST Audit, Part 2 Adversarial Bug-Hunter, Part 1/2 Project Regression Suite, npm CVE Audit, and Live Render Production Probing — was executed and verified cleanly:'
        );

        drawTable(
            ['Verification Gate', 'Suite / Endpoint Checked', 'Verified Result', 'Technical Evidence'],
            [
                ['1. SAST Security Audit\n(Harsh Kumar Singh, 1SI24CS064)', 'node --test security-sast-audit.test.cjs\n(SEC-001 through SEC-020)', 'PASS\n18 / 20 (90%)', 'Improved from 7/20 (35%) to 18/20 (90%); SAST 1 (5/5), SAST 3 (7/7), SAST 4 (4/4) all 100% GREEN; 2 UI-safe backlog items documented.'],
                ['2. npm Dependency CVE Audit\n(SEC-017 Lockfile Scan)', 'npm audit\n(305 production + transitive pkgs)', 'PASS\n0 CVEs', 'Eliminated 4 High (body-parser, multer, tmp, solc) + 1 Moderate (qs) vulnerabilities -> 0 critical, 0 high, 0 moderate, 0 low.'],
                ['3. Adversarial Bug-Hunter\n(Harsh Kumar Singh, 1SI24CS064)', 'node --test bug-hunter.test.cjs\n(BUG-001 through BUG-025)', 'PASS\n25 / 25 (100%)', 'Zero regressions against all 25 Part 2 exploit/crash tests (12.60s).'],
                ['4. Project Regression Suite\n(Security, API, Solidity & Cloud)', 'npm test\n(api.test.cjs + cloud-persistence)', 'PASS\n49 / 49 (100%)', 'All 49 tests pass including solc 0.8.39 compile, route-guard audit (with /api/auth/logout), AES-GCM, and Firebase hydration (11.76s).'],
                ['5. Live Render Deployment\n(sit-students-hospital-portal)', 'HTTPS /healthz, /, /portal, /reception,\n/api/blockchain/ledger, CSP & HSTS', 'PASS\n15 / 15 VALID', 'Confirmed live Content-Security-Policy & Strict-Transport-Security headers, HTTP 200 on all UI pages, LIVE_EVM_ONCHAIN, and 15/15 Firebase blocks VALID.']
            ],
            [124, 122, 70, contentW - 316],
            { fontSize: 7.35, rowPadY: 3.2, highlightStatusCols: [2] }
        );

        calloutBox(
            'Cumulative Security Posture Across All Three Reports (Part 1 + Part 2 + Part 3)',
            [
                '• Part 1 (c7ee8f8): 15 / 15 Core Security Audit Findings (F-01..F-15) fixed; Live Ethereum Sepolia + Firebase Firestore deployed.',
                '• Part 2 (2130a37 / 8aa3410): 25 / 25 Adversarial Bug-Hunter tests (Harsh Kumar Singh, 1SI24CS064) GREEN + Post-Launch Clinical/UI fixes.',
                '• Part 3 (SAST Remediation): 18 / 20 OWASP SAST checks GREEN, 0 npm CVEs, Helmet CSP + HSTS active, HttpOnly + sessionStorage sessions, 49 / 49 npm test GREEN, and 0 live UI regressions.'
            ],
            COLORS.greenSoft,
            COLORS.teal,
            COLORS.green
        );

        // Running headers & footers on pages 2..N
        const range = doc.bufferedPageRange();
        const totalPages = range.count;
        for (let i = 1; i < totalPages; i++) {
            doc.switchToPage(i);
            const savedBottom = doc.page.margins.bottom;
            doc.page.margins.bottom = 0;

            doc.font('Helvetica').fontSize(7.6).fillColor(COLORS.slate500)
                .text('SIT Students Hospital Portal — Static Security Audit (SAST) Report (Part 3)  •  SEC-001 to SEC-020', left, 22, { width: contentW - 85, lineBreak: false });
            doc.text('Dept. of CSE, SIT', left + contentW - 85, 22, { width: 85, align: 'right', lineBreak: false });
            doc.moveTo(left, 35).lineTo(left + contentW, 35).strokeColor(COLORS.slate200).lineWidth(0.5).stroke();

            doc.moveTo(left, pageH - 38).lineTo(left + contentW, pageH - 38).strokeColor(COLORS.slate200).lineWidth(0.5).stroke();
            doc.font('Helvetica').fontSize(7.6).fillColor(COLORS.slate500)
                .text('Remediation: Abdullah Saad Sharief (1SI24CS003)  •  SAST Testing: Harsh Kumar Singh (1SI24CS064)', left, pageH - 29, { width: contentW - 75, lineBreak: false });
            doc.text(`Page ${i + 1} of ${totalPages}`, left + contentW - 75, pageH - 29, { width: 75, align: 'right', lineBreak: false });

            doc.page.margins.bottom = savedBottom;
        }

        doc.end();
        outStream.on('finish', () => resolve({ path: OUT_PDF, pages: totalPages }));
        outStream.on('error', reject);
    });
}

generateSastReportPDF()
    .then(res => console.log(`[SAST Report PDF] Generated successfully: ${res.path} (${res.pages} pages)`))
    .catch(err => {
        console.error('[SAST Report PDF Error]:', err);
        process.exit(1);
    });
