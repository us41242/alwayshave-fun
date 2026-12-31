#!/usr/bin/env python3
r"""Draft of the January 1, 2027 rewrite of /tier-credits-reset/ (written 2026-12-31). Delete this file once it has been applied.

FRESH READ 2026-12-31 by an agent that saw only the page, the draft and that morning's fetched sources. Full findings:
logs/daily/2026-12-31.md, "Fresh readers on the January 1 drafts". STILL TO FIX BEFORE --write:
  - Caesars cell 'January 31, 2029': the page quotes no rule that dates an earned tier; carry the hedge the example sentence now has into the cell or the paragraph under the table
  - the lookup contradicts 'At Wynn and Boyd the wait is over': on January 1 with 0 credits it still prints the 'less than halfway ... earned after January 1, 2028 would hold ... to 2030' wait line for Wynn and Boyd. Fix the lookup's rule or the sentence
  - Station is stated flat (June 30, 2027; 'it counts in six-month periods') while #last-day keeps 'December 31 closes the count under both' and the FAQ's 'Earned annually'. Carry the conflict
  - 'Nothing. The Earn for Next Year promotion ended December 31, 2026.': /caesars-diamond/ says its bonus posts by January 31, 2027; say so, and name it beside the MGM and Boyd carryovers that 'can take all of January to show'
  - the lookup has no January 5 switch for Caesars' 2,500-credit bonus day (it prints the 5,000 total for a gap that is priced after January 5)
  - Boyd cell 'December 31, 2028' has no 'at least' (the example now does)
  - 'These are the lookup's own answers for January 1, 2027' is not true of the Boyd example (the lookup adds 'you hold Sapphire, and 500 carry'); the MGM example should say rollover credits may not show until January 31
  - 'The same holds at MGM through March 31.': no quoted MGM rule says a tier applies from the day reached; reword
  - lookup date tests compare against midnight: at 10:00 on March 31, 2027 it drops the Accelerator (not new; fix with >= end of day)
  - 'The count has restarted' heads a section where two counts are still open


Six counts closed December 31, 2026. The lookup rolls its own dates; this rolls the static copy and moves
#after-reset above #dates as the page's lead. It adds no facts: every new sentence is a tense change, a date the
lookup itself gives for January 1, 2027 (node, gap()/lines() with T = 2027-01-01), or a date already in the
2026 table. It is a draft, not a source. Read these on January 1 before --write (curl with a browser user agent;
headless Chrome --dump-dom for caesars.com and mgmresorts.com), and change the draft where a page has moved:

  1. caesars.com/myrewards/earn-and-redeem   (bonus chart still switches January 5? a day of 5,000 still +10,000?)
  2. caesars.com/myrewards/promotions and /promotions/terms-and-conditions   (a 2027 Earn for Next Year? If so the
     Caesars "Carries over" cell and the #rules first paragraph need it)
  3. MGM Milestones page (address in the /mgm-gold-platinum/ sources)   (a 2027 rollover? If so rewrite the MGM
     "Carries over" cell, the MGM example's last sentence, and the lookup's roll rule, which is keyed to 2026)
  4. mgmresorts.com/en/mgm-rewards/daily-tier-status-accelerator.html   (last promotional day still March 31, 2027?)
  5. rwlasvegas.com/genting-rewards/ and /genting-rewards/earn-redeem/   (February 1 rules out yet? count still to January 4?)
  6. rewards.boydgaming.com/tier-benefits/carryover-tier-credits   (caps unchanged; "no later than January 30")
  7. stationcasinos.com/my-rewards-boarding-pass/   (periods still January 1 to June 30 and July 1 to December 31)
  8. the Wynn Rewards terms and the Venetian Rewards Terms and Conditions   (thresholds 7,000 and the March 1 Tier Year)

usage: python3 scripts/jan1_tier_reset.py            dry run: writes /tmp/tier-reset-jan1.html and runs the guard on it
       python3 scripts/jan1_tier_reset.py --write    edits guides/tier-credits-reset/index.html

The dry run runs scripts/check_tier_reset.js on the draft and it FAILS at "caesars: static table lacks
December 31, 2026". That is expected. After --write change the guard like this (a /tmp copy with exactly these
changes passed on the draft on 2026-12-31):
  - T = new Date(2027, 0, 1)
  - keep the old WANT as WANT26 and use it in block 6 (back(id, WANT26[id][1]), Object.keys(WANT26)); new WANT:
      caesars, mgm, wynn: ['December 31, 2027', 'January 31, 2029']    boyd, rio: ['December 31, 2027', 'December 31, 2028']
      station: ['June 30, 2027', 'December 31, 2027']    rw and venetian unchanged
  - the seven '#deadlines no longer says' pins follow the players cards #deadlines roll (a separate rewrite; until
    that page is rolled those pins still pass and the two tables disagree by a year, so do both the same session)
  - block 3, the worked examples:
      ex('caesars', 0, 15000, ['15,000 Tier Credits short of Diamond', 'one bonus day of 5,000', '$50,000 of video poker coin-in, about $230', '$25,000 of slot coin-in at about $2,000', '$150,000 of video poker', 'runs to January 31, 2029']);
      ex('mgm', 7500, 75000, ['67,500 Tier Credits short of Gold', '$16,875 of hotel', 'it is $10,000, using one bonus day of 40,000', "Check MGM's Milestones page", 'runs to January 31, 2029']);
      ex('boyd', 3000, 50000, ['47,000 Tier Credits short of Onyx', 'cannot be priced', 'runs to December 31, 2028']);
      page pins: '15,000 short', '5,000 Tier Credits from play pays a 10,000 bonus', '$50,000 of video poker coin-in, about $230',
        '$25,000 of slot coin-in at about $2,000', '$150,000 of video poker', '67,500 short', '$16,875 of hotel',
        '40,000 Tier Credits pays 60,000 more', '$10,000 of spend', 'Onyx is 47,000 away'
  - block 6: the section now ends at '<h2 id="dates"', not '<h2 id="examples"'
Also after --write: remove the 2026-12-31 tier-credits-reset entry from check_dated_claims.py (its pin 'close on
<b>December 31, 2026</b>' is gone) and add one for 'stays open through January 4, 2027' (last true 2027-01-04);
rewrite the llms.txt line (proposal below); homepage tile and 'Short of a tier with the year ending?' sentence
(their own dated claim); sitemap lastmod; then check_all.sh, the fact-check consult and two fresh readers.
Nothing here has had a fresh read.

Proposed llms.txt line (replace the sentences up to "A last-day section"; keep the rest, but its first words
"A last-day section quotes" and the after-the-reset sentence can stay as they are):
  - [Tier Credits reset? When your tier ends, the next deadline and the cost of a tier](https://alwayshave.fun/tier-credits-reset/):
    six of eight Las Vegas players card counts (Caesars, MGM, Wynn, Boyd, Rio, Station's July to December period)
    closed 2026-12-31 and restarted at zero; Resorts World's closes 2027-01-04, the Venetian's 2027-02-28. Pick a
    card, enter the credits you hold and the tier you want; get the date the count closes (2027-12-31 at five,
    2027-06-30 at Station), the cost of the gap at published earn rates, what carries over and how long the tier lasts.

Not covered by this draft, to rewrite by hand the same session:
  - the examples are new inputs (from zero, from MGM's 7,500 rollover, from 3,000 Boyd carryover). The lookup's Boyd
    line for 3,000 says "you hold Sapphire, and 500 carry": it reads the tier from this count, so the example leaves it out
  - the finder's default (this draft sets 13,800 to 0): load the page and look at what it shows first
  - #rules link text 'The MGM page has the day-by-day plan' is changed to 'The MGM page has the Accelerator chart':
    check it against /mgm-gold-platinum/#time-left after jan1_mgm_olympus.py has run
  - #last-day and #posts-later are left as written except one sentence (Station's two closing days). They read as
    rules, not as news, but re-read them once: 'the night of December 31 posts on January 1' and the advice paragraphs
  - #sources: add the January 1 read date and what was re-read
  - the lookup's Resorts World promo line (Holiday Tier Booster, shows nothing after December 28) can be deleted
"""
import pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "guides/tier-credits-reset/index.html"
h = PAGE.read_text()

