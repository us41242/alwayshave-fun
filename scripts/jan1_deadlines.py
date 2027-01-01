#!/usr/bin/env python3
"""Draft of the January 1, 2027 roll-forward of /players-cards-compared/#deadlines and the homepage's deadline

FRESH READ 2026-12-31 by an agent that saw only the page, the draft and that morning's fetched sources. Full findings:
logs/daily/2026-12-31.md, "Fresh readers on the January 1 drafts". STILL TO FIX BEFORE --write:
  - Resorts World row 'to January 4, 2028' has no 'under today's rules' hedge (the tier gap page has one); 'MGM, Boyd, Resorts World and the Venetian work the same way' overstates Resorts World for the same reason
  - 'Two programs give some of the old balance back' now sits under a 2027-count table: MGM's rollover is published for 2026 into 2027 only. Say 'check its Milestones page for a 2027 version'
  - Station: the lede now carries the FAQ's 'Earned annually' conflict; the table row and the restart sentence still state six months flat
  (fixed 2026-12-31 evening: the Caesars benefit year in the lede is tied to its 2026 pages; 'opened a new count' with the carryovers named, on both pages; the lede says no program page prints a 2028 or 2029 date)
  - left stale by this script and the others, must land in the same push: contents link 'year-end deadlines', Sources 'Year-end deadlines, all read 2026-12-01', homepage 'two of those offers close on December 31' and the status-match tile, homepage '300,000 Tier Credits by December 31, 2026', 'New in December', #status-match 'by earning 2,500 Tier Credits by December 31' and 'Rio: a published match table, through December 31', the link 'Which cards matched' into an unrewritten #rio

pointers (written 2026-12-31). Same pattern and same warning as scripts/jan1_status_match.py and
scripts/jan1_match_pointers.py. Delete this file once it has been applied.

What it does. Five counts closed on December 31, 2026, so their rows move to the count that opened January 1
(Station's to its January to June period). The Resorts World (January 4) and Venetian (February 28) rows stay
as they are until they close. The tiers the closed counts set go into one sentence of the lede, built from the
old rows. No sentence here is a new fact: each is a tense change, or a date the rules already quoted in the
page's Sources line give when applied one year on. That only holds if the rules have not changed, so read these
on January 1 FIRST (curl with a browser user agent; headless Chrome --dump-dom for caesars.com and
mgmresorts.com). The addresses are the ones our own pages cite:

  1. caesars.com/myrewards/earn-and-redeem  (still "reset to 0 on January 1"? earning year, the 2027 footnote)
     and the Benefits Overview (does it now date 2027 benefits February 1, 2027 to January 31, 2028?)
  2. mgmresorts.com/en/mgm-rewards (Earn FAQ: earning year, benefit year), /milestones.html (what 2027 earns
     toward 2028) and /daily-tier-status-accelerator.html (still to March 31, 2027?)
  3. wynnlasvegas.com/terms/wynn-rewards section 29 (valid from the date attained, reset January 1, February 1
     through January 31) and wynnlasvegas.com/wynn-rewards (Platinum still 7,000?)
  4. rewards.boydgaming.com/faq and /tier-benefits/carryover-tier-credits (carryover by January 30; "at least")
  5. stationcasinos.com/my-rewards-boarding-pass/ (periods January 1 to June 30 and July 1 to December 31,
     status kept for the next 6 months; the page's own conflict with its FAQ is on /station-boarding-pass-tiers/)
  6. rwlasvegas.com/genting-rewards, /earn-redeem, /tier-benefits, /disclaimer (reset at the start of the
     gaming day January 5; Resorts World Rewards replaces Genting Rewards February 1: are the details posted?)
  7. venetianlasvegas.com/venetian-rewards/terms-and-conditions.html (tier year March 1 to the last day of February)
  8. riolasvegas.com/rio-rewards/tier-match-caesars-rewards and its "Official Rules" link (a 2027 Tier Match?
     the Rio bullet below is past tense only; its own claim covers #rio and the #status-match bullet)
  9. caesars.com/myrewards/promotions (a successor to Earn for Next Year?) and caesars.com/myrewards/olympus

If any of them has changed a period, a threshold or a carryover, do not apply the matching edit: write the new
rule up instead. If MGM's Milestones page now words the rollover for 2027 into 2028, the bold MGM sentence
(left as it is here, true for the count that just closed) needs that added.

usage: python3 scripts/jan1_deadlines.py            dry run: writes the two drafts to /tmp/jan1-deadlines/ and runs on
                                                    them every guard in check_all.sh that takes $PC or $HM
       python3 scripts/jan1_deadlines.py --write    edits guides/players-cards-compared/index.html and index.html
It fits before or after jan1_match_pointers.py (tested both orders 2026-12-31); neither repeats the other's edits.

After --write, in the same commit:
  - scripts/check_deadlines.js. Y cannot simply become 2027: Resorts World and the Venetian are still on the
    2026 count, so ROWS needs a year per row (Y + 1 for the five rolled rows) until those two close. Station's
    row is now [D(2027, 6, 30), ' (January to June period)', 'The next six months, to December 31, 2027'].
    The restart check: January 1 now has four programs, July 1 has Station. Its tier-page sentences carry the
    year too ("benefit year February 1, 2027 to January 31, 2028" on the MGM page, "runs through the end of
    January 2028" on Wynn's): either those pages are rolled the same session or the row checks the rule
    without the year. Pins to change: the 'restarts at zero the day after it closes: January 1 at five
    programs...' sentence, 'Five of the seven programs on this page stop counting on December 31', both Wynn
    example sentences (now January 2, 2027 first, then December 30, 2027, both to January 31, 2029),
    'earn 1,250 Tier Credits in December' (now 'earned'), and 'read on 2026-12-01' / 'Year-end deadlines, all
    read 2026-12-01' once the read date moves.
  - scripts/check_tier_reset.js pins seven strings of this table ('Caesars Rewards December 31, 2026 February
    1, 2027 to January 31, 2028' and the rest). Change them with the tier gap page's own January 1 draft.
  - scripts/check_dated_claims.py: remove the 2026-12-31 entries the dry run lists as "needle gone"
    (#deadlines, and the homepage ones this covers), and add 2027-01-04 (Resorts World row and the dining
    credit bullet), 2027-02-28 (Venetian row), 2027-01-31 (Boyd and MGM "allow until" bullet) and 2027-06-30
    (Station row).
  - llms.txt, the players cards line: "the day the 2026 tier count closes (December 31 for Caesars, MGM, Boyd,
    Wynn and Station's July-December period; ...)" and "(to January 31, 2028 at Caesars, MGM and Wynn)".
    README.md repeats the homepage "Year-end deadlines" wording: grep it.
  - then the fact-check consult and two fresh readers before the push. Nothing here has had a fresh read.

Not covered, rewrite by hand the same session:
  - the Sources line "Year-end deadlines, all read 2026-12-01" and the lede's "read on 2026-12-01": add the
    January 1 read date once the nine reads above are done
  - the table-of-contents link text "year-end deadlines" at the top of the players cards page
  - the homepage ranked tier table's "300,000 Tier Credits by December 31, 2026" (jan1_mgm_olympus.py lists it)
  - the homepage tile for /status-match/ and the match clause of the line under the lede (jan1_match_pointers.py)
  - #rio, #sign-up and #sign-up-more on the players cards page (their own dated claims)
  - the link text "The Olympus page" in the last list: give it the 2027 line once Caesars publishes one
"""
import pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PC, HM = "guides/players-cards-compared/index.html", "index.html"
TD = "<td>From the day you reach it to <b>"

