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

FRESH READ 2026-12-31 evening by an agent that saw the pages, this draft and that morning's fetched sources (no quotation
differed; Rio's Station page is not saved, so "Station Platinum matched to Rio Gold" was not checked). Written into EDITS:
Rio's end as its rules' end, with the FAQ's "may match" and "ask at the desk"; the #status-match intro no longer says only
Caesars published a match in 2026 (MGM's ran to October 1); the 100 Tier Credit condition kept on the Diamond page; "keep ... if
you earned"; "qualified for an upgrade"; El Cortez and Club One named as still open on the Station, Wynn, Diamond and home
pages; the stale Rio sentence in the intro and the two "Caesars lists" sentences. The homepage and Diamond links go to
/status-match/#still-open, which exists only after jan1_status_match.py --write: run that one first.

Run in a throwaway worktree on 2026-12-31 after jan1_status_match.py --write: the suite then fails only at dated_claims, on
the six entries this script answers. Remove them from check_dated_claims.py (needles: 'its offer ends <b>December 31,
2026</b>', 'new members only, through December 31, 2026', 'Through December 31, 2026, Caesars upgrades', 'The programs meet in
one place we have found, a status match', 'two of those offers close on December 31', 'Two offers end December 31.').
--write changes the one check_rio.js pin itself.

Not covered, still to do by hand the same session:
  - players-cards-compared #deadlines: its two match bullets are put in the past tense by jan1_deadlines.py (not rolled a
    year forward: no 2027 deadline exists for either). Nothing to do here if that script runs
  - players-cards-compared #rio, after the table: "Rio lists it against Azul ... so ask the desk. And Station Platinum ... is
    listed against Rio Gold", "Ask what comes with it before you book around the free room night. The posted rules cover 2026
    only, and nothing for 2027 is posted yet", and "Rio publishes the table for five programs:"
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
     "<p><b>A fifth route closed on December 31, 2026:</b> through that day Caesars upgraded new members to Diamond through January 31, 2027 if they showed a current card from an eligible competitor tier, Station Platinum and MGM Gold among them. Anyone matched then still has to earn 100 Tier Credits before certain Diamond benefits apply. " + LOOKED + " <a href=\"/status-match/\">Which cards qualified, what it took to keep one, and what is still open</a>.</p>", 1),

    ("guides/station-boarding-pass-tiers/index.html",
     "<p>Platinum also qualifies for something outside Station. Through December 31, 2026, Caesars upgrades new Caesars Rewards members who show a current Station Platinum, President or Chairman card to <b>Caesars Diamond</b>, which costs 15,000 Tier Credits to earn there. <a href=\"/status-match/\">How the Caesars match works</a>.</p>",
     "<p>In 2026 Platinum also qualified for something outside Station. Through December 31, 2026, Caesars upgraded new Caesars Rewards members who showed a current Station Platinum, President or Chairman card to <b>Caesars Diamond</b>, which costs 15,000 Tier Credits to earn there. That offer has ended. " + LOOKED + " El Cortez and Club One still match a current card from a Las Vegas casino. <a href=\"/status-match/\">What is still open, and how the Caesars match worked</a>.</p>", 1),

    ("guides/wynn-rewards-tiers/index.html",
     "<li><b>The other direction works.</b> Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, lists Wynn Rewards Platinum and Black. A Wynn card gets you Caesars Diamond. Wynn&rsquo;s own program offers nothing like it.",
     "<li><b>The other direction worked in 2026.</b> Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, listed Wynn Rewards Platinum and Black, so a Wynn card got you Caesars Diamond. That offer has ended. " + LOOKED + " El Cortez and Club One still match a current card from a Las Vegas casino. Wynn&rsquo;s own program offers nothing like it.", 1),
    ("guides/wynn-rewards-tiers/index.html",
     "The programs meet in one place we have found, a status match: Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, lists Wynn Rewards Platinum and Black (more under <a href=\"#ways-in\">tier match</a>, above).",
     "The programs met in one place we have found, a status match: Caesars&rsquo; Diamond Tier Match, for new Caesars members through December 31, 2026, listed Wynn Rewards Platinum and Black (more under <a href=\"#ways-in\">tier match</a>, above). That offer has ended. " + LOOKED, 1),
    # players-cards-compared: #sign-up row, #status-match intro and its Rio bullet
    ("guides/players-cards-compared/index.html",
     "A new member who holds another casino&rsquo;s card can <a href=\"/status-match/\">match to Diamond</a> instead.",
     "Through December 31, 2026 a new member who held another casino&rsquo;s card could <a href=\"/status-match/\">match to Diamond</a> instead. The match has ended.", 1),
    ("guides/players-cards-compared/index.html",
     "only Caesars publishes one that takes other casinos' cards, and its offer ends <b>December 31, 2026</b>.",
     "none publishes one now that takes other casinos' cards: Caesars' offer ended <b>December 31, 2026</b>, and MGM stopped taking new matches on October 1, 2026. " + LOOKED, 1),
    ("guides/players-cards-compared/index.html",
     "Rio, which is not one of the seven, publishes a full match table of its own (read 2026-12-04).</p>",
     "Rio, which is not one of the seven, published a full match table of its own for 2026 (read 2026-12-04); its Official Rules ended that offer on December 31, 2026.</p>", 1),
    ("guides/players-cards-compared/index.html",
     "<li><b>Rio: a published match table, through December 31.</b> Outside the seven, Rio Rewards posts official rules for a Tier Match Offer running June 1 to <b>December 31, 2026</b>, and a table of which card gets which tier. Show a current card and photo ID in the same name at the Rio Rewards desk, and the matched tier lasts 90 days. By Rio&rsquo;s table the free Caesars Rewards Gold card matches to Rio Azul, and Station Platinum ($800 of Station hotel spend) matches to Rio Gold, which costs $62,500 of slot play earned the usual way.",
     "<li><b>Rio: a published match table, which ran through December 31.</b> Outside the seven, Rio Rewards posted official rules for a Tier Match Offer running June 1 to <b>December 31, 2026</b>, and a table of which card got which tier. You showed a current card and photo ID in the same name at the Rio Rewards desk, and the rules make a matched tier valid for 90 days from the sign up date. By Rio&rsquo;s table the free Caesars Rewards Gold card matched to Rio Azul, and Station Platinum ($800 of Station hotel spend) matched to Rio Gold, which costs $62,500 of slot play earned the usual way. Rio had not posted 2027 rules when we looked on January 1, 2027. Only the Official Rules carried the end date: Rio&rsquo;s FAQ still says a representative &ldquo;may match&rdquo; your tier and its tier-match page gave no end date that day, so it costs nothing to ask at the desk.", 1),
    # players-cards-compared #status-match, the Caesars bullet (sentence by sentence)
    ("guides/players-cards-compared/index.html",
     "<li><b>Caesars: Diamond for a competitor's card, new members only.</b> Show a current eligible card at any Caesars Rewards Center between February 1 and December 31, 2026, and Caesars upgrades you to <b>Diamond through January 31, 2027</b>. You must be a newly verified member signed up for Caesars' marketing email. Existing members can't use it (the <a href=\"/status-match/#first\">Atlantic City version</a> takes them, in person there), the name on the card must match your photo ID, and the upgrade can take",
     "<li><b>Caesars: Diamond for a competitor's card, new members only (ended December 31, 2026).</b> A new member who showed a current eligible card at a Caesars Rewards Center between February 1 and December 31, 2026 qualified for an upgrade to <b>Diamond through January 31, 2027</b>. " + LOOKED + " You had to be a newly verified member signed up for Caesars' marketing email. Existing members couldn't use it (the <a href=\"/status-match/#first\">Atlantic City version</a> took them, in person there, through the same day), the name on the card had to match your photo ID, and the upgrade can take", 1),
    ("guides/players-cards-compared/index.html",
     "Matched in November, you keep Diamond through January 31, 2028 by earning 2,500 Tier Credits by December 31; matched December 1 to 30, 1,250 in December.",
     "Matched in November, you keep Diamond through January 31, 2028 if you earned 2,500 Tier Credits by December 31, 2026; matched December 1 to 30, 1,250 in December.", 1),
    ("guides/players-cards-compared/index.html", "The Nevada cards Caesars lists include MGM Rewards Gold,", "The Nevada cards Caesars listed include MGM Rewards Gold,", 1),
    ("guides/players-cards-compared/index.html", "Caesars lists Platinum and President against Red Rock, Green Valley Ranch and Palace Station, and Chairman against Santa Fe, Sunset and Boulder Station and the Wildfire group. Durango isn&rsquo;t named. Matched in November,",
     "Caesars listed Platinum and President against Red Rock, Green Valley Ranch and Palace Station, and Chairman against Santa Fe, Sunset and Boulder Station and the Wildfire group. Durango wasn&rsquo;t named. Matched in November,", 1),
    ("guides/players-cards-compared/index.html",
     "(<a href=\"/status-match/#last-days\">what a match made in the last three days gets</a>)",
     "(<a href=\"/status-match/#last-days\">if you matched in the last days of December</a>)", 1),
    ("guides/players-cards-compared/index.html",
     " Caesars may change or cancel the offer at any time.</li>", "</li>", 1),

    # homepage: the clause in the line under the lede, and the status match tile
    ("index.html",
     ": two of those offers close on December 31, Caesars&rsquo; and Rio&rsquo;s, and Caesars&rsquo; chart for keeping Diamond an extra year stops at a match made December 30 (<a href=\"/status-match/#last-days\">matching on December 29, 30 or 31</a>).",
     ". Caesars&rsquo; offer ended December 31, 2026, and so did Rio&rsquo;s under its posted rules. El Cortez and Club One still match (<a href=\"/status-match/#still-open\">what is still open</a> &middot; <a href=\"/status-match/#last-days\">if you matched in the last days of December</a>).", 1),
    ("index.html",
     "Two offers end December 31. <a href=\"/status-match/#last-days\">What a Caesars or Rio match made in the last three days gets</a>.</p>",
     "Caesars&rsquo; offer ended December 31, 2026, and so did Rio&rsquo;s under its posted rules. El Cortez and Club One still match. <a href=\"/status-match/#still-open\">What is still open</a>.</p>", 1),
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
    rio = ROOT / "scripts/check_rio.js"; r = rio.read_text(); pin = "sm.includes('matched tier lasts 90 days')"
    assert r.count(pin) == 1, "check_rio.js pin moved"
    rio.write_text(r.replace(pin, "sm.includes('a matched tier valid for 90 days from the sign up date')"))
    print(f"wrote {len(pages)} pages, {len(EDITS)} edits. Now scripts/check_all.sh, the claims table, llms.txt, README.")
else:
    print(f"dry run: {len(EDITS)} edits fit on {len(pages)} pages; nothing written")
