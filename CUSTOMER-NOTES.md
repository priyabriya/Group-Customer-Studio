# Bench & Bolt customer notes

Selected customer: Maya Chen in the [repair-shop scenario](scenarios/repair-shop.md). Fictional customer practice. Scope A is the working proposal. The [single team record](../record.html#stories) holds the scope comparison, four stories, workflow and acceptance checks.

**Simulated feedback scenario.** A rider asks, “I wrote Friday. Should I bring the bike in then?” The coordinator needs a receipt that distinguishes a preferred day from an appointment. Proposed wording: “Preferred day (request only).” This illustrates a possible misunderstanding. A real person has yet to try the receipt.

**Pending agreement.** Team names, team-authored reason for the scope choice, approval of the four stories, protected finishing-week date and shared repository URL. At discovery, ask whether the receipt makes the next action clear.

**Change request.** Implemented as a bounded boolean flag. A coordinator can set
or clear Needs follow-up only while an inquiry is Pending review. It is not a
status or an automatic message. The flag survives restart and remains visible
but read-only after a decision. Automated evidence is in test_desk.py and
test_receipt.py. Real peer review is still pending.

**Evidence and acceptance.** See the [checks and open work](../record.html#checks). Customer acceptance, actual individual contributions and real peer issue/change/retest links are pending.

## Customer Change Request

Proposed change: Add a Needs follow-up flag to pending inquiries.

Decision: Proposed deferral until after the protected finishing week.

Impact:
- Data: Additional boolean field in SQLite.
- Interface: Controls to set and clear the flag.
- Testing: Flag persistence, visibility and restrictions.

Reason: Prioritize testing, documentation and completion
of the existing agreed workflow during finishing week.

Simulated customer approval of deferral: Pending.

## Final Customer Acceptance

### Actual verification - December 6, 2026

- BB-001: Cedar, city bike, brake rubs, Friday requested.
- Successfully moved from Pending review to Accepted to Completed.
- BB-002: Oak, city bike, broken chain.
- Attempt to complete a pending inquiry was correctly rejected.
- BB-002 remained Pending review after the rejected action.
- Both inquiries retained their details across separate app processes.
- Automated testing: 14 passed in 2.20 seconds.

### Simulated Customer Decision

Maya Chen conditionally accepts the demonstrated workflow.
The Needs follow-up flag is deferred because the protected
finishing week has started. The existing scope remains unchanged.

### Remaining Unverified Items

- Real peer usability testing and retest.
- Teammate cross-review evidence.
- Final GitHub Pages verification.

This acceptance is fictional customer feedback supported by
actual terminal demonstrations, not a real client endorsement.