# (file, old, new, times the old text must appear)
EDITS = [
    # lede: the five closed counts, the two still open, and the tiers the closed counts set (from the old rows)
    (PC, "<p>Five of the seven programs on this page stop counting on <b>December 31</b>. Resorts World counts until <b>January 4</b> and the Venetian until <b>the end of February</b>. Station counts in half-years, so December 31 closes its second period of 2026. Every date below is from the program&rsquo;s own pages, read on 2026-12-01.</p>",
     "<p>Five of the seven programs on this page stopped counting for 2026 on <b>December 31</b> and opened a new count on January 1, 2027 (Boyd and MGM carry part of the old balance into it, below). Two 2026 counts are still open: Resorts World counts until <b>January 4, 2027</b> and the Venetian until <b>the end of February</b>. Station counts in half-years, so the count it opened on January 1 closes on June 30, 2027. Every date below is from the program&rsquo;s own pages, read on 2026-12-01, applied to the count that is open now. No program page prints a 2028 or 2029 date: those are its rules applied one year on, and they hold only while the rules do.</p>\n"
     "<p>The counts that closed on December 31, 2026 set these tiers: at Caesars, February 1, 2027 to January 31, 2028, the benefit year its 2026 pages give; at MGM and Wynn, to January 31, 2028; at Boyd, to at least the end of 2027; at Station, for its July to December period, to June 30, 2027 by its Boarding Pass page (its FAQ calls the credits &ldquo;Earned annually&rdquo;: <a href=\"/tier-credits-reset/#last-day\">both wordings</a>). If the closed count did not reach your tier again, see <a href=\"/tier-credits-reset/#after-reset\">when the tier on your card ends</a>.</p>", 1),

    # table: five rows to the count that opened January 1; Resorts World and Venetian rows untouched
    (PC, "<td>December 31, 2026</td><td>February 1, 2027 to <b>January 31, 2028</b></td></tr>",
     "<td>December 31, 2027</td><td>February 1, 2028 to <b>January 31, 2029</b>, if Caesars keeps its February-to-January benefit year</td></tr>", 1),
    (PC, "<td>December 31, 2026</td>" + TD + "January 31, 2028</b></td></tr>",
     "<td>December 31, 2027</td>" + TD + "January 31, 2029</b></td></tr>", 2),          # MGM and Wynn
    (PC, "<td>December 31, 2026</td>" + TD + "the end of 2027</b></td></tr>",
     "<td>December 31, 2027</td>" + TD + "the end of 2028</b> at least</td></tr>", 1),
    (PC, "<td>December 31, 2026 (July to December period)</td><td>The next six months, to <b>June 30, 2027</b></td></tr>",
     "<td>June 30, 2027 (January to June period)</td><td>The next six months, to <b>December 31, 2027</b></td></tr>", 1),

    # restart paragraph: Station's next restart is July 1; the MGM sentence stays word for word
    (PC, "<p>Each count restarts at zero the day after it closes: January 1 at five programs, January 5 at Resorts World, March 1 at the Venetian. Two programs",
     "<p>Each count restarts at zero the day after it closes. Five did on January 1, 2027, and Station&rsquo;s next restart is July 1. Resorts World restarts on January 5 and the Venetian on March 1. Two programs", 1),
    (PC, "Caesars has a separate December promotion that <a href=\"/caesars-diamond/#earn-for-next-year\">adds a fifth of new credits to 2027</a>.</p>",
     "Caesars had a separate December promotion that <a href=\"/caesars-diamond/#earn-for-next-year\">added a fifth of new credits to 2027</a>.</p>", 1),

    # the Wynn example, same rule, this year's dates
    (PC, "So Wynn Platinum reached on December 30, 2026 runs 13 months, to January 31, 2028. Reached on January 2, 2027 it runs almost 25, to January 31, 2029, for the same 7,000 Tier Credits.",
     "So Wynn Platinum reached on January 2, 2027 runs almost 25 months, to January 31, 2029. Reached on December 30, 2027 it runs 13, to the same day, for the same 7,000 Tier Credits.", 1),
    (PC, "<p><b>What changes after the restart?</b> <a href=\"/players-card-changes/\">", "<p><b>What changes in 2027?</b> <a href=\"/players-card-changes/\">", 1),

    # the December rule becomes the January rule
    (PC, "<p>That gives a plain rule for December. <b>If you are close, finish:</b> apart from the Boyd and MGM carryovers, the credits you have already earned are worth nothing after the restart. <b>If you are starting from zero</b> at Wynn, Boyd, Resorts World or the Venetian, <b>wait for the restart</b>, and the same play buys a second year. MGM no longer pulls the other way: its Daily Tier Status Accelerator, which makes Gold one $10,000 day instead of $18,750 of spend, was due to end on December 31, 2026, and MGM&rsquo;s page, read 2026-12-21, now runs it to March 31, 2027. The same day in January, February or March costs the same and holds the tier a year longer, to January 31, 2029.</p>",
     "<p>That gives a plain rule for January. At Wynn, MGM and Boyd the restart has happened, so a tier reached now is held longest: to January 31, 2029 at Wynn and MGM, and to at least the end of 2028 at Boyd. At Resorts World and the Venetian the 2026 count is still open. <b>If you are close there, finish:</b> the credits you have already earned are worth nothing after the restart. <b>If you are starting from zero</b> at the Venetian, <b>wait for the restart</b>, and the same play buys a second year. At Resorts World, Genting Rewards becomes Resorts World Rewards on February 1, and until the new rules are out nothing says what a tier earned from January 5 is worth after that. <a href=\"/players-card-changes/#resorts-world\">Wait for them before starting a count there</a>. MGM&rsquo;s Daily Tier Status Accelerator, which makes Gold one $10,000 day instead of $18,750 of spend, was due to end on December 31, 2026, and MGM&rsquo;s page, read 2026-12-21, now runs it to March 31, 2027. A bonus day in January, February or March holds the tier to January 31, 2029.</p>", 1),

    # the list: what ended, in the past tense; the three items still running are left alone
    (PC, "<p>What else ends with the year:</p>", "<p>What ended with the year, and what is still running:</p>", 1),
    (PC, "<li><b>Caesars Diamond Tier Match</b> closes to new members on December 31, 2026 (at 11:59 p.m. PT, by Caesars&rsquo; promotion page). Matched December 1 to 30, the upgrade lasts to January 31, 2027 unless you earn 1,250 Tier Credits in December, which extends it to January 31, 2028. The extension chart&rsquo;s last row is &ldquo;December 1 - 30&rdquo;, so it has no row for a match made on December 31. <a href=\"/status-match/#last-days\">Matching on December 29, 30 or 31</a>. <a href=\"#status-match\">How the match works</a>.</li>",
     "<li><b>Caesars Diamond Tier Match</b> closed to new members on December 31, 2026 (at 11:59 p.m. PT, by Caesars&rsquo; promotion page). Matched December 1 to 30, the upgrade lasts to January 31, 2027 unless you earned 1,250 Tier Credits in December, which extends it to January 31, 2028. The extension chart&rsquo;s last row is &ldquo;December 1 - 30&rdquo;, so it has no row for a match made on December 31. <a href=\"/status-match/#last-days\">If you matched in the last days of December</a>. <a href=\"#status-match\">How the match worked</a>.</li>", 1),
    (PC, "<li><b>Rio&rsquo;s Tier Match Offer</b> ends December 31, 2026 under its posted rules, and a matched tier lasts 90 days. <a href=\"#rio\">Which cards match</a>.</li>",
     "<li><b>Rio&rsquo;s Tier Match Offer</b> ended December 31, 2026 under its posted rules. A tier matched under it lasts 90 days. <a href=\"#rio\">Which cards matched</a>.</li>", 1),
    (PC, "<li><b>Caesars Olympus</b> needs 300,000 Tier Credits by December 31, 2026. <a href=\"/caesars-olympus/\">What that costs</a>.</li>",
     "<li><b>Caesars Olympus</b> needed 300,000 Tier Credits by December 31, 2026. <a href=\"/caesars-olympus/\">The Olympus page</a>.</li>", 1),
    (PC, "<li><b>The Venetian&rsquo;s Grazie Gifts Points</b> can only be spent at the December 14 to 20, 2026 event and are gone after it.",
     "<li><b>The Venetian&rsquo;s Grazie Gifts Points</b> could only be spent at the December 14 to 20, 2026 event and were gone after it.", 1),

    # homepage: the line under the lede (the match clause in the middle of it belongs to jan1_match_pointers.py)
    (HM, "<p>New this week: <a href=\"/players-cards-compared/#sign-up\">", "<p>New in December: <a href=\"/players-cards-compared/#sign-up\">", 1),
    (HM, "Short of a tier with the year ending? <a href=\"/tier-credits-reset/\">The deadline, the cost of the gap and what carries over, for eight cards</a>.",
     "Short of a tier? <a href=\"/tier-credits-reset/\">The deadline, the cost of the gap and what carries over, for eight cards</a>, and <a href=\"/tier-credits-reset/#after-reset\">when the tier on your card ends</a> now that most counts have restarted.", 1),
    (HM, "New today: <a href=\"/tier-benefits-expire/\">when tier benefits expire</a>. The Caesars Diamond dinner",
     "And <a href=\"/tier-benefits-expire/\">when tier benefits expire</a>. The Caesars Diamond dinner", 1),
    # homepage tile for the tier gap page
    (HM, "<p>Eight cards: the deadline, the cost of the gap, and what carries over. Six counts close December 31.</p>",
     "<p>Eight cards: the deadline, the cost of the gap, and what carries over.</p>", 1),
    # homepage pointer to #deadlines
    (HM, "<p><b>Year-end deadlines.</b> Five of these programs stop counting on December 31: Caesars, MGM, Boyd, Wynn, and Station&rsquo;s second half-year. Resorts World counts until January 4 and the Venetian until the end of February.",
     "<p><b>Tier Credit deadlines.</b> Five of these programs stopped counting for 2026 on December 31 and opened a new count on January 1: Caesars, MGM, Boyd, Wynn, and Station&rsquo;s second half-year. Resorts World counts until January 4, 2027 and the Venetian until the end of February.", 1),
]

