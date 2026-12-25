# Stack record

Append-only. One line per push or sync of a layer: `<layer branch> <head commit> <pushed|rebased|foreign>`. The latest line for a layer is its expected commit. Freezes are recorded as `stack <number> frozen <layer> <reason>`.

fix/app-shell-polish c64bef30dbd38f813ec9617de78eaea9d5fffa71 pushed
