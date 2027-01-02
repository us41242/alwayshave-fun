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
    ("guides/players-cards-compared/index.html", "2027-01-04", "that evening the Rio Rewards page and the brochure it links still showed the 2026 figures",
     "Rio changed riolasvegas.com/terms-of-use on 2027-01-01 (slots $1, video poker $5, Sapphire 15,000, Platinum 200,000, President's Club) while /rio-rewards and the brochure still showed $1.25, $10, Azul 10,000, Platinum 250,000. Re-read all three and the FAQ. When the page catches up (or the terms revert): collapse the two-version text in players-cards #rio, players-card-changes #rio and its table row, the tier-credits-reset Rio row + P.rio + its note, the status-match Rio card and Notes paragraph, llms.txt, README, and the guards check_rio.js, check_tier_reset.js, check_changes.js; add the new benefits list if one is posted"),
    ("guides/caesars-diamond/index.html", "2027-01-04", "The calculators on this page use today&rsquo;s chart until January 5.",
     "Caesars' 2,500-credit daily bonus pays +2,500 from 2027-01-05 (footnote on caesars.com/myrewards/earn-and-redeem, firecrawl, first seen 2026-12-23). Re-read the chart, then switch [2500, 5000] to [2500, 2500] in caesars-diamond (BONUS and TC_BONUS), caesars-olympus (BONUS), tier-credits-reset (P.caesars.bonus), players-cards-compared (bonus:[[500,125],...] in its tier calculator, and footnote 5) and the guards check_diamond_page.js + check_tier_reset.js; rewrite #bonus-2027, the Diamond Plus row ($4,000 / $460, 10,000 earned), the bonus-day plans paragraph, the rules bullets on both pages and the $184 sentence in #earn-for-next-year"),
    ("guides/players-card-changes/index.html", "2027-01-08", "re-read each program&rsquo;s own rewards pages on <b>January 2, 2027</b>",
     "2027 changes page, re-read 2027-01-02 (Caesars refused, its sentences carry 12-30/12-31 reads): re-read all eight programs weekly (bash scripts/jan1_fetch.sh plus mgm tiers/earn, station boarding pass + promotions + gift days, venetian rewards/terms/promotions, the RW rules PDF and Rio brochure; diff against the last copies) and re-date the lede, the table heading, #sources, llms.txt and README. Watch for: Caesars 2027 benefits list / Olympus founding members / a 2027 Diamond Tier Match / Share The Rewards (Muse said 2027-01-02 it is listed again, unread by us); the January 5 bonus change moving to the past tense; MGM Milestone Rewards details and a 2027 rollover; Resorts World Rewards details (due January; its front page card still said 'Now - December 31, 2026' for the new member offer on 01-02); Rio's page catching up with its rules; the homepage sentence 'four of eight have'"),
    ("guides/tier-credits-reset/index.html", "2027-01-31", "Not on the day of the reset at MGM or Wynn, and Caesars&rsquo; benefits run past it too.",
     "#after-reset (written 2026-12-30): on January 1 move it above #dates and make it the page's lead (title and description too); after January 31 the Caesars, MGM and Wynn tiers from the 2025 count have ended, so put those three rows in the past tense; re-read the Resorts World row once the February 1 rules are out; the Venetian row is live until February 28"),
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
    ("guides/status-match/index.html", "2027-01-04", "would not load for us",
     "Status match: caesars.com refused our reads on 2026-12-31 evening and 2027-01-01 (Incapsula). Read the Diamond Tier Match terms, the diamond-tier-upgrade page and the Atlantic City diamond-tier-match page; then either write up a 2027 offer or replace every 'would not load for us' sentence (lede, #still-open, #keep, #questions, the finder's Atlantic City text, Sources, llms.txt) with the date read"),
    ("guides/tier-credits-reset/index.html", "2027-01-04", "stays open through January 4, 2027",
     "Tier gap page lede: Resorts World's count closes January 4, 2027. Put the sentence in the past tense and roll the Resorts World row of #dl (the lookup rolls itself); Resorts World Rewards replaces the program February 1, so do not project a 2028 date"),
    ("guides/players-cards-compared/index.html", "2027-03-31", "now through 2027-03-31",
     "MGM Daily Tier Status Accelerator window (mgmresorts.com/en/mgm-rewards/daily-tier-status-accelerator.html; MGM moved the end from 2026-12-31 to 2027-03-31 between 12-18 and 12-21, so re-read in March, it may move again); also #deadlines 'MGM no longer pulls the other way' and the #mgm paragraph"),
    ("index.html", "2027-03-31", "Accelerator day, through March 31, 2027",
     "Homepage tier table: MGM Accelerator end date"),
    ("guides/tier-credits-reset/index.html", "2027-03-31", "gives March 31, 2027 as the last promotional day",
     "Tier gap lookup: MGM Accelerator end (bonusEnds in the lookup data, the MGM example and the 'finish or wait' paragraph)"),
    ("guides/mgm-gold-platinum/index.html", "2027-03-31", "Las Vegas only, through March 31, 2027",
     "MGM Daily Tier Status Accelerator window (extended from 2026-12-31, seen 2026-12-21); page calculator already degrades, prose does not; llms.txt carries the date too"),
    ("guides/resorts-world-genting-rewards-tiers/index.html", "2027-01-04", "January 4, 2027",
     "Genting Rewards tier year rolls over 2027-01-05; thresholds may change. Also rewrite #questions: the '2026 GR Tier F&B Credit' kiosk offer name, the 2028/2029 status dates"),
    ("guides/mgm-gold-platinum/index.html", "2027-01-31", "Is MGM running a Tier Credit bonus in January 2027?",
     "MGM #december-bonus question names the month: re-read mgmresorts.com/en/mgm-rewards.html and the Accelerator page for other Tier Credit bonuses, then retitle it for February and re-date 'both read'; same day, check the account-side wording in #time-left and #rollover (rollover credits were due to show by January 31, 2027) and whether milestones.html now says what 2027 earns toward 2028 (if so, restore a rollover row in the calculator)"),
    ("guides/mgm-gold-platinum/index.html", "2027-03-31", "<b>Yes, through March 31, 2027.</b>",
     "MGM #questions 'Will the Accelerator run in 2027?' and 'Is MGM running a Tier Credit bonus in December 2026?' (the second goes stale 2027-01-01: retitle it to the current month or drop it); re-read the Accelerator page"),
    ("guides/caesars-olympus/index.html", "2027-01-04", "caesars.com would not load for us on January 1 or January 2",
     "Olympus page (rewritten 2027-01-02 on the 2026-12-31 read; caesars.com refused reads January 1 and 2): re-read caesars.com/myrewards/olympus for a 2027 threshold, whether Founding Members have been announced, and events; then replace every 'last read December 31, 2026' / 'had not published' sentence, the calculator note, the homepage ranked-table row ('No 2027 line published when last read, December 31'), llms.txt and README. Calculator BONUS switches [2500, 5000] to [2500, 2500] on 2027-01-05 (Caesars Diamond claim)"),
    ("guides/venetian-rewards-tiers/index.html", "2027-09-30", "The page gives no 2027 dates yet (read 2026-12-20).",
     "Grazie Gifts (venetianlasvegas.com/venetian-rewards/gifts.html): re-read for the 2027 event dates and give them; the 2026 sentence is already written to read true after the event"),
    ("guides/players-cards-compared/index.html", "2027-01-31", "Each prize expires 48 hours after it is issued.</td><td>January 31, 2027 (extended from December 31, 2026)</td>",
     "#sign-up Resorts World New Member Promotion, extended to January 31, 2027 by rules '2026 v2 (12.18.2026)' (rwlasvegas.com/gaming/casino-events/new-member-sign-up-promotion/): Genting Rewards becomes Resorts World Rewards February 1. Re-read, give the Resorts World Rewards version or say it ended; also the 'runs a month longer' paragraph, the pointer in resorts-world #tier-booster, the #rw-new-member paragraph on players-card-changes and llms.txt"),
    ("guides/players-cards-compared/index.html", "2027-01-04", "We have not read whether it continues: caesars.com would not load for us on January 1 or January 2",
     "#sign-up Caesars Share The Rewards referral: its 2026 rules ran January 1 to December 31, 2026 (promotions terms page, saved 2026-12-31). Muse said on 2027-01-02 that caesars.com/myrewards/promotions lists it again (card image 'sharetherewards27', caesars.com/myrewards/share-the-rewards, no end date shown); unread by us. Re-read and give the 2027 version or say it ended; same sentence on players-card-changes #caesars ('Two offers ended December 31')"),
    ("guides/players-cards-compared/index.html", "2027-12-31", "<td>December 31, 2027 (the 2027 terms, posted by January 1)</td>",
     "#sign-up Wynn Rewards New Member Spin Promotions (wynnlasvegas.com/casino/promotions/new-member): re-read for the 2028 terms (the 2027 terms were read 2027-01-01: same prizes and thresholds as 2026)"),
    ("guides/players-cards-compared/index.html", "2027-04-22", "The credits last three days.</td><td>April 22, 2027</td>",
     "#sign-up Venetian New Member Bonus rules ran April 22, 2026 to April 22, 2027: re-read the rules PDF"),
    ("guides/players-cards-compared/index.html", "2027-01-04", "Resorts World counts until <b>January 4, 2027</b>",
     "#deadlines (rolled 2027-01-01): Resorts World's 2026 count closes January 4. Roll its row to the count that opens January 5 (Y per row in check_deadlines.js, pin in check_tier_reset.js), put the dining credit bullet ('on or before January 4') and the lede's 'Two 2026 counts are still open' in the past tense, and re-read rwlasvegas.com/genting-rewards for the Resorts World Rewards rules"),
    ("guides/players-cards-compared/index.html", "2027-01-04", "caesars.com would not load for us that day",
     "#deadlines lede and Sources: caesars.com refused our reads 2026-12-31 evening and 2027-01-01. Read caesars.com/myrewards/earn-and-redeem (reset to 0 on January 1) and the Benefits Overview (does it date 2027 benefits February 1, 2027 to January 31, 2028?), then replace both sentences with the read date"),
    ("guides/players-cards-compared/index.html", "2027-01-31", "MGM says to allow until January 31 for its rollover credits to show",
     "#deadlines: Boyd's carryover (by January 30) and MGM's rollover (by January 31) have posted; put the bullet in the past tense, and re-read mgmresorts.com/en/mgm-rewards/milestones.html for a 2027 into 2028 rollover ('More details coming soon' on 2027-01-01)"),
    ("guides/players-cards-compared/index.html", "2027-02-28", "<td>February 28, 2027</td>",
     "#deadlines: the Venetian's tier year closes on the last day of February. Roll its row to the year that opens March 1 and rewrite the 'starting from zero at the Venetian, wait for the restart' sentence"),
    ("guides/players-cards-compared/index.html", "2027-06-30", "<td>June 30, 2027 (January to June period)</td>",
     "#deadlines: Station's January to June period closes. Roll its row to July to December and re-read stationcasinos.com/my-rewards-boarding-pass/ (six-month periods vs the FAQ's 'Earned annually')"),
    ("guides/resorts-world-genting-rewards-tiers/index.html", "2027-01-04", "<b>December 14 to 28, 2026:</b>",
     "RW December Tier Booster (past tense since 2026-12-28): the tier year it fed has closed. Drop the lede pointer, put the dated 'ends at 11:59 p.m. on December 28' sentences in the past tense (here, tier-credits-reset's Resorts World paragraph, llms.txt), re-read rwlasvegas.com/gaming/casino-events (not /casino-promotions, a 404) and rewrite #tier-booster's 'Is there another one?'; keep the 2X table only while the thresholds and rates hold"),
    ("guides/caesars-diamond/index.html", "2027-01-31", "Until it does, a 2027 Tier Score that shows only what you earned this year is not an error.",
     "Caesars Earn for Next Year (past tense since 2027-01-02): the rules post the bonus 'no later than Sunday, January 31, 2027' and the Goodbye 2026 sweepstakes draws by the same day. After January 31 shrink #earn-for-next-year to a short record (what it paid, that it has posted) and the lede pointer with it; check caesars.com/myrewards/promotions for a successor; the pointer in caesars-olympus #time-left is still present tense until the Olympus rewrite"),
    ("guides/station-boarding-pass-tiers/index.html", "2027-01-22", "<b>January 8 and 22, 2027</b>",
     "Station January Gift Days are over: read stationcasinos.com/play/gaming-promotions/ for February's gift days (the link is /play/sc-gaming-promotions/<month>-gift-days/), put them in #gift-days, move January to the past-months sentence (300 base points three months running?), and check Bonus Multiplier Days still says Thursday and Sunday"),
    ("guides/players-cards-compared/index.html", "2027-01-08", "Sign-ups from October 1 to December 31, 2026",
     "#sign-up-more Virgin Cherry Rewards New Sign-Up Offer (virginhotelslv.com/casino/promotions/): re-read for the 2027 offer; also re-read Fontainebleau's Instant Indulgence terms (the posted period ended June 30, 2026) and the other seven rows"),
    ("index.html", "2027-01-04", "Resorts World counts until January 4, 2027 and the Venetian until the end of February",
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
