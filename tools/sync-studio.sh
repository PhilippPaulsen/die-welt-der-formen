#!/usr/bin/env bash
# Task 132: copy the RUNTIME files of world_of_forms_generator into studio/ (reproducible, idempotent).
#
#   tools/sync-studio.sh [<generator-commit-ish>] [--dry-run] [--gen <path-to-generator-repo>]
#
# - Task 162 (script v4): also presets/manifest.json and presets/<slug>.session.json (the A2 presets). NOT presets/quellen/ (the exports are sources, not runtime files).
# - Task 230 (script v5): also export-meta.js (generator task 240, the origin note in PNG and SVG exports; index.html loads it).
# - Task 307b (script v6): gallery/ (the SVG catalog, removed in generator task 319e) is no longer copied; the reference check also follows data-worker= and the
#   importScripts() of the register worker; the register and Form organ files are required; CN-1: one cache name in the three pages, greater than the live one;
#   --dry-run compares by checksum (-c), prints every line and a summary. A rollback is a git revert of the sync commit, not a sync of an older commit.
# - Reads from a COMMIT (git ls-tree / git archive), never from the working tree: untracked or ignored
#   files (docs/quellen, reports/*-bilder, fonts) can not end up in studio/.
# - ALLOWLIST, not a blocklist. Not copied: .git, tasks/, reports/, docs/, tools/ (except
#   tools/gallery/combinations.js, needed by gallery.html), tests, assets/ (fonts!), Claude.md, .claude/, usage.csv.
# - Guard: aborts if a font file or assets/fonts is in the copy. Fonts are served from https://bachmann-paulsen.de/fonts/.
# - Check: every local script/link/import-map target of the pages in studio/ must exist.
# - rsync --delete acts ONLY inside studio/. Run --dry-run first.
# - Writes studio/SYNC.md (source SHA, date, file count, size); left untouched if nothing else changed.
set -euo pipefail

SCRIPT_VERSION=6
REPO="$(cd "$(dirname "$0")/.." && pwd)"
GEN="$(cd "$REPO/.." && pwd)/world_of_forms_generator"
REF=main
DRY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --gen) shift; GEN="$1" ;;
    -h|--help) sed -n 2,19p "$0"; exit 0 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) REF="$1" ;;
  esac
  shift
done

SHA="$(git -C "$GEN" rev-parse --verify "${REF}^{commit}")" || { echo "no such commit: $REF in $GEN" >&2; exit 1; }
REMOTE_NOTE="$(git -C "$GEN" remote get-url origin 2>/dev/null || echo 'https://github.com/PhilippPaulsen/world_of_forms_generator')"

INCLUDE='^(index\.html|style\.css|nav\.js|sketch\.js|export-meta\.js|ui[^/]*\.js|gallery\.html|gallery[^/]*\.js)$
^vendor/(p5-1\.9\.0\.js|p5-LICENSE\.txt|VERSIONS\.md)$
^core/[^/]+\.m?js$
^color-harmony/(ColorSpace|HarmonyGrammar|CompoundHarmony|ColorHarmonyEngine)\.js$
^color-harmony/ui/.+\.(mjs|css|html)$
^tools/gallery/combinations\.js$
^presets/manifest\.json$
^presets/[a-z0-9-]+\.session\.json$'
EXCLUDE='(^|/)(test[^/]*|[^/]*\.test\.m?js)$|(^|/)(build|serve)\.js$|\.(woff2?|otf|ttf)$|(^|/)assets/|^gallery/'

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
LIST="$TMP/files.txt"
git -C "$GEN" ls-tree -r --name-only "$SHA" | grep -E "$(printf '%s' "$INCLUDE" | paste -sd'|' -)" | grep -vE "$EXCLUDE" > "$LIST" || true
N="$(wc -l < "$LIST" | tr -d ' ')"
[ "$N" -gt 0 ] || { echo "empty file list" >&2; exit 1; }

mkdir "$TMP/out"
# shellcheck disable=SC2046
git -C "$GEN" archive "$SHA" -- $(tr '\n' ' ' < "$LIST") | tar -x -C "$TMP/out"

