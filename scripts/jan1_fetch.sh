#!/bin/bash
# January 1, 2027: fetch every page the jan1_*.py drafts say to read first, strip each to text, and show
# what changed since the 2026-12-31 copies in /tmp/ahf31 (same file names). Delete with the drafts.
# usage: bash scripts/jan1_fetch.sh [outdir]     (default /tmp/ahf01; about two minutes)
# Then: grep -n 2027 /tmp/ahf01/<name>.txt, and read the page whole before writing "no 2027 offer posted".
# ponytail: one flat list, curl or headless Chrome by host; add a line here when a draft's docstring names a new page.
OUT=${1:-/tmp/ahf01}; OLD=/tmp/ahf31; mkdir -p "$OUT"; cd "$OUT" || exit 1
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
n=0
while read -r name url; do
  [ -z "$name" ] && continue
  case "$url" in
    *caesars.com*|*mgmresorts.com*|*boydgaming.com*|*fontainebleaulasvegas.com*)   # all four refuse curl
      "$CH" --headless=new --disable-gpu --user-agent="$UA" --virtual-time-budget=15000 --dump-dom "$url" > "$name.html" 2>/dev/null & ;;
    *) curl -sL -m 60 -A "$UA" -o "$name.html" -w "%{http_code} $name\n" "$url" & ;;
  esac
  n=$((n+1)); [ $((n % 6)) = 0 ] && wait
done <<'EOF'
c-terms       https://www.caesars.com/myrewards/promotions/terms-and-conditions
c-upgrade     https://www.caesars.com/myrewards/promotions/diamond-tier-upgrade
c-ac          https://www.caesars.com/caesars-ac/casino/promotions/diamond-tier-match
c-promos      https://www.caesars.com/myrewards/promotions
c-olympus     https://www.caesars.com/myrewards/olympus
c-earn        https://www.caesars.com/myrewards/earn-and-redeem
mgm-front     https://www.mgmresorts.com/en/mgm-rewards.html
mgm-accel     https://www.mgmresorts.com/en/mgm-rewards/daily-tier-status-accelerator.html
mgm-miles     https://www.mgmresorts.com/en/mgm-rewards/milestones.html
mgm-rules     https://www.mgmresorts.com/en/mgm-rewards/program-rules.html
rio-tier-match-caesars-rewards  https://www.riolasvegas.com/rio-rewards/tier-match-caesars-rewards
rio-rio-rewards                 https://www.riolasvegas.com/rio-rewards
rio-frequently-asked-questions  https://www.riolasvegas.com/frequently-asked-questions
rio-terms-of-use                https://www.riolasvegas.com/terms-of-use
ec            https://elcortezhotelcasino.com/gaming/club-cortez
c1            https://clubone.vegas/faqs
rw-new        https://www.rwlasvegas.com/gaming/casino-events/new-member-sign-up-promotion/
rw-events     https://www.rwlasvegas.com/gaming/casino-events/
rw-genting    https://www.rwlasvegas.com/genting-rewards/
rw-benefits   https://www.rwlasvegas.com/genting-rewards/tier-benefits
wynn-new      https://www.wynnlasvegas.com/casino/promotions/new-member
wynn-rewards  https://www.wynnlasvegas.com/wynn-rewards
wynn-terms    https://www.wynnlasvegas.com/terms/wynn-rewards
virgin-new    https://virginhotelslv.com/promotion/new-sign-up-offer/
virgin-promos https://virginhotelslv.com/casino/promotions/
fb-instant    https://www.fontainebleaulasvegas.com/rewards/instant-indulgence/
boyd-tiers    https://rewards.boydgaming.com/tier-benefits
boyd-carry    https://rewards.boydgaming.com/tier-benefits/carryover-tier-credits
EOF
wait
# Rio's match end date is only in its Official Rules PDF (the tier-match page shows no end date)
curl -sL -m 60 -A "$UA" -o rio-rules.pdf https://www.riolasvegas.com/wp-content/uploads/2026/06/Rio_Evergreen_Tier-Match_2026.pdf \
  && pdftotext -layout rio-rules.pdf rio-rules.txt && echo "== rio-rules (PDF): lines naming an end or 2027:" && grep -n -i -E "will end|2027" rio-rules.txt | cut -c1-200
python3 -I - "$OUT" "$OLD" <<'EOF'
import sys, re, html, pathlib, difflib
out, old = map(pathlib.Path, sys.argv[1:3])
for f in sorted(out.glob("*.html")):
    h = re.sub(r"(?s)<(script|style)[^>]*>.*?</\1>", " ", f.read_text(errors="ignore"))
    t = re.sub(r"\n\s*\n+", "\n", re.sub(r"[ \t\xa0]+", " ", html.unescape(re.sub(r"<[^>]+>", "\n", h))))
    f.with_suffix(".txt").write_text(t)
    o = old / (f.stem + ".txt")
    if len(t) < 1500:
        print(f"== {f.stem}: only {len(t)} characters, fetch it again (a short page is not 'nothing posted')")
    elif o.exists():
        d = [l for l in difflib.unified_diff(o.read_text().splitlines(), t.splitlines(), lineterm="", n=0)
             if l[:1] in "+-" and l[:3] not in ("+++", "---") and len(l) > 12]
        print(f"== {f.stem}: {len(d)} changed lines since 12-31"); [print("   ", l[:260]) for l in d[:25]]
    else:
        print(f"== {f.stem}: no 12-31 copy; lines naming 2027:"); [print("   ", l[:260]) for l in t.splitlines() if "2027" in l][:15]
EOF
