#!/usr/bin/env python3
"""Draft of the January 1, 2027 rewrite of /status-match/ (written 2026-12-29). Delete this file once it has been applied.

FRESH READ 2026-12-31 by an agent that saw only the page, the draft and that morning's fetched sources. Full findings:
logs/daily/2026-12-31.md, "Fresh readers on the January 1 drafts". STILL TO FIX BEFORE --write:
  - ATLANTIC CITY FIRST: its 2026 edition ran January 1 to December 31, 2026 and barred 2025 participants, so it looks annual and may have renewed by January 1. If c-ac shows a 2027 edition, 'Atlantic City (ended)', 'One route is still open' and the finder's diamondac text are wrong: write the 2027 edition up instead
  - the top of the page does not say what is still open. Name El Cortez and Club One (and Atlantic City if renewed) in the lede and the contents line; 'What is still open if I missed both?' is the sixth h3 under #last-days and omits #offers; the finder's default result shows two ended cards first
  - 'both read again on January 1' against #sources 'read again 2026-12-29'; 'The Reno casinos ... post one' is present tense and those pages are not on the read list
  - wrong tense, beyond the docstring's own list: the finder texts ('Show the card...', 'Rio matches it to Azul for 90 days', 'If you can get a card on the Caesars list, do that first', 'Bring the physical card...'); lede 'You get every published Las Vegas match for it, when the offer ends'; meta and og descriptions ('matches to: Caesars Diamond, Rio Rewards', 'with the end date'); JSON-LD dateModified; '...because Caesars wants to see a current card.'; the 'Do I have to gamble to use a match?' answer; the #states h2 and its 22 'Tiers Caesars takes' headers; 'Rio wants more than the card.'; 'Two more match cards'
  - Rio's end date rests on its Official Rules PDF alone (riolasvegas.com/wp-content/uploads/2026/06/Rio_Evergreen_Tier-Match_2026.pdf: 'will end 11:59 PM Thursday, December 31, 2026'); Rio's tier-match page still shows 'Get Matched' with no end date. jan1_fetch.sh saves it as rio-rules.txt


This is the "neither Caesars nor Rio has posted a 2027 offer" version. It puts the two closed offers in the past
tense and keeps the tables. It is a draft, not a source: every sentence below that says "when we looked on
January 1" is only true after these are read on January 1 (curl with a browser user agent, or headless Chrome
--dump-dom for caesars.com):

  1. caesars.com/myrewards/promotions/terms-and-conditions  (a 2027 Diamond Tier Match? grep "Offer Period")
  2. caesars.com/myrewards/promotions/diamond-tier-upgrade  (still there? new dates?)
  3. caesars.com/caesars-ac/casino/promotions/diamond-tier-match  (Atlantic City, a 2027 version?)
  4. riolasvegas.com/rio-rewards/tier-match-caesars-rewards, its "Official Rules" link, and /frequently-asked-questions
  5. elcortezhotelcasino.com/gaming/club-cortez and clubone.vegas/faqs  (still no end date?)

If any of them shows a 2027 offer, do not apply this: write that offer up instead and reuse the past-tense parts.

usage: python3 scripts/jan1_status_match.py            dry run: writes /tmp/status-match-jan1.html and runs the guard on it
       python3 scripts/jan1_status_match.py --write    edits guides/status-match/index.html
After --write: fix the four pins the guard reports ('Match first, then spend.', 'only the Official Rules carry the
December 31 end', and the two Rio quotes about the cage and approximate times, which the draft drops), remove the two status-match entries from check_dated_claims.py, rewrite the llms.txt line,
then the usual fact-check consult and two fresh readers before the push. Nothing here has had a fresh read.

Not covered by this draft, still in the present tense after it runs, to rewrite by hand the same session:
  - #first: the Reno / Black Hawk paragraph (it ends "Atlantic City is the only one we found that takes existing
    members", which the "(ended)" bullet above it now contradicts) and the Salute sentence ("Platinum is on Rio's list too")
  - #vegas: the heading, the intro and "Notes on the table" (Rio's chart and Caesars' list as 2026 lists)
  - #states: the intro ("A card from your local casino can make you Diamond on the Strip")
  - the finder's card texts in the script at the end of the page (the "ended" line switches itself; the body text does not)
  - #sources: add the January 1 read date
"""
import pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "guides/status-match/index.html"
h = PAGE.read_text()