# Guard: no fonts
BAD="$(cd "$TMP/out" && find . \( -iname '*.woff' -o -iname '*.woff2' -o -iname '*.otf' -o -iname '*.ttf' -o -iname '*suisse*' -o -path '*/assets/*' \) -print)"
[ -z "$BAD" ] || { echo "GUARD: font or assets file in the copy:"; echo "$BAD"; exit 1; }

# Check: local references of the pages resolve inside the copy
MISSING=0
for page in index.html color-harmony/ui/index.html gallery.html; do
  base="$(dirname "$page")"
  refs="$(grep -oE '(src|href|data-worker)="[^"#]+"|"\./[^"]+": "[^"]+"' "$TMP/out/$page" | sed -E 's/^(src|href|data-worker)="//; s/"$//; s/.*": "//' | grep -vE '^(https?:|data:|mailto:)' | sed -E 's/\?.*$//' | sort -u)"
  while IFS= read -r r; do
    [ -n "$r" ] || continue
    [ -e "$TMP/out/$base/$r" ] || { echo "MISSING in copy: $page -> $r"; MISSING=1; }
  done <<< "$refs"
done
# v6: the files the register worker loads (importScripts, relative to the worker = studio/)
if [ -f "$TMP/out/gallery-register-worker.js" ]; then
  for r in $(grep -oE "'[^']+\.js' \+ v" "$TMP/out/gallery-register-worker.js" | sed -E "s/^'//; s/' \+ v$//"); do
    [ -e "$TMP/out/$r" ] || { echo "MISSING in copy: gallery-register-worker.js -> $r"; MISSING=1; }
  done
fi
[ "$MISSING" -eq 0 ] || { echo "reference check failed (extend the allowlist)"; exit 1; }

# Site hook (task 140): ONE line is put into the COPY of index.html (never into the generator source): it loads studio-site/site-nav.js, the website-owned menu and language
# switch (the way back to Start, Harmony, World, About). studio-site/ lies next to studio/, so rsync --delete (inside studio/ only) never touches it. Checked: the file exists,
# the page has a </body>, and the hook is in the copy exactly once afterwards. Not a patch of the generator: without this line the generator's own pages are unchanged.
HOOK='  <script src="../studio-site/site-nav.js" defer data-site-hook></script>'
[ -f "$REPO/studio-site/site-nav.js" ] && [ -f "$REPO/studio-site/site-nav.css" ] || { echo "site hook: studio-site/site-nav.js / .css missing in the website repo"; exit 1; }
grep -q 'data-site-hook' "$TMP/out/index.html" && { echo "site hook: the generator source already contains a data-site-hook line (it must not)"; exit 1; }
[ "$(grep -c '</body>' "$TMP/out/index.html")" -eq 1 ] || { echo "site hook: index.html needs exactly one </body>"; exit 1; }
python3 - "$TMP/out/index.html" "$HOOK" <<'PY'
import sys
p, hook = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
s = s.replace('</body>', hook + '\n</body>', 1)
open(p, 'w', encoding='utf-8').write(s)
PY
[ "$(grep -c 'data-site-hook' "$TMP/out/index.html")" -eq 1 ] || { echo "site hook: not exactly once in the copy"; exit 1; }
echo "site hook: studio-site/site-nav.js (1 line in index.html)"

# Check (task 135): files the page cannot work without must be in the copy. ui-mode.js (task 133, the interface mode) is loaded by index.html: the reference check above
# finds it only through the script tag, this names it, so a change of the allowlist that drops it fails here with a clear message.
for need in index.html style.css nav.js sketch.js ui-mode.js ui-i18n.js export-meta.js core/state.js core/session.js \
            gallery.html gallery-register.js gallery-register-worker.js gallery-organ.js ui-icons.js color-harmony/ui/LightnessMatch.mjs; do
  [ -e "$TMP/out/$need" ] || { echo "REQUIRED file missing in copy: $need (extend the allowlist)"; exit 1; }
done

# Check (task 162): the presets. The manifest is in the copy, every file it names is there, every session file is named by the manifest, and nothing of presets/quellen/ came along.
[ -e "$TMP/out/presets/manifest.json" ] || { echo "REQUIRED file missing in copy: presets/manifest.json (is the generator commit before task 160?)"; exit 1; }
python3 - "$TMP/out" <<'PY' || exit 1
import json, os, sys
root = sys.argv[1]
m = json.load(open(os.path.join(root, 'presets', 'manifest.json'), encoding='utf-8'))
named = {p['file'] for p in m['presets']}
have = {f for f in os.listdir(os.path.join(root, 'presets')) if f.endswith('.session.json')}
if named != have:
    print('presets check: manifest and session files differ: only in manifest %s, only in copy %s' % (sorted(named - have), sorted(have - named))); sys.exit(1)
if os.path.exists(os.path.join(root, 'presets', 'quellen')):
    print('presets check: presets/quellen/ is in the copy (it must not be)'); sys.exit(1)
print('presets check: ok (%d presets, %d listed)' % (len(m['presets']), sum(1 for p in m['presets'] if p['listed'])))
PY

# v6 (CN-1): one cache name in all ?v= of the three pages, and greater than the name of the live studio/index.html (when there is one)
CN="$(cat "$TMP/out/index.html" "$TMP/out/gallery.html" "$TMP/out/color-harmony/ui/index.html" | grep -oE '\?v=[0-9]{8}[a-z]+' | sort -u)"
[ "$(printf '%s\n' "$CN" | grep -c .)" -eq 1 ] || { echo "CN-1: more than one cache name in the copy: $(echo $CN)"; exit 1; }
CN="$(printf '%s' "$CN" | sed 's/^?v=//')"
LIVE_CN="$( [ -f "$REPO/studio/index.html" ] && grep -oE '\?v=[0-9]{8}[a-z]+' "$REPO/studio/index.html" | head -1 | sed 's/^?v=//' || true)"
if [ -n "$LIVE_CN" ] && [ "$CN" != "$LIVE_CN" ] && [[ ! "$CN" > "$LIVE_CN" ]]; then echo "CN-1: cache name $CN is not greater than the live $LIVE_CN"; exit 1; fi
echo "cache name: $CN (live: ${LIVE_CN:-none})"

SIZE_KB="$(du -sk "$TMP/out" | cut -f1)"
echo "source: $GEN @ $SHA"
echo "files:  $N   size: $((SIZE_KB / 1024)).$(( (SIZE_KB % 1024) * 10 / 1024 )) MB   guard: ok   reference check: ok"

mkdir -p "$REPO/studio"
if [ "$DRY" -eq 1 ]; then
  echo "--- dry run: rsync -a --delete --exclude SYNC.md (nothing written)"
  rsync -a -c --delete --dry-run --itemize-changes --exclude SYNC.md "$TMP/out/" "$REPO/studio/" | grep -vE '^\.d|^\.f' > "$TMP/dry.txt" || true
  cat "$TMP/dry.txt"
  echo "--- summary: new $(grep -c '^>f+++++++' "$TMP/dry.txt" || true), changed $(grep -c '^>fc' "$TMP/dry.txt" || true), deleted files $(grep '^\*deleting' "$TMP/dry.txt" | grep -vc '/$' || true)"
  rmdir "$REPO/studio" 2>/dev/null || true
  exit 0
fi

rsync -a --delete --exclude SYNC.md "$TMP/out/" "$REPO/studio/"

NEW="$TMP/SYNC.md"
cat > "$NEW" <<EOF
# studio/ is a generated copy. Do not edit here.

Regenerate with \`tools/sync-studio.sh [commit]\` (run \`--dry-run\` first). Changes belong in the generator repository.

- Source: $REMOTE_NOTE
- Commit: $SHA
- Files: $N (without this file)
- Size: ${SIZE_KB} KB
- Script version: $SCRIPT_VERSION
- Cache name: $CN
- Presets: presets/manifest.json and presets/*.session.json (the exports in presets/quellen/ stay in the generator)
- Site hook: one line in index.html loads ../studio-site/site-nav.js (website-owned menu and language switch; not in the generator)
- Synced (UTC): $(date -u +%Y-%m-%dT%H:%M:%SZ)
- Fonts: none. SuisseIntl is served from https://bachmann-paulsen.de/fonts/ (see style.css).
EOF
if [ -f "$REPO/studio/SYNC.md" ] && diff -q <(grep -v 'Synced (UTC)' "$NEW") <(grep -v 'Synced (UTC)' "$REPO/studio/SYNC.md") >/dev/null; then
  echo "SYNC.md unchanged (same commit, same files)"
else
  cp "$NEW" "$REPO/studio/SYNC.md"; echo "SYNC.md written"
fi
