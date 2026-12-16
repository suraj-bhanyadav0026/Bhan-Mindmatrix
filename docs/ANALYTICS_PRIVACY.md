# ANALYTICS PRIVACY & RESEARCH ETHICS SPECIFICATION
## Project: BHAN MINDMATRIX
### Milestone 2 Specification — Phase 8

> **Document Version:** 2.0.0  
> **Date:** November 20, 2026  
> **Brand Identity:** BHAN MINDMATRIX (*"Explore. Think. Discover. Grow."*)  
> **Status:** Phase 8, Milestone 2 — Privacy, Technical Safeguards & Ethical Governance  

---

## 1. Statutory Alignment & Regulatory Analysis

### 1.1 Digital Personal Data Protection (DPDP) Act 2023 & Draft DPDP Rules 2025 (India)
The processing of child personal data in India is strictly governed by **Section 9 of the DPDP Act 2023**:
- **Section 9(1): Verifiable Parental Consent:** The Data Fiduciary shall, before processing any personal data of a child (individual under 18 years of age), obtain verifiable consent of the parent or lawful guardian in such manner as may be prescribed.
- **Section 9(2): Well-being Protection:** The Data Fiduciary shall not undertake any processing of personal data that is likely to cause any detrimental effect on the well-being of a child.
- **Section 9(3): Prohibition on Tracking and Behavioral Monitoring:** The Data Fiduciary shall not undertake tracking or behavioral monitoring of children or targeted advertising directed at children.
- **Section 9(4) & Draft Rules 2025: Educational Institution Exceptions:** While the central government may exempt certain classes of Data Fiduciaries (such as accredited schools or educational institutions for strictly defined educational purposes), **BHAN MINDMATRIX does not assume it automatically qualifies for any educational-institution exemption**. Until formal institutional agreements, regulatory qualifications, and explicit government notifications are established, BHAN MINDMATRIX treats all operations under the strictest standard of general Data Fiduciary obligations.

> [!CAUTION]
> **Statutory Rights vs. Internal Engineering Retention Targets:**
> - **Statutory Mandate:** The DPDP Act 2023 provides for data principals' rights to grievance redressal, correction, and erasure (Section 12), with timelines governed by statutory rules. **The DPDP Act does NOT specify a universal statutory 72-hour deletion requirement.**
> - **Proposed Internal Target:** The 72-hour timeline referenced in BHAN MINDMATRIX documentation is an **internal engineering Service Level Objective (SLO)** proposed by the engineering team to expedite consent-withdrawal purges. It must never be represented as a statutory legal requirement of the DPDP Act.

### 1.2 United States: Children's Online Privacy Protection Act (COPPA)
- Applies to operators of online services directed to children under 13.
- Requires verifiable parental consent prior to collection, use, or disclosure of personal information from children.
- Strict data minimization: only collect what is reasonably necessary to participate in the educational activity.

### 1.3 European Union: General Data Protection Regulation (GDPR-K)
- Article 8 imposes conditions applicable to children's consent in relation to information society services.
- Articles 15–20 protect data subject rights (access, rectification, erasure/right to be forgotten, restriction of processing).

---

## 2. Technical Safeguards vs. Legal Compliance

> [!WARNING]
> **Distinction Between Technical Architecture and Legal Compliance:**
> Implementing cryptographic pseudonymization, role-based access control, and differential aggregation represents **technical privacy safeguards**. It does **not** constitute legal certification or a guarantee of statutory compliance.
> BHAN MINDMATRIX must **not** be described as formally "legally certified" or "statutorily compliant" without formal independent evaluation by qualified legal counsel specialized in Indian and international data protection laws.

### Synthetic Data Mandate for Development & Demonstrations
Until formal legal agreements, verifiable parental consent integrations, and institutional data processing agreements are finalized:
- **All development, integration testing, algorithmic validation, and system demonstrations must strictly utilize synthetically generated data records.**
- All test payloads, fixtures, and seeded profiles must be explicitly tagged with:
  ```json
  {
    "dataSource": "synthetic_demonstration",
    "isSynthetic": true,
    "disclaimer": "Generated for engineering testing and educational demonstration only."
  }
  ```
- No real child personal data shall be ingested or processed in development or staging environments.

---

## 3. Role-Based Access Control (RBAC) Matrix for Analytics

Access to analytical data is strictly compartmentalized by role and cryptographically verified at the API gateway:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              ANALYTICS ACCESS MATRIX                                   │
├─────────────┬──────────────────────────────────────────────────────────────────────────┤
│ User Role   │ Authorized Analytical Scope                                              │
├─────────────┼──────────────────────────────────────────────────────────────────────────┤
│ Student     │ Own personal formative profile, badges, and learning progress.           │
│             │ Zero access to peer profiles or competitive rankings.                   │
├─────────────┼──────────────────────────────────────────────────────────────────────────┤
│ Parent      │ Strictly scoped to linked, verified children via requireParentOfChild.   │
│             │ Formative learning progress, voluntary exploration breadth, and habits. │
├─────────────┼──────────────────────────────────────────────────────────────────────────┤
│ Teacher     │ Strictly scoped to assigned classes via requireTeacherOfClass.           │
│             │ Aggregated class challenge performance and concept mastery distributions.│
│             │ Individual profiles require linked class roster membership.              │
├─────────────┼──────────────────────────────────────────────────────────────────────────┤
│ Researcher  │ Aggregated, de-identified research cohorts ($k \ge 5$) via pseudonyms.   │
│             │ Zero direct identifiers; study-specific pseudonyms only.                 │
├─────────────┼──────────────────────────────────────────────────────────────────────────┤
│ Admin       │ System operational metrics, aggregate throughput, error rates, audit log.│
│             │ Zero access to child individual telemetry or formative radar data.       │
└─────────────┴──────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Researcher De-Identification & Re-Identification Risk Analysis

