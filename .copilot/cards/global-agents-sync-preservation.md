# Global AGENTS Sync Preservation

- Trigger: sync AGENTS, user-level AGENTS, project AGENTS merge, 项目同步, 先检查再 merge, .codex AGENTS, restore global blocks, CodeGraph, Graphify.
- Lesson: Repository `AGENTS.md` can omit user-global extensions; replacing `C:\Users\huangwen\.codex\AGENTS.md` wholesale loses those active runtime blocks. The same rule applies to target projects: `install:target --force` used to overwrite `AGENTS.md` and `.claude/settings.json`, so local sections (e.g. AOCI) and custom permissions had to be restored by hand.
- Rejected: not-recorded (legacy card; the rejected alternative was never captured before this field existed). Replacing the whole file and re-appending local text outside the installer was rejected in 2026-11-27: it depends on the operator remembering the backup, and line-ending changes can silently alter the preserved text.
- Next action: Next time syncing global AGENTS, first preserve named user-global blocks, then verify the repository body and each required marker appear exactly once; do not blindly replace the full global file. For target projects use the installer's built-in AGENTS check/merge: local headings with their markers are kept, an unmappable difference is a conflict that fails without writing, and settings are always merged.
- Encoding: Read and write both source and target explicitly as UTF-8; do not rely on PowerShell `Get-Content` default decoding for non-ASCII prompt text.
- Scope: project
- Related: `AGENTS.md`, `C:\Users\huangwen\.codex\AGENTS.md`, `scripts/install-devflow.js`, `scripts/validate-installer.js`
- Evidence: user-global and repository AGENTS files inspected during synchronization work. 2026-11-27: project installer now checks AGENTS before writing (merge local H2 sections + markers, conflict otherwise), `install:verify` covers merge/conflict/settings-under-force; verified on `D:\Project\ServerApi\KocTask` (AOCI block preserved) and `D:\Project\KocWebApi` (3 permissions kept).
- Evidence Level: L1
- Invalidation: Revise when the user-global extension locations or merge policy changes.
