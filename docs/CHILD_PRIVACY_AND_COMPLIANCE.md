# CHILD DATA PRIVACY & REGULATORY GOVERNANCE
## Project: BHAN MINDMATRIX

> **Document Version:** 1.0.0  
> **Date:** November 20, 2026  
> **Classification:** Educational Data Governance & Compliance Specification  
> **Important Legal Notice:** Technical architecture safeguards support regulatory alignment but do not constitute legal compliance certification. Continuous operational audits and institutional legal reviews remain necessary.

---

## 1. Regulatory Frameworks & Architectural Safeguards

BHAN MINDMATRIX is designed from the ground up to respect global and Indian educational privacy mandates, ensuring that child users are protected from commercial surveillance, unauthorized data disclosure, and psychological profiling.

```mermaid
flowchart TD
    Child[Underage Student Account] --> Gate{Age Bracket Check}
    Gate -->|Under 16 / 18| PendingState[Status: pending_consent]
    PendingState --> Token[Cryptographic Digital Consent Link Sent to Guardian]
    Token --> Verified{Guardian Verifies}
    Verified -->|Granted| ActiveState[Account Activated]
    Verified -->|Denied / Expired| Purged[Data Auto-Purged]

    ActiveState --> Telemetry[Cognitive Game Telemetry]
    Telemetry --> DeIdentify[PII Stripped: Zero Email / Zero Real Name / Zero IP]
    DeIdentify --> ResearchLake[(De-Identified Scientific Analytics Store)]
```

---

## 2. Indian Digital Personal Data Protection (DPDP) Act, 2023

### Section 9 Compliance Alignment (Processing of Personal Data of Children)
1. **Verifiable Parental Consent (VPC):**
   * *Statutory Requirement:* Prior verifiable consent of parent or lawful guardian is mandatory before processing any personal data of a child (individual who has not completed eighteen years of age).
   * *Technical Implementation:* The platform enforces `status: 'pending_consent'` on all student accounts where age is under 18, generating a time-limited verification token dispatched to a verified guardian email. The account cannot be used for multi-session data persistence until consent is verified.
2. **Prohibition of Detrimental Processing:**
   * *Statutory Requirement:* Data fiduciaries shall not undertake any processing of personal data that is likely to cause any detrimental effect on the well-being of a child.
   * *Technical Implementation:* The platform explicitly disclaims diagnostic claims. Mini-game performance is presented constructively as skill mastery, preventing self-esteem harm.
3. **Prohibition of Behavioral Tracking & Targeted Advertising:**
   * *Statutory Requirement:* Data fiduciaries shall not undertake tracking or behavioral monitoring of children or targeted advertising directed at children.
   * *Technical Implementation:* BHAN MINDMATRIX contains **zero advertising**, zero third-party trackers, and zero cross-site cookies. Behavioral telemetry captured is strictly localized to in-game problem-solving physics (e.g. tile movements, active solving time) for real-time pedagogical difficulty scaffolding, and is never monetized or linked to commercial profiles.

---

## 3. United States COPPA (Children's Online Privacy Protection Act)

1. **Direct Notice to Parents:** Prior to collecting personal information from a child under 13, clear digital notice is provided to the parent detailing collection categories and rights.
2. **Parental Revocation:** Parents maintain access to a secure console where they can review all data collected from their linked child and trigger immediate data deletion (`right_to_be_forgotten`).
3. **Data Minimization:** No child is required to provide more personal information than is reasonably necessary to participate in educational mini-games. Usernames are pseudonymized display handles.

---

## 4. European Union GDPR-K (General Data Protection Regulation — Article 8)

1. **Lawful Basis & Digital Age of Consent:** Respects national age thresholds (13–16 years) with digital guardian verification.
2. **Right to Erasure (Article 17):** Guardian-triggered deletion immediately purges profile records and anonymizes historical game sessions.
3. **Data Protection by Design & Default (Article 25):** Strict role-based isolation guards student data from teachers of other classrooms, unlinked parents, and researchers.

---

## 5. Summary of Technical Safeguards Implemented

| Safeguard Dimension | Technical Architecture Mechanism | Verification Status |
|---|---|---|
| **Password Storage** | Bcrypt hash with work factor $\ge 12$. | Verified in `test_phase_5_auth_rbac.py` |
| **Session Integrity** | HttpOnly, SameSite=Strict cookies; Refresh token rotation with reuse detection. | Verified in `TokenManager.ts` |
| **Cross-Account Leakage** | Scoped middleware (`requireParentOfChild`, `requireTeacherOfClass`). | Verified in `auth.ts` |
| **PII Minimization** | Researcher export endpoints strip names, emails, and IPs. | Verified in `researcherController.ts` |
| **Audit Logging** | Immutable `AuditLog` collection recording access attempts and consent actions. | Verified in `AuditLog.ts` |
| **Abuse Protection** | Rate limiting mounted on auth and password reset routes. | Verified in `authRoutes.ts` |