To facilitate valid educational and cognitive science research without compromising child privacy, the platform applies multi-layered technical protections:

### 4.1 Prohibited Attributes (`PROHIBITED_RESEARCH_FIELDS`)
The following fields are strictly excluded from all researcher queries and export streams:
- Student Name / Display Name / Real Name
- Account Email & Parent/Guardian Email
- Physical Address, Postal Code, School Name
- Phone Numbers
- Operational User IDs (`userId`, `guardianId`, `classId`)
- IP Addresses, Geolocation Coordinates
- Device Fingerprints, MAC Addresses, User-Agent Strings

### 4.2 Study-Specific Pseudonymization Architecture
To permit longitudinal learning curves while preventing cross-dataset linkage:
$$\text{studySubjectId} = \text{HMAC-SHA256}(\text{studentId}, \text{STUDY\_RESEARCH\_PEPPER})$$
1. **Longitudinal Analysis Within Study:** Within a single approved research study, a student maintains a stable `studySubjectId`, enabling researchers to observe learning trajectories over weeks.
2. **Cross-Study Unlinkability:** Different studies use distinct cryptographic peppers. A child participating in Study A and Study B receives uncorrelated pseudonyms that cannot be linked across studies.
3. **Key Management & KMS Isolation:** `STUDY_RESEARCH_PEPPER` is held in an isolated Key Management Service (KMS), strictly segregated from production application databases. Researchers never receive or access the pepper.
4. **Pepper Revocation:** Upon study completion, the specific study pepper is permanently retired, mathematically breaking any future link between student accounts and research records.

### 4.3 Honest Appraisal of $k$-Anonymity & Residual Risks

> [!CAUTION]
> **$k$-Anonymity ($k \ge 5$) Is NOT a Guarantee of Anonymity:**
> A minimum cohort threshold ($k \ge 5$) suppresses results where fewer than 5 individuals match a query. However, $k$-anonymity does **not** provide mathematical immunity against re-identification:
> 
> 1. **Small Cohort Homogeneity:** If all 5 children in a cell share the same outcome (e.g., 100% incorrect on a challenge), an attacker with background knowledge knows every participant in that cohort failed, violating attribute privacy.
> 2. **Quasi-Identifier Linkage:** Auxiliary knowledge (e.g., knowing an 8-year-old in a specific rural school district plays *Robot Maze* at 4:00 PM) can be cross-referenced with coarse attributes (Grade 3, general timestamp) to deanonymize records.
> 3. **Overlapping Longitudinal Queries:** Issuing multiple intersecting queries over different time windows can isolate single individuals through difference attacks (e.g. Query at 3:00 PM has 6 students, Query at 4:00 PM has 5 students with identical profiles except one new student).
> 
> **Required Additional Defense-in-Depth:**
> - Timestamp fuzzing: All research timestamps are rounded to the nearest hour ($HH:00$).
> - Age binning: Exact date of birth is never exported; only broad grade bands are exposed.
> - Query rate-limiting and audit logging of all researcher query patterns.

---

## 5. Scoped Guardian & Educator Verification

### 5.1 Parent-Child Scoping (`requireParentOfChild`)
- At login, a parent's JWT encodes their authenticated `userId`.
- Any request to `/api/v1/analytics/parent/child/:childId` queries `ConsentRecord` and `StudentProfile` to verify `profile.guardianId === req.user.id` and `consent.status === 'verified'`.
- Access attempts to unlinked children trigger immediate `403 Forbidden` and append an entry to `AuditLog`.

### 5.2 Teacher-Class Scoping (`requireTeacherOfClass`)
- Requests to `/api/v1/analytics/teacher/class/:classId` verify that `class.teacherId === req.user.id`.
- The teacher can only view analytics for students whose `_id` is contained within `class.studentIds`.
- Cross-class or cross-school lookups are blocked at the middleware layer.

---

## 6. Consent Lifecycle & Proposed Retention Architecture

1. **Pending Consent:** Accounts awaiting guardian verification remain in `pending_consent`. Analytics engines strictly ignore unverified accounts.
2. **Consent Withdrawal Workflow:** If a parent invokes `POST /api/v1/auth/consent/withdraw`:
   - `ConsentRecord.revokedAt` is populated with the current timestamp.
   - Student account status immediately transitions to `suspended`.
   - All active refresh token families for the student are invalidated.
   - The student's telemetry is instantly disconnected from live analytical feeds.
3. **Proposed Engineering Retention SLOs (Non-Statutory Targets):**
   - **Live Analytics Disconnection:** Immediate ($< 1$ second upon consent withdrawal).
   - **Ephemeral Micro-Events (`BehaviourEvent`):** Retained for a maximum of 90 days for pipeline stabilization, then aggregated or purged.
   - **Account Purge SLO:** Engineering target to complete permanent anonymization or deletion within 72 hours of a confirmed right-to-erasure request.
   - **Longitudinal Attempts:** Retained only for the active pedagogical lifecycle while verified guardian consent remains active.
