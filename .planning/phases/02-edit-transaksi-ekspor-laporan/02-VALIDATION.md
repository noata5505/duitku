---
phase: "2"
slug: "edit-transaksi-ekspor-laporan"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-20"
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest `~30.5.2` with `jest-expo ~58.0.17` preset |
| **Config file** | none separate — `"jest": { "preset": "jest-expo" }` in `package.json` |
| **Quick run command** | `npx jest src/__tests__/csv.test.ts src/__tests__/transactionRepository.test.ts --ci --runInBand` |
| **Full suite command** | `npx jest --ci --runInBand` |
| **Static gates** | `npx tsc --noEmit`, `npx expo lint` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run the quick run command; also `npx tsc --noEmit` after route/repository/screen changes (regenerate typed routes first).
- **After every plan wave:** Run `npx jest --ci --runInBand` + `npx tsc --noEmit` + `npx expo lint`.
- **Before `/gsd-verify-work`:** Full suite green, static gates green, Android UAT checklist completed.
- **Max feedback latency:** 120 seconds.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | P2-01–P2-06 | T-2-xx / — | TBD | unit / static / manual | `npx jest --ci --runInBand` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*
*Planner fills one row per task after PLAN.md files exist.*

---

## Wave 0 Requirements

- [ ] `src/__tests__/csv.test.ts` — CSV formatter, RFC 4180 escaping, formula-injection prefix (P2-04)
- [ ] `src/__tests__/transactionRepository.test.ts` — `getById` + `updateTransaction` against mocked `SQLiteDatabase` (P2-02)
- [ ] `npx expo install expo-file-system expo-sharing` — native modules (behind `checkpoint:human-verify`; legitimacy gate rated both `SUS`)
- [ ] Manual UAT fixture on Android device: at least one income and one expense row, plus a note containing comma/quote/newline or a formula-leading character

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Edit flow: open from List/Dashboard, prefill, locked type, validation, cancel writes nothing, save refreshes both screens | P2-01 / P2-03 | Requires native stack navigation, `useFocusEffect`, real SQLite; no RN render test library installed | Android UAT: open edit, change fields, press back → row unchanged; reopen, save → both screens updated |
| Export: scope query, zero-row alert, cache write, Android share sheet, dismissal not error, failure alert, busy state | P2-04 / P2-05 | Requires Android share chooser and native modules; `adb` not on PATH | Tap "Ekspor Laporan" unfiltered and filtered; open shared CSV; verify zero-row alert; force failure → alert; verify disabled/busy UI |
| Visual/a11y: 44×44 buttons, edit before delete, no clipping at 360dp, toolbar placement/tokens | P2-05 | Rendered UI required | Compare against `02-UI-SPEC.md` checklist |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
