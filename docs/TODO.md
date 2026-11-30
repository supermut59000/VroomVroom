# VroomVroom — TODO

Prioritized feature and improvement checklist. Edit, reorder, add, or delete freely.

**Priority**: P0 = critical, P1 = important, P2 = nice to have
**Effort**: S = small (<2h), M = medium (2-6h), L = large (6h+)

---

## Code Fixes & Improvements

- [ ] [#6] **`.env` in git history cleanup** — `P1` `S` (**priority raised 2026-11-09: the leak is now
  PUBLIC**, not private-repo-only — an accidental `git add -A` committed `.env.docker` (MariaDB
  credentials) and `frontend-react/android/key.properties` (upload keystore password) to the public
  `gh-pages` branch). `git filter-repo` to strip them from history, force push, **rotate the MariaDB
  password** and regenerate `~/.keys/vroomvroom-upload.jks` before any Play Console upload.
  See `docs/agent-playbook-mobile.md` §6.11.
