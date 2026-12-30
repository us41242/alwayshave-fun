#!/usr/bin/env python3
"""Draft of the January 1, 2027 rewrite of the status-match POINTERS on the other pages (written 2026-12-29).
Companion to scripts/jan1_status_match.py, same condition, same warning. Delete this file once it has been applied.

This is the "neither Caesars nor Rio has posted a 2027 offer" version: it puts every sentence outside
/status-match/ that speaks of the Caesars Diamond Tier Match or Rio's Tier Match Offer into the past tense.
Read the five pages listed in jan1_status_match.py's docstring on January 1 FIRST. If either casino shows a
2027 offer, do not apply this: write the offer up and reuse the past-tense parts. Every "when we looked on
January 1, 2027" below is only true after that read.

usage: python3 scripts/jan1_match_pointers.py            dry run: checks every old text is on its page exactly as often as stated
       python3 scripts/jan1_match_pointers.py --write    edits the pages
After --write: run scripts/check_all.sh and fix the pins it reports, remove the matching 2026-12-31 entries from
check_dated_claims.py (the status-match pointer ones on players-cards-compared, caesars-diamond, station, wynn
and the two homepage ones), rewrite the llms.txt and README lines that repeat them, then the fact-check consult
and a fresh reader before the push. Nothing here has had a fresh read.

Not covered, still to do by hand the same session:
  - players-cards-compared #rio (the section body, "The tier match." paragraph) and #sources read dates
  - players-cards-compared #deadlines as a whole (its own dated claim: roll every row a year forward)
  - the homepage "New this week" line as a whole (its claim says refresh or remove it; this only fixes the tense)
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LOOKED = "Caesars had not posted a 2027 version when we looked on January 1, 2027."

# (file, old, new, times the old text must appear)
EDITS = [
    ("guides/caesars-diamond/index.html",
     "<p><b>A fifth route, new members only, through December 31, 2026:</b> Caesars will upgrade you to Diamond through January 31, 2027 if you show a current card from an eligible competitor tier, Station Platinum and MGM Gold among them. You need to earn 100 Tier Credits before certain Diamond benefits apply. <a href=\"/status-match/\">Which cards qualify, and what it takes to keep it</a>.</p>",
     "<p><b>A fifth route closed on December 31, 2026:</b> through that day Caesars upgraded new members to Diamond through January 31, 2027 if they showed a current card from an eligible competitor tier, Station Platinum and MGM Gold among them. " + LOOKED + " <a href=\"/status-match/\">Which cards qualified, and what it takes to keep a match made in 2026</a>.</p>", 1),

    ("guides/station-boarding-pass-tiers/index.html",
     "<p>Platinum also qualifies for something outside Station. Through December 31, 2026, Caesars upgrades new Caesars Rewards members who show a current Station Platinum, President or Chairman card to <b>Caesars Diamond</b>, which costs 15,000 Tier Credits to earn there. <a href=\"/status-match/\">How the Caesars match works</a>.</p>",
     "<p>In 2026 Platinum also qualified for something outside Station. Through December 31, 2026, Caesars upgraded new Caesars Rewards members who showed a current Station Platinum, President or Chairman card to <b>Caesars Diamond</b>, which costs 15,000 Tier Credits to earn there. That offer has ended. " + LOOKED + " <a href=\"/status-match/\">How the Caesars match worked</a>.</p>", 1),

    ("guides/wynn-rewards-tiers/index.html",
     "<li><b>The other direction works.</b> Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, lists Wynn Rewards Platinum and Black. A Wynn card gets you Caesars Diamond. Wynn&rsquo;s own program offers nothing like it.",
     "<li><b>The other direction worked in 2026.</b> Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, listed Wynn Rewards Platinum and Black, so a Wynn card got you Caesars Diamond. That offer has ended. " + LOOKED + " Wynn&rsquo;s own program offers nothing like it.", 1),
    ("guides/wynn-rewards-tiers/index.html",
     "The programs meet in one place we have found, a status match: Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, lists Wynn Rewards Platinum and Black (more under <a href=\"#ways-in\">tier match</a>, above).",
     "The programs met in one place we have found, a status match: Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, listed Wynn Rewards Platinum and Black (more under <a href=\"#ways-in\">tier match</a>, above). That offer has ended. " + LOOKED, 1),
    # players-cards-compared: #sign-up row, #status-match intro and its Rio bullet
    ("guides/players-cards-compared/index.html",
     "A new member who holds another casino&rsquo;s card can <a href=\"/status-match/\">match to Diamond</a> instead.",
     "Through December 31, 2026 a new member who held another casino&rsquo;s card could <a href=\"/status-match/\">match to Diamond</a> instead. That offer has ended.", 1),
    ("guides/players-cards-compared/index.html",
     "only Caesars publishes one that takes other casinos' cards, and its offer ends <b>December 31, 2026</b>.",
     "only Caesars published one in 2026 that took other casinos' cards, and its offer ended <b>December 31, 2026</b>. " + LOOKED, 1),
    ("guides/players-cards-compared/index.html",
     "<li><b>Rio: a published match table, through December 31.</b> Outside the seven, Rio Rewards posts official rules for a Tier Match Offer running June 1 to <b>December 31, 2026</b>, and a table of which card gets which tier. Show a current card and photo ID in the same name at the Rio Rewards desk, and the matched tier lasts 90 days. By Rio&rsquo;s table the free Caesars Rewards Gold card matches to Rio Azul, and Station Platinum ($800 of Station hotel spend) matches to Rio Gold, which costs $62,500 of slot play earned the usual way.",
     "<li><b>Rio: a published match table, which ran through December 31.</b> Outside the seven, Rio Rewards posted official rules for a Tier Match Offer running June 1 to <b>December 31, 2026</b>, and a table of which card got which tier. You showed a current card and photo ID in the same name at the Rio Rewards desk, and the rules make a matched tier valid for 90 days from the sign up date. By Rio&rsquo;s table the free Caesars Rewards Gold card matched to Rio Azul, and Station Platinum ($800 of Station hotel spend) matched to Rio Gold, which costs $62,500 of slot play earned the usual way. Rio had not posted 2027 rules when we looked on January 1, 2027.", 1),
    # players-cards-compared #status-match, the Caesars bullet (sentence by sentence)
    ("guides/players-cards-compared/index.html",
     "<li><b>Caesars: Diamond for a competitor's card, new members only.</b> Show a current eligible card at any Caesars Rewards Center between February 1 and December 31, 2026, and Caesars upgrades you to <b>Diamond through January 31, 2027</b>. You must be a newly verified member signed up for Caesars' marketing email. Existing members can't use it (the <a href=\"/status-match/#first\">Atlantic City version</a> takes them, in person there), the name on the card must match your photo ID, and the upgrade can take",
     "<li><b>Caesars: Diamond for a competitor's card, new members only (ended December 31, 2026).</b> A new member who showed a current eligible card at a Caesars Rewards Center between February 1 and December 31, 2026 was upgraded to <b>Diamond through January 31, 2027</b>. " + LOOKED + " You had to be a newly verified member signed up for Caesars' marketing email. Existing members couldn't use it (the <a href=\"/status-match/#first\">Atlantic City version</a> took them, in person there, through the same day), the name on the card had to match your photo ID, and the upgrade can take", 1),
    ("guides/players-cards-compared/index.html",
     "Matched in November, you keep Diamond through January 31, 2028 by earning 2,500 Tier Credits by December 31; matched December 1 to 30, 1,250 in December.",
     "Matched in November, you kept Diamond through January 31, 2028 by earning 2,500 Tier Credits by December 31; matched December 1 to 30, 1,250 in December.", 1),
    ("guides/players-cards-compared/index.html",
     "(<a href=\"/status-match/#last-days\">what a match made in the last three days gets</a>)",
     "(<a href=\"/status-match/#last-days\">if you matched in the last days of December</a>)", 1),
    ("guides/players-cards-compared/index.html",
     " Caesars may change or cancel the offer at any time.</li>", "</li>", 1),

    # homepage: the clause in the line under the lede, and the status match tile
    ("index.html",
     ": two of those offers close on December 31, Caesars&rsquo; and Rio&rsquo;s, and Caesars&rsquo; chart for keeping Diamond an extra year stops at a match made December 30 (<a href=\"/status-match/#last-days\">matching on December 29, 30 or 31</a>).",
     ". The Caesars and Rio offers ended December 31, 2026 (<a href=\"/status-match/#last-days\">if you matched in the last days of December</a>).", 1),
    ("index.html",
     "Two offers end December 31. <a href=\"/status-match/#last-days\">What a Caesars or Rio match made in the last three days gets</a>.</p>",
     "The Caesars and Rio offers ended December 31, 2026. <a href=\"/status-match/#last-days\">If you matched in the last days of December</a>.</p>", 1),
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
    print(f"wrote {len(pages)} pages, {len(EDITS)} edits. Now scripts/check_all.sh, the claims table, llms.txt, README.")
else:
    print(f"dry run: {len(EDITS)} edits fit on {len(pages)} pages; nothing written")