# (old, new, times the old text must appear)
EDITS = [
    # head
    ("Tier Credits Short? Deadline, Cost to Finish and Carryover for 8 Las Vegas Players Cards",
     "Tier Credits Reset: When Your Tier Ends and What the Next One Costs, 8 Las Vegas Players Cards", 2),
    ('<meta name="description" content="Pick your players card, enter your Tier Credits and the tier you want: get the date the count closes, the cost of the gap at published earn rates, what carries over and how long the tier lasts. Caesars, MGM, Wynn, Boyd, Rio, Station, Resorts World, Venetian. Six counts close December 31, 2026.">',
     '<meta name="description" content="Six Las Vegas players card counts restarted at zero on January 1, 2027. When the tier on your card ends, the date the new count closes, the cost of a tier at published earn rates, what carried over and how long the tier lasts. Caesars, MGM, Wynn, Boyd, Rio, Station, Resorts World, Venetian.">', 1),
    ('"dateModified":"2026-12-28"', '"dateModified":"2027-01-01"', 1),
    ('<meta property="og:title" content="Tier Credits short? What it costs to finish before the count resets">',
     '<meta property="og:title" content="Tier Credits reset to zero? When your tier ends and what the next one costs">', 1),
    ('<meta property="og:description" content="Eight Las Vegas players cards: the deadline, the price of the gap, and what carries over.">',
     '<meta property="og:description" content="Eight Las Vegas players cards: when the tier on your card ends, the next deadline, and the price of a tier.">', 1),
    ("<h1>Tier Credits short? <span>The deadline, the cost to finish, and what carries over</span></h1>",
     "<h1>Tier Credits reset? <span>When your tier ends, the next deadline, and what a tier costs</span></h1>", 1),

    # lede, finder default, contents line
    ("<p class=\"lede\">Pick your Las Vegas players card, type in the credits you have, and pick the tier you want. You get the date the count closes, what the gap costs at the program&rsquo;s published earn rates, what carries into the next count, and how long the tier lasts. Six of the eight counts here close on <b>December 31, 2026</b>: five calendar-year programs and Station&rsquo;s July to December period. A zero count after the reset does not end your tier that day at MGM or Wynn, and Caesars dates its 2026 benefits to January 31: <a href=\"#after-reset\">when the tier on your card ends</a>.</p>",
     "<p class=\"lede\">Six of the eight counts here closed on <b>December 31, 2026</b> and restarted at zero the next day: five calendar-year programs and Station&rsquo;s July to December period. A zero count does not end your tier that day at MGM or Wynn, and Caesars dates its 2026 benefits to January 31: <a href=\"#after-reset\">when the tier on your card ends</a>. Resorts World&rsquo;s count stays open through January 4, 2027 and the Venetian&rsquo;s through February 28, 2027. For the count you are in now, pick your Las Vegas players card, type in the credits you have, and pick the tier you want. You get the date the count closes, what the gap costs at the program&rsquo;s published earn rates, what carries into the next count, and how long the tier lasts.</p>", 1),
    ('min="0" value="13800">', 'min="0" value="0">', 1),
    ("<p class=\"toc\">On this page: <a href=\"#dates\">every deadline and earn rate</a> &middot; <a href=\"#after-reset\">after the reset: when your tier ends</a> &middot; <a href=\"#examples\">three worked examples</a> &middot; <a href=\"#rules\">finish or wait</a> &middot;",
     "<p class=\"toc\">On this page: <a href=\"#after-reset\">after the reset: when your tier ends</a> &middot; <a href=\"#dates\">every deadline and earn rate</a> &middot; <a href=\"#examples\">three worked examples</a> &middot; <a href=\"#rules\">what a tier costs now</a> &middot;", 1),

    # dates table: the six counts that began January 1 (dates are the lookup's own for 2027-01-01)
    ("<p>Every date and rate is from the program&rsquo;s own pages. The page for each card gives the source and the date we read it.</p>",
     "<p>Every date and rate is from the program&rsquo;s own pages. The page for each card gives the source and the date we read it. Six rows are the counts that began on January 1, 2027 (at Station, its January to June period). The Resorts World and Venetian rows are last year&rsquo;s counts, still open.</p>", 1),
    ("Caesars Rewards</a></td><td>December 31, 2026</td><td>January 31, 2028</td>", "Caesars Rewards</a></td><td>December 31, 2027</td><td>January 31, 2029</td>", 1),
    ("<td>Nothing, apart from <a href=\"/caesars-diamond/#earn-for-next-year\">Earn for Next Year</a>, a promotion through December 31, 2026</td>",
     "<td>Nothing. The <a href=\"/caesars-diamond/#earn-for-next-year\">Earn for Next Year</a> promotion ended December 31, 2026.</td>", 1),
    ("MGM Rewards</a></td><td>December 31, 2026</td><td>January 31, 2028</td>", "MGM Rewards</a></td><td>December 31, 2027</td><td>January 31, 2029</td>", 1),
    ("<td>7,500 if you earned 50,000 in 2026, 25,000 if you earned 125,000</td>",
     "<td>For the 2026 count MGM added 7,500 at 50,000 earned and 25,000 at 125,000. Check its Milestones page for a 2027 version.</td>", 1),
    ("Wynn Rewards</a></td><td>December 31, 2026</td><td>January 31, 2028</td>", "Wynn Rewards</a></td><td>December 31, 2027</td><td>January 31, 2029</td>", 1),
    ("Boyd Rewards</a></td><td>December 31, 2026</td><td>December 31, 2027</td>", "Boyd Rewards</a></td><td>December 31, 2027</td><td>December 31, 2028</td>", 1),
    ("Rio Rewards</a></td><td>December 31, 2026</td><td>December 31, 2027</td>", "Rio Rewards</a></td><td>December 31, 2027</td><td>December 31, 2028</td>", 1),
    ("<td>December 31, 2026 (July to December period)</td><td>June 30, 2027</td>", "<td>June 30, 2027 (January to June period)</td><td>December 31, 2027</td>", 1),

    # after-reset: it now sits above the table, and the table no longer holds the dates the closed counts set
    ("If it did, nothing changes on that date, and the &ldquo;tier it sets runs to&rdquo; column above is how long you have (for Caesars that column rests on the same benefits sentence quoted below).",
     "If it did, nothing changes on that date. The tier the closed count set runs to January 31, 2028 at Caesars, MGM and Wynn, to December 31, 2027 at Rio and at least that long at Boyd, and to June 30, 2027 at Station for status earned July to December 2026 (for Caesars that date rests on the same benefits sentence quoted below). At Resorts World and the Venetian the count is still open.", 1),
    ("is under <a href=\"#rules\">finish now, or wait for the restart</a>.</p>", "is under <a href=\"#rules\">what a tier costs now and how long it runs</a>.</p>", 1),

    # examples: the lookup's answers for January 1, 2027
    ("<p>These are the lookup&rsquo;s own answers for December 21, 2026.</p>",
     "<p>These are the lookup&rsquo;s own answers for January 1, 2027, the first day of six new counts.</p>", 1),
    ("<li><b>Caesars, 13,800 Tier Credits, wants Diamond.</b> You are 1,200 short. One day with 1,000 Tier Credits from play pays a 1,000 bonus and finishes it. That is <b>$10,000 of video poker coin-in, about $46 of expected loss</b> on 9/6 Jacks or Better, or $5,000 of slot coin-in at about $400. Without a bonus day the same gap is $12,000 of video poker. <a",
     "<li><b>Caesars, starting from zero, wants Diamond.</b> You are 15,000 short. One day with 5,000 Tier Credits from play pays a 10,000 bonus and finishes it. That is <b>$50,000 of video poker coin-in, about $230 of expected loss</b> on 9/6 Jacks or Better, or $25,000 of slot coin-in at about $2,000. Without a bonus day the same gap is $150,000 of video poker. Diamond set by this count runs to January 31, 2029 if Caesars keeps its February-to-January benefit year. <a", 1),
    ("<li><b>MGM, 68,000 Tier Credits, wants Gold.</b> You are 7,000 short, which is <b>$1,750 of hotel, dining, show or spa spend</b> at 4 per $1. With the Daily Tier Status Accelerator, which counts Tier Credits earned at MGM&rsquo;s Las Vegas properties and now runs to March 31, 2027, one day of 5,000 Tier Credits pays 1,250 more, and the gap becomes $1,438 of spend. You have already passed 50,000, so <b>7,500 rollover Tier Credits go to your 2027 count either way</b>. <a",
     "<li><b>MGM, 7,500 rollover Tier Credits from 2026, wants Gold.</b> You are 67,500 short, which is <b>$16,875 of hotel, dining, show or spa spend</b> at 4 per $1. With the Daily Tier Status Accelerator, which counts Tier Credits earned at MGM&rsquo;s Las Vegas properties and runs to March 31, 2027, one day of 40,000 Tier Credits pays 60,000 more, and the gap becomes $10,000 of spend. Gold set by this count runs to January 31, 2029. The 7,500 was MGM&rsquo;s rollover for 2026. Check its Milestones page for a 2027 version. <a", 1),
    ("<li><b>Boyd, 18,000 Tier Credits.</b> You already hold Emerald, and it runs to the end of 2027. 3,000 of your credits carry into the 2027 count, as long as they were earned at Boyd properties. Onyx is 32,000 away, and Boyd publishes no Tier Credit rate for any game, so nobody outside Boyd can price that gap. <a",
     "<li><b>Boyd, 3,000 Tier Credits carried over from 2026, wants Onyx.</b> Onyx is 47,000 away, and Boyd publishes no Tier Credit rate for any game, so nobody outside Boyd can price that gap. Onyx set by this count runs to at least December 31, 2028. Boyd awards carryover credits no later than January 30, so yours may not show yet. <a", 1),

    # rules
    ("<h2 id=\"rules\">Finish now, or wait for the restart?</h2>", "<h2 id=\"rules\">The count has restarted: what a tier costs now and how long it runs</h2>", 1),
    ("<p><b>If you are close, finish.</b> Apart from the Boyd and MGM carryovers and <a href=\"/caesars-diamond/#earn-for-next-year\">Caesars&rsquo; Earn for Next Year promotion</a>, what you have earned counts for nothing toward a tier after the restart.",
     "<p><b>What carried.</b> Apart from the Boyd and MGM carryovers and <a href=\"/caesars-diamond/#earn-for-next-year\">Caesars&rsquo; Earn for Next Year promotion</a>, which ended December 31, 2026, what you earned in the closed count counts for nothing toward a tier in the new one.", 1),
    ("<p><b>At Caesars, one bonus level gets smaller after the restart.</b>", "<p><b>At Caesars, one bonus level gets smaller on January 5.</b>", 1),
    ("a day of 2,500 Tier Credits pays a bonus of 2,500, where it pays 5,000 today.", "a day of 2,500 Tier Credits pays a bonus of 2,500, where it pays 5,000 through January 4.", 1),
    ("<p><b>If you are far away at Wynn, Boyd, Resorts World or the Venetian, wait.</b> Each of those says a tier applies from the day you reach it, and each count also sets the tier for the period after it. Wynn Platinum reached on December 30, 2026 runs 13 months, to January 31, 2028. Reached on January 2, 2027 it runs almost 25 months, to January 31, 2029, for the same 7,000 Tier Credits.</p>",
     "<p><b>At Wynn and Boyd the wait is over.</b> Each says a tier applies from the day you reach it, and each count also sets the tier for the period after it. Wynn Platinum reached on December 30, 2026 runs 13 months, to January 31, 2028. Reached on January 2, 2027 it runs almost 25 months, to January 31, 2029, for the same 7,000 Tier Credits. <b>If you are far away at Resorts World or the Venetian, wait</b>, for the same reason: their counts are still open, to January 4 and February 28.</p>", 1),
    ("<p><b>MGM no longer pulls the other way.</b>", "<p><b>The same holds at MGM through March 31.</b>", 1),
    ("So the same rule holds at MGM for the first three months: starting from zero, a Gold day in January costs the same $10,000 and runs a year longer. The December 31 room night posts after midnight, too late for 2026. <a href=\"/mgm-gold-platinum/#time-left\">The MGM page has the day-by-day plan</a>.</p>",
     "So starting from zero, a Gold day in January, February or March costs $10,000, and Gold reached in the 2027 count runs to January 31, 2029. <a href=\"/mgm-gold-platinum/#time-left\">The MGM page has the Accelerator chart</a>.</p>", 1),
    ("At the Venetian a tier reached in December ends on the same date as one reached in January or February. December only gets you the tier sooner.",
     "At the Venetian a tier reached in January or February ends on the same date as one reached in December, February 29, 2028.", 1),
    ("once activated at a kiosk, ends at 11:59 p.m. on December 28, 2026. From December 29 the same tier costs the ordinary amount of play,",
     "once activated at a kiosk, ended at 11:59 p.m. on December 28, 2026. Since December 29 the same tier costs the ordinary amount of play,", 1),

    # last-day: Station's current period closes June 30
    ("The last day is December 31 at six of them, January 4 at Resorts World and the last day of February at the Venetian,",
     "The last day is December 31 at five of them, June 30 and December 31 at Station (it counts in six-month periods), January 4 at Resorts World and the last day of February at the Venetian,", 1),
]