# (old, new, times the old text must appear)
EDITS = [
    ("What Your Players Card Gets You (December 2026)</title>", "What Your Players Card Gets You (January 2027)</title>", 1),
    ("The Caesars and Rio offers end December 31, 2026.\">",
     "The Caesars and Rio offers ended December 31, 2026; El Cortez and Club One give no end date.\">", 1),
    ("with the end date and the catch. Two offers end December 31.\">",
     "with the end date and the catch. The Caesars and Rio offers ended December 31, 2026.\">", None),
    ("both end <b>December 31, 2026</b>. <a href=\"#last-days\">What a match made in the last three days gets you</a>.</p>",
     "both ended <b>December 31, 2026</b>. Neither casino had posted a 2027 offer when we looked on January 1, 2027, "
     "so their 2026 lists stay below for reference. <a href=\"#last-days\">If you matched in the last days of December</a>.</p>", 1),
    ("<a href=\"#last-days\">matching on December 29, 30 or 31</a>", "<a href=\"#last-days\">if you matched in late December</a>", 1),

    # last-days: same table, past tense around it
    ("<h2 id=\"last-days\">Matching on December 29, 30 or 31</h2>\n<p>Both offers are still open. The Caesars figures below come from its Diamond Tier Match terms and its promotion page, and the Rio figures from its Tier Match Offer rules. We read all three on December 29.</p>",
     "<h2 id=\"last-days\">If you matched in the last days of December</h2>\n<p>Both offers closed on December 31, 2026. This is what a match made on one of the last three days got. The Caesars figures come from its Diamond Tier Match terms and its promotion page, and the Rio figures from its Tier Match Offer rules, as we read all three on December 29, 2026.</p>", 1),
    ("<tr><th>Offer</th><th>Closes</th>", "<tr><th>Offer</th><th>Closed</th>", 1),
    ("<p>The Caesars offer is for new members only (<a href=\"#first\">read this before you join</a>). Its terms add",
     "<p>The Caesars offer was for new members only. Its terms add", 1),
    ("<h3>Is December 30 the last day at Caesars?</h3>\n<p>It is the last match date the extension chart covers. The last row",
     "<h3>Did a December 31 match get the extra year?</h3>\n<p>December 30 was the last match date the extension chart covers. The last row", 1),
    ("The Offer Period runs through December 31, so the terms still give a match made that day Diamond through January 31, 2027.",
     "The Offer Period ran through December 31, so the terms still give a match made that day Diamond through January 31, 2027.", 1),
    ("So ask at the Rewards Center before you count on an extension for a December 31 match, or rule one out.</p>",
     "So ask at a Rewards Center before you count on an extension for a December 31 match, or rule one out.</p>", 1),
    ("Ask the desk to confirm your match date, in writing if you can. The offer &ldquo;can be redeemed at any Caesars Rewards Center at a Participating Property&rdquo;, and neither the terms nor the promotion page gives a desk&rsquo;s hours.</p>",
     "If the desk gave you anything showing the day you matched, keep it.</p>", 1),
    ("<h3>Will Diamond show on the account before it runs out?</h3>\n<p>Caesars gives two limits and they differ.",
     "<h3>What if Diamond isn&rsquo;t on the account yet?</h3>\n<p>Caesars gave two limits and they differ.", 1),
    ("Each date moves at least a day later for each day you wait.", "Each date is at least a day later for each day later you matched.", 1),
    ("So at the terms&rsquo; limit, an upgrade asked for this week could be processed after the tier has ended, and neither page says what happens then. Both figures are limits, and neither page gives a usual time. Ask the desk whether Diamond is on your account before you walk away.</p>",
     "So at the terms&rsquo; limit, an upgrade asked for in the last days of December could be processed after the tier has ended, and neither page says what happens then. Both figures are limits, and neither page gives a usual time. If Diamond isn&rsquo;t showing, ask at a Caesars Rewards Center.</p>", 1),
    ("<h3>What does the extra year take with two or three days left?</h3>\n<p>1,250 Tier Credits, and the chart&rsquo;s earning window for them is &ldquo;December 1 - 31&rdquo;. <a href=\"#keep\">Keeping Diamond past January</a> prices that at Caesars&rsquo; published rates and lists three ways it can go wrong. All three are tighter with days left instead of weeks. A hotel stay is the least certain way to earn them now. The terms don&rsquo;t say whether a stay&rsquo;s credits count as earned on the nights you stay, at check-out or when they post, and the advice there is to check out well before December 31, or ask first. With days left, that means asking first. The terms also put the tracking on you:",
     "<h3>Did my December credits count toward the extra year?</h3>\n<p>The extra year took 1,250 Tier Credits, and the chart&rsquo;s earning window for them was &ldquo;December 1 - 31&rdquo;. That window has closed. A hotel stay is the least certain case. The terms don&rsquo;t say whether a stay&rsquo;s credits count as earned on the nights you stayed, at check-out or when they post (<a href=\"#keep\">more under keeping Diamond past January</a>). The terms put the tracking on you:", 1),
    ("<h3>Is a late Rio match shorter?</h3>\n<p>Not if the 90 days count from the day you match.",
     "<h3>When does a late Rio match end?</h3>\n<p>On the dates in the table, if the 90 days count from the day you matched.", 1),
    (" The rules say the offer &ldquo;can be redeemed at the Rio Rewards located at the cage&rdquo;. They also say &ldquo;All Promotion times are approximate&rdquo; and that Rio may change them, so don&rsquo;t leave it to the last hour of December 31.</p>",
     "</p>", 1),
    ("<h3>What if I can&rsquo;t get to a desk by Thursday?</h3>\n<p>Neither Caesars nor Rio had posted a 2027 offer when we looked on December 29 (<a href=\"#questions\">more under Questions</a>). At Rio, only the Official Rules carry the December 31 end. Its FAQ and the tier-match page we read that day describe the match with no end date, so it costs nothing to ask Rio in January. El Cortez&rsquo;s Club Cortez page and Club One&rsquo;s FAQ, both read again on December 29, give no end date for their matches",
     "<h3>What is still open if I missed both?</h3>\n<p>Neither Caesars nor Rio had posted a 2027 offer when we looked on January 1, 2027 (<a href=\"#questions\">more under Questions</a>). At Rio, only the Official Rules carried the December 31 end. Its FAQ and the tier-match page we read that day describe the match with no end date, so it costs nothing to ask at the Rio Rewards desk. El Cortez&rsquo;s Club Cortez page and Club One&rsquo;s FAQ, both read again on January 1, give no end date for their matches", 1),
    ("A Wyndham match that takes effect in December ends on January 31, 2027, and one that takes effect in January lasts a year longer",
     "A Wyndham match that takes effect in January 2027 lasts to January 31, 2028", 1),

    # first
    ("<p><b>Caesars&rsquo; nationwide match is for new members only.</b> Its rules say existing Caesars Rewards members &ldquo;will not be eligible for this offer.&rdquo; So if your card is on the list, take it to a Caesars Rewards Center with photo ID and ask for the Diamond Tier Match when you sign up. The rules don&rsquo;t say how long a membership counts as new, so signing up online first is a risk with nothing to gain.</p>",
     "<p><b>Caesars&rsquo; 2026 nationwide match was for new members only.</b> Its rules said existing Caesars Rewards members &ldquo;will not be eligible for this offer.&rdquo; It ended on December 31, 2026, and Caesars had posted no 2027 version when we looked on January 1, 2027. The 2026 offer opened on February 1. Our reading, not a Caesars rule: if a new one comes back on the same terms, anyone who joins Caesars in the meantime would be an existing member, so if your card is on the list below, joining before a 2027 offer is posted could cost you the match. The 2026 rules didn&rsquo;t say how long a membership counts as new.</p>", 1),
    ("<p>The card has to be current, with an expiration date that hasn&rsquo;t passed and the same name as your ID. You also have to sign up for Caesars&rsquo; marketing email.</p>",
     "<p>Under the 2026 terms the card had to be current, with an expiration date that hadn&rsquo;t passed and the same name as your ID. You also had to sign up for Caesars&rsquo; marketing email.</p>", 1),
    ("<p>This matters because there is a tempting shortcut the other way. Caesars Gold is free to anyone who joins, and Rio matches it to Azul. Take that, and you have become an existing Caesars member and may have given up Diamond to get it.</p>",
     "<p>The same goes for a shortcut that looked tempting in 2026. Caesars Gold is free to anyone who joins, and Rio&rsquo;s offer matched it to Azul. Anyone who took that became an existing Caesars member.</p>", 1),
    ("<h3>Already a Caesars member? Two routes are still open</h3>", "<h3>Already a Caesars member? One route is still open</h3>", 1),
    ("<li><b>Atlantic City.</b> Caesars, Harrah&rsquo;s and Tropicana there run their own Diamond match, &ldquo;open to existing and new Caesars Rewards members&rdquo;, through December 31, 2026. You do it in person in Atlantic City with a card from",
     "<li><b>Atlantic City (ended).</b> Caesars, Harrah&rsquo;s and Tropicana there ran their own Diamond match, &ldquo;open to existing and new Caesars Rewards members&rdquo;, through December 31, 2026. No 2027 version was posted when we looked on January 1, 2027. It was done in person in Atlantic City with a card from", 1),
    ("Anyone who used it in 2025 is out. You need 100 Tier Credits before the benefits load.</li>",
     "Anyone who had used it in 2025 was out, and it took 100 Tier Credits before the benefits loaded.</li>", 1),

    # keep
    ("<p>A matched Diamond tier runs out on <b>January 31, 2027</b>. Caesars extends it a full year, to January 31, 2028, if you earn enough Tier Credits by December 31. The later you match, the less it takes:</p>",
     "<p>A Diamond tier matched in 2026 runs out on <b>January 31, 2027</b>. Caesars&rsquo; terms extend it a full year, to January 31, 2028, for anyone who earned enough Tier Credits by December 31, 2026. The later the match, the less it took:</p>", 1),
    ("<p>At Caesars&rsquo; published rates, 1,250 is <b>$1,250</b> of direct-booked rooms and dining, or $6,250 through reel slots, which costs about $500 on average at an 8% hold. Earning Diamond the usual way takes 15,000. So a December trip you were taking anyway could carry Diamond through all of 2027.</p>\n<p>Three things can go wrong, and the rules don&rsquo;t settle them:</p>",
     "<p>At Caesars&rsquo; published rates, 1,250 was <b>$1,250</b> of direct-booked rooms and dining, or $6,250 through reel slots, which costs about $500 on average at an 8% hold. Earning Diamond the usual way takes 15,000. That earning window closed on December 31.</p>\n<p>If you earned the credits, three things can still get in the way, and the rules don&rsquo;t settle them:</p>", 1),
    ("You could spend for the 1,250 before you ever see Diamond on your account. Ask the desk to confirm your match date, and get it in writing if you can.</li>",
     "You could have earned the 1,250 before Diamond ever showed on your account. Ask a Rewards Center to confirm your match date.</li>", 1),
    ("The rules want them earned in December and don&rsquo;t mention late posting. Check out well before December 31, or ask first.</li>",
     "The rules wanted them earned in December and don&rsquo;t mention late posting. If a December stay&rsquo;s credits posted in January, ask.</li>", 1),
    ("<li><b>Order matters.</b> Credits earned before December 1 don&rsquo;t count toward the 1,250, and the rules don&rsquo;t say whether credits earned in December before the match do. Match first, then spend.</li>",
     "<li><b>Order mattered.</b> Credits earned before December 1 didn&rsquo;t count toward the 1,250, and the rules don&rsquo;t say whether credits earned in December before the match did.</li>", 1),

    # questions
    ("<p>Caesars Rewards and Rio Rewards publish which cards they take and the tier you get. El Cortez and Club One say they match and settle the tier at the desk. The Caesars and Rio offers end December 31, 2026.</p>",
     "<p>El Cortez and Club One say they match and settle the tier at the desk. Caesars Rewards and Rio Rewards published which cards they took and the tier you got, in offers that ended December 31, 2026. Neither had posted a 2027 offer when we looked on January 1, 2027.</p>", 1),
    ("<p>Neither has said, as of December 29. We read both sets of rules again that day: Caesars&rsquo; Offer Period still ends Thursday, December 31, 2026, and Rio&rsquo;s still ends at 11:59 PM that night, with no 2027 version posted by either. Caesars&rsquo; 2026 offer opened on February 1, so even if it returns there could be a gap in January.</p>",
     "<p>Neither has said, as of January 1, 2027. We read Caesars&rsquo; terms and promotion page and Rio&rsquo;s rules, tier-match page and FAQ that day, and found no 2027 version posted by either. Caesars&rsquo; 2026 offer opened on February 1, 2026, a month into the year.</p>", 1),
]

bad = [(a[:70], h.count(a)) for a, b, n in EDITS if (h.count(a) != n if n else h.count(a) < 1)]
if bad:
    sys.exit("anchors not found as expected (the page changed since 2026-12-29; fix the draft):\n" + "\n".join(f"  {c}x  {a}" for a, c in bad))
for a, b, n in EDITS:
    h = h.replace(a, b)

if "--write" in sys.argv:
    PAGE.write_text(h)
    print("written", PAGE)
else:
    tmp = pathlib.Path("/tmp/status-match-jan1.html")
    tmp.write_text(h)
    print(f"dry run: {len(EDITS)} edits fit; wrote {tmp}. Guard on the draft:")
    r = subprocess.run(["node", "scripts/check_status_match.js", str(tmp)], cwd=ROOT, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip().splitlines()
    print("\n".join(l for l in out if "AssertionError" in l or l.startswith("ok")) or r.returncode)
