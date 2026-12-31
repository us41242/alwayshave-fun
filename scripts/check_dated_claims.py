#!/usr/bin/env python3
"""Fail when a time-boxed claim on the site has passed its end date.

Why: 2026-10-31 the Binion's free-slot-play bonus expired and nothing on the
site knew. The only thing that caught it was a note in LOGBOOK.md. A promo
window, a tier year or a qualification deadline reads as true forever once
published; it leaves no trace in a log when it goes stale.

ponytail: a literal table, not a parser. Dated claims are rare enough to list
by hand, and the entry IS the reminder of what to go re-read.

Usage:  python3 scripts/check_dated_claims.py [--on YYYY-MM-DD]
Exit 1 if any claim is expired, or if the pinned text is no longer on the page
(that means the copy moved and the entry needs updating, not deleting).
When a claim expires: re-read the source, rewrite the copy as past tense with
what replaced it, then remove or re-date the entry here.
"""
import sys, datetime, pathlib

# (file, last day the claim is true, text that must be on the page, what to re-verify)
CLAIMS = [
    ("guides/caesars-diamond/index.html", "2027-01-04", "The calculators on this page use today&rsquo;s chart until January 5.",
     "Caesars' 2,500-credit daily bonus pays +2,500 from 2027-01-05 (footnote on caesars.com/myrewards/earn-and-redeem, firecrawl, first seen 2026-12-23). Re-read the chart, then switch [2500, 5000] to [2500, 2500] in caesars-diamond (BONUS and TC_BONUS), caesars-olympus (BONUS), tier-credits-reset (P.caesars.bonus), players-cards-compared (bonus:[[500,125],...] in its tier calculator, and footnote 5) and the guards check_diamond_page.js + check_tier_reset.js; rewrite #bonus-2027, the Diamond Plus row ($4,000 / $460, 10,000 earned), the bonus-day plans paragraph, the rules bullets on both pages and the $184 sentence in #earn-for-next-year"),
    ("guides/players-card-changes/index.html", "2027-01-02", "read each program&rsquo;s own rewards pages on <b>December 22, 2026</b>",
     "2027 changes page: re-read all eight programs' pages fresh (firecrawl --max-age 0; list under #sources) and rewrite: Caesars 2027 benefits list / Olympus founding members / Diamond Tier Match 2027; MGM Milestone Rewards details and 2027 rollover; Resorts World Rewards details (due January); the #before list is written for December and must go; retitle 'published' dates; also llms.txt, README and the homepage sentence 'three of eight have'"),
    ("guides/tier-credits-reset/index.html", "2027-01-31", "Not on the day of the reset at MGM or Wynn, and Caesars&rsquo; benefits run past it too.",
     "#after-reset (written 2026-12-30): on January 1 move it above #dates and make it the page's lead (title and description too); after January 31 the Caesars, MGM and Wynn tiers from the 2025 count have ended, so put those three rows in the past tense; re-read the Resorts World row once the February 1 rules are out; the Venetian row is live until February 28"),
    ("guides/tier-credits-reset/index.html", "2026-12-31", "close on <b>December 31, 2026</b>",
     "Tier gap lookup: six counts have closed. The lookup rolls its own dates, the static copy does not: roll the lede, description, the #dl table (check_tier_reset.js WANT), the three worked examples and #rules forward a year; keep the MGM Accelerator (runs to 2027-03-31) but reword 'no longer pulls the other way' as plain present; drop the Caesars Earn for Next Year sentences unless a 2027 version is published; re-read MGM Milestones for the 2027 rollover"),
    ("guides/resorts-world-genting-rewards-tiers/index.html", "2027-01-10", "Changing February 1, 2027:",
     "Resorts World Rewards replaces Genting Rewards on February 1, 2027 (rwlasvegas.com/genting-rewards/, curl + browser UA): 'full details coming in January'. Re-read; rewrite this page, /tier-credits-reset/ (table cell, #rules, the lookup's rw note) and players-cards from the new rules"),
    ("guides/tier-benefits-expire/index.html", "2027-01-05", "January 4, 2027, and within 10 days",
     "Benefits use-by page: the Resorts World dining credit deadline (January 4) has passed and Resorts World Rewards starts February 1. Re-read rwlasvegas.com/genting-rewards/earn-redeem/ and rewrite the row, the lede, #book and the question; fix data-end in check_tier_benefits.js"),
    ("guides/tier-benefits-expire/index.html", "2027-02-01", "are valid through <b>January 31, 2027</b>",
     "Benefits use-by page: the Caesars and Wynn 2026 benefit years ended January 31. Re-read caesars.com/myrewards/benefits-overview, /sevenstars/rules and wynnlasvegas.com/terms/wynn-rewards fresh and roll every January 31, 2027 date (lede, table data-end, #dinner, #book, questions, description, llms.txt, README, homepage tile) to the 2027 benefit year; fix check_tier_benefits.js"),
    ("guides/tier-benefits-expire/index.html", "2027-03-01", "February 28, 2027 for this Tier Year",
     "Benefits use-by page: the Venetian Tier Year ended on the last day of February. Roll the Venetian row and its data-end to February 29, 2028 after re-reading the terms"),
    ("guides/which-players-card/index.html", "2027-01-10", "Genting Rewards is becoming Resorts World Rewards",
     "Casino lookup: Resorts World Rewards replaces Genting Rewards on February 1, 2027. Re-read rwlasvegas.com/genting-rewards/ and rewrite the Resorts World row, its note, the card name and check_which_card.js; re-read each program's list the same day (the page says read 2026-12-26)"),
    ("guides/which-players-card/index.html", "2027-01-15", "will share a rewards card within six to nine months",
     "Casino lookup: CDC Gaming (2026-06-11) said Longhorn, Bighorn and Railroad Pass would share a rewards card within six to nine months. Re-read longhornhotelcasino.vegas/players-club/, railroadpass.com and railroadpass.com/players-junction fresh. If they now share a card, merge the rows under one data-p, add Bighorn from its own site, drop the CDC sentence and update check_which_card.js WANT and the counts; if not, move this date a month. Also re-check whether the sign-up form still names The Pass Casino"),
    ("guides/win-loss-statement/index.html", "2027-01-16", "after January 15th",
     "Win/loss page: PT's January 15 date has passed and the year is over. Re-read every row's page (Plaza's year list, Wynn's page still naming 2024, Station's online account, Resorts World's portal), say which 2026 statements are out, and rewrite #when"),
    ("guides/win-loss-statement/index.html", "2027-02-08", "in early February",
     "Win/loss page: Fontainebleau's early February date and its February 1 tax forms have passed. Re-read the rows, move #when to past tense, and check IRS.gov/Pub529 and Topic 419 for any change to the 90% rule or the $2,000 threshold"),
    ("guides/casino-points-expire/index.html", "2027-01-10", "Resorts World Genting Rewards</a></td><td>Genting Points",
     "Points expiry page: Resorts World Rewards replaces Genting Rewards on February 1, 2027. Re-read the new program terms when they publish (rwlasvegas.com/genting-rewards/disclaimer/ today) and rewrite the Resorts World row, the lookup's rw entry, #earn, #tier and check_points_expire.js; also the homepage 'New today' sentence should go by then"),
    ("index.html", "2026-12-31", "Six counts close December 31.",
     "homepage tile for /tier-credits-reset/ and the 'Short of a tier with the year ending?' sentence under the lede: drop both deadline phrasings"),
    ("guides/status-match/index.html", "2026-12-31", "Both offers are still open.",
     "Status match #last-days (written 2026-12-29 for the last three days): both offers have closed. Retitle it for a reader who matched in the last days of December (past tense; keep the table, the 30 days vs 30 business days arithmetic and the Rio 90-day dates, which stay useful until March 31), drop the lede and toc pointers' present tense, and drop 'What if I can't get to a desk by Thursday?' or turn it into what is open in January"),
    ("guides/status-match/index.html", "2026-12-31", "both end <b>December 31, 2026</b>",
     "Status match finder: the Caesars and Rio offers are over (the finder itself says so from January 1). Re-read caesars.com/myrewards/promotions/terms-and-conditions (Diamond Tier Match, state lists) and riolasvegas.com/rio-rewards/tier-match-* for 2027; rewrite the title, description, lede, #keep, #questions and END in the script. A draft of the whole rewrite for the 'no 2027 offer posted' case is scripts/jan1_status_match.py (read its docstring, dry run first; it has had no fact-check)"),
    ("guides/mgm-gold-platinum/index.html", "2026-12-31", "Do MGM Tier Credits roll over to 2027?",
     "MGM Rollover Tier Credits: the 2026 earning year is closed. Rewrite #rollover, the calculator row and the Boyd comparison row from mgmresorts.com/en/mgm-rewards/milestones.html (MGM says 2027 milestones change); also players-cards #deadlines"),
    ("guides/players-cards-compared/index.html", "2027-03-31", "now through 2027-03-31",
     "MGM Daily Tier Status Accelerator window (mgmresorts.com/en/mgm-rewards/daily-tier-status-accelerator.html; MGM moved the end from 2026-12-31 to 2027-03-31 between 12-18 and 12-21, so re-read in March, it may move again); also #deadlines 'MGM no longer pulls the other way' and the #mgm paragraph"),
    ("index.html", "2027-03-31", "Accelerator day, through March 31, 2027",
     "Homepage tier table: MGM Accelerator end date"),
    ("guides/tier-credits-reset/index.html", "2027-03-31", "now gives March 31, 2027 as the last promotional day",
     "Tier gap lookup: MGM Accelerator end (bonusEnds in the lookup data, the MGM example and the 'finish or wait' paragraph)"),
    ("guides/mgm-gold-platinum/index.html", "2027-03-31", "Las Vegas only, through March 31, 2027",
     "MGM Daily Tier Status Accelerator window (extended from 2026-12-31, seen 2026-12-21); page calculator already degrades, prose does not; llms.txt carries the date too"),
    ("guides/mgm-gold-platinum/index.html", "2026-12-31", "What you can still reach before December 31",
     "MGM #time-left is over: delete the table or rewrite as past tense; keep the 2:00 am posting rule: the Accelerator runs to 2027-03-31"),
    ("guides/caesars-olympus/index.html", "2026-12-31", "300,000 Tier Credits earned by December 31, 2026",
     "Caesars Olympus qualification window and the 2027 threshold"),
    ("index.html", "2026-12-31", "300,000 Tier Credits by December 31, 2026",
     "homepage ranked tier table repeats the Olympus deadline"),
    ("guides/resorts-world-genting-rewards-tiers/index.html", "2027-01-04", "January 4, 2027",
     "Genting Rewards tier year rolls over 2027-01-05; thresholds may change. Also rewrite #questions: the '2026 GR Tier F&B Credit' kiosk offer name, the 2028/2029 status dates"),
    ("guides/players-cards-compared/index.html", "2026-12-31", "its offer ends <b>December 31, 2026</b>",
     "Caesars Diamond Tier Match offer period (caesars.com/myrewards/promotions/diamond-tier-upgrade + T&C); also the pointers on caesars-diamond and station pages. A draft of the past-tense pointers on five pages (this one, caesars-diamond, station, wynn, homepage) for the 'no 2027 offer posted' case is scripts/jan1_match_pointers.py (read its docstring, dry run first; it has had no fact-check)"),
    ("guides/caesars-diamond/index.html", "2026-12-31", "new members only, through December 31, 2026",
     "Caesars Diamond Tier Match pointer"),
    ("guides/station-boarding-pass-tiers/index.html", "2026-12-31", "Through December 31, 2026, Caesars upgrades",
     "Caesars Diamond Tier Match pointer"),
    ("guides/wynn-rewards-tiers/index.html", "2026-12-31", "The programs meet in one place we have found, a status match",
     "Wynn #questions, MGM-or-Caesars answer: it repeats the Caesars Diamond Tier Match end date from #ways-in; rewrite both sentences together"),
    ("guides/wynn-rewards-tiers/index.html", "2026-12-31", "for new Caesars members through December 31, 2026",
     "Caesars Diamond Tier Match pointer (Wynn Platinum/Black are eligible cards)"),
    ("guides/mgm-gold-platinum/index.html", "2026-12-31", "Is MGM running a Tier Credit bonus in December 2026?",
     "MGM #december-bonus question is about a month that has ended: retitle it for the current month (the Accelerator runs to 2027-03-31) after re-reading MGM's rewards front page for other bonuses"),
    ("guides/mgm-gold-platinum/index.html", "2027-03-31", "<b>Yes, through March 31, 2027.</b>",
     "MGM #questions 'Will the Accelerator run in 2027?' and 'Is MGM running a Tier Credit bonus in December 2026?' (the second goes stale 2027-01-01: retitle it to the current month or drop it); re-read the Accelerator page"),
    ("guides/caesars-olympus/index.html", "2026-12-31", "Caesars hasn't announced one. Its Olympus page, read 2026-12-06",
     "Olympus #questions events answer + 'hasn't said' 2027 threshold: re-read caesars.com/myrewards/olympus"),
    ("guides/venetian-rewards-tiers/index.html", "2027-09-30", "The page gives no 2027 dates yet (read 2026-12-20).",
     "Grazie Gifts (venetianlasvegas.com/venetian-rewards/gifts.html): re-read for the 2027 event dates and give them; the 2026 sentence is already written to read true after the event"),
    ("guides/players-cards-compared/index.html", "2027-01-31", "Each prize expires 48 hours after it is issued.</td><td>January 31, 2027 (extended from December 31, 2026)</td>",
     "#sign-up Resorts World New Member Promotion, extended to January 31, 2027 by rules '2026 v2 (12.18.2026)' (rwlasvegas.com/gaming/casino-events/new-member-sign-up-promotion/): Genting Rewards becomes Resorts World Rewards February 1. Re-read, give the Resorts World Rewards version or say it ended; also the 'runs a month longer' paragraph, the pointer in resorts-world #tier-booster, the #rw-new-member paragraph on players-card-changes and llms.txt"),
    ("guides/players-cards-compared/index.html", "2026-12-31", "Share The Rewards link in 2026",
     "#sign-up Caesars Share The Rewards referral (Jan 1 to Dec 31, 2026, promotions terms page): re-read for a 2027 version"),
    ("guides/players-cards-compared/index.html", "2026-12-31", "inside those seven days</td><td>December 31, 2026</td>",
     "#sign-up Wynn Rewards New Member Spin Promotions (wynnlasvegas.com/casino/promotions/new-member): re-read for the 2027 terms"),
    ("guides/players-cards-compared/index.html", "2027-04-22", "The credits last three days.</td><td>April 22, 2027</td>",
     "#sign-up Venetian New Member Bonus rules ran April 22, 2026 to April 22, 2027: re-read the rules PDF"),
    ("guides/players-cards-compared/index.html", "2026-12-31", "stop counting on <b>December 31</b>",
     "#deadlines is written for the 2026 close: re-read all seven programs, roll every row and the prose a year forward (Y in check_deadlines.js), keep the Resorts World (Jan 4) and Venetian (end of Feb) rows live until they close"),
    ("guides/players-cards-compared/index.html", "2026-12-31", "Tier Match Offer running June 1 to <b>December 31, 2026</b>",
     "Rio Tier Match Offer period (riolasvegas.com/rio-rewards/tier-match-* 'Official Rules' PDF): re-read for a 2027 version; rewrite the status-match bullet, the #deadlines bullet and #rio"),
    ("guides/resorts-world-genting-rewards-tiers/index.html", "2027-01-04", "<b>December 14 to 28, 2026:</b>",
     "RW December Tier Booster (past tense since 2026-12-28): the tier year it fed has closed. Drop the lede pointer, put the dated 'ends at 11:59 p.m. on December 28' sentences in the past tense (here, tier-credits-reset's Resorts World paragraph, llms.txt), re-read rwlasvegas.com/gaming/casino-events (not /casino-promotions, a 404) and rewrite #tier-booster's 'Is there another one?'; keep the 2X table only while the thresholds and rates hold"),
    ("guides/caesars-diamond/index.html", "2026-12-31", "<b>Until December 31, 2026:</b> Caesars adds 100 Tier Credits",
     "Caesars Earn for Next Year + Goodbye 2026 sweepstakes are over: rewrite #earn-for-next-year and the lede pointer as past tense (bonus posts by 2027-01-31), check caesars.com/myrewards/promotions for a successor; also the pointer in caesars-olympus #time-left"),
    ("guides/station-boarding-pass-tiers/index.html", "2027-01-22", "<b>January 8 and 22, 2027</b>",
     "Station January Gift Days are over: read stationcasinos.com/play/gaming-promotions/ for February's gift days (the link is /play/sc-gaming-promotions/<month>-gift-days/), put them in #gift-days, move January to the past-months sentence (300 base points three months running?), and check Bonus Multiplier Days still says Thursday and Sunday"),
    ("guides/players-cards-compared/index.html", "2026-12-31", "Sign-ups from October 1 to December 31, 2026",
     "#sign-up-more Virgin Cherry Rewards New Sign-Up Offer (virginhotelslv.com/casino/promotions/): re-read for the 2027 offer; also re-read Fontainebleau's Instant Indulgence terms (the posted period ended June 30, 2026) and the other seven rows"),
    ("index.html", "2026-12-31", "two of those offers close on December 31",
     "homepage 'New this week' line under the lede: drop the status-match deadline clause (and refresh or remove the line; it was written 2026-12-20)"),
    ("index.html", "2026-12-31", "Two offers end December 31.",
     "homepage tile for /status-match/: drop the deadline sentence"),
    ("index.html", "2026-12-31", "Five of these programs stop counting on December 31",
     "homepage pointer to /players-cards-compared/#deadlines; rewrite with the same roll-forward"),
    ("guides/caesars-olympus/index.html", "2027-01-31", "redeemed by January 31, 2027",
     "Seven Stars 2026 Signature Experiences redemption deadline; then re-read for the 2027 program"),
]

def main(today):
    root = pathlib.Path(__file__).resolve().parent.parent
    bad = []
    for path, end, pin, what in CLAIMS:
        f = root / path
        text = f.read_text(encoding="utf-8")
        if pin not in text:
            bad.append(f"{path}: pinned text moved or changed: {pin!r} -> re-point this entry")
            continue
        last = datetime.date.fromisoformat(end)
        if today > last:
            bad.append(f"{path}: claim expired {end} ({(today - last).days} days ago) -> re-verify {what}")
    for b in bad:
        print("EXPIRED " + b)
    if bad:
        return 1
    soon = [c for c in CLAIMS if (datetime.date.fromisoformat(c[1]) - today).days <= 14]
    for path, end, _pin, what in soon:
        print(f"due in {(datetime.date.fromisoformat(end) - today).days}d  {path} ({end}): {what}")
    print(f"ok: {len(CLAIMS)} dated claims, none expired as of {today}")
    return 0

if __name__ == "__main__":
    day = datetime.date.today()
    if "--on" in sys.argv:
        day = datetime.date.fromisoformat(sys.argv[sys.argv.index("--on") + 1])
    sys.exit(main(day))