pages, bad = {}, 0
for f, old, new, n in EDITS:
    h = pages.setdefault(f, (ROOT / f).read_text())
    if h.count(old) != n:
        bad += 1
        print(f"MISFIT {f}: found {h.count(old)}, want {n}: {old[:90]}")
    pages[f] = h.replace(old, new)
if bad:
    sys.exit(f"{bad} of {len(EDITS)} edits do not fit; the pages changed since this was drafted")

if "--write" in sys.argv:
    for f, h in pages.items():
        (ROOT / f).write_text(h)
    sys.exit(print(f"wrote {len(pages)} pages, {len(EDITS)} edits. Now the guards, the claims table, llms.txt and README (see the docstring)."))

tmp = pathlib.Path("/tmp/jan1-deadlines")
tmp.mkdir(exist_ok=True)
draft = {PC: tmp / "players-cards.html", HM: tmp / "home.html"}
for f, h in pages.items():
    draft[f].write_text(h)
print(f"dry run: {len(EDITS)} edits fit ({sum(e[0] == PC for e in EDITS)} players cards, {sum(e[0] == HM for e in EDITS)} homepage); drafts in {tmp}")

# dated claims whose pinned text the draft removes: those entries go (or get a new needle) in the same commit
sys.path.insert(0, str(ROOT / "scripts"))
import check_dated_claims
for path, end, pin, what in check_dated_claims.CLAIMS:
    if path in pages and pin not in pages[path]:
        print(f"claim needle gone ({end}) {path}: {pin!r}")

# every guard check_all.sh runs on $PC or $HM, with the draft in place of the page
sh = (ROOT / "scripts/check_all.sh").read_text().split("else\n")[1]
var = dict(re.findall(r"\b([A-Z]+)=([\w/.-]+\.html)", sh))
var.update(PC=str(draft[PC]), HM=str(draft[HM]))
for name, cmd in re.findall(r"^run (\w+)\s+(.+)$", sh, re.M):
    if "$PC" in cmd or "$HM" in cmd:
        r = subprocess.run(re.sub(r"\$([A-Z]+)", lambda m: var[m.group(1)], cmd).split(), cwd=ROOT, capture_output=True, text=True)
        out = (r.stdout + r.stderr).strip().splitlines()
        why = next((l for l in out if "AssertionError" in l), out[-1] if out else "")
        print(f"  {name:18} {'ok' if r.returncode == 0 else 'FAIL  ' + why[:200]}")