bad = [(a[:70], h.count(a)) for a, b, n in EDITS if h.count(a) != n]
if bad:
    sys.exit("anchors not found as expected (the page changed since 2026-12-31; fix the draft):\n" + "\n".join(f"  {c}x  {a}" for a, c in bad))
for a, b, n in EDITS:
    h = h.replace(a, b)

# move #after-reset (heading to the line before #examples) above #dates
d, a, e = h.index('<h2 id="dates">'), h.index('<h2 id="after-reset">'), h.index('<h2 id="examples">')
assert d < a < e, "sections are not in the order this draft expects"
h = h[:d] + h[a:e] + h[d:a] + h[e:]
assert h.index('<h2 id="after-reset">') < h.index('<h2 id="dates">') < h.index('<h2 id="examples">') and h.count('<h2 ') == 7

if "--write" in sys.argv:
    PAGE.write_text(h)
    print("written", PAGE)
else:
    tmp = pathlib.Path("/tmp/tier-reset-jan1.html")
    tmp.write_text(h)
    print(f"dry run: {len(EDITS)} edits fit, #after-reset moved above #dates; wrote {tmp}. Guard on the draft (expected to fail, see docstring):")
    r = subprocess.run(["node", "scripts/check_tier_reset.js", str(tmp)], cwd=ROOT, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip().splitlines()
    print("\n".join(l for l in out if "AssertionError" in l or l.startswith("check_tier_reset")) or r.returncode)
