#!/usr/bin/env python3
"""Draft of the January 1, 2027 rewrite of /status-match/ (written 2026-12-29). Delete this file once it has been applied.

FRESH READ 2026-12-31 (morning) by an agent that saw only the page, the draft and that morning's fetched sources. Full findings:
logs/daily/2026-12-31.md, "Fresh readers on the January 1 drafts". The evening session wrote its list into EDITS: the lede and
contents line name El Cortez and Club One first (#still-open), the finder's closed cards are in the past tense, #first (Reno
and Salute), #vegas, #states and its 23 column heads, three #questions answers, meta, og, JSON-LD and the Sources read dates.
STILL TO DECIDE BEFORE --write (it needs the January 1 fetch):
  - ATLANTIC CITY FIRST: its 2026 edition ran January 1 to December 31, 2026 and barred 2025 participants, so it looks annual and
    may have renewed by January 1. caesars.com refused headless Chrome on the evening of 12-31 (an Incapsula page, 83 characters),
    so it was not re-read then. If c-ac shows a 2027 edition, these EDITS are wrong: 'Atlantic City (ended)', 'One route is still
    open', 'So Atlantic City was the only one we found that took existing members', the finder's diamondac text, and the lede and
    #still-open should name it as open. Write the 2027 edition up instead.
  - every "January 1, 2027" and "2027-01-01" in EDITS is a read that has to happen first: bash scripts/jan1_fetch.sh, then read
    c-terms, c-upgrade, c-ac, the four rio files, rio-rules.txt, ec and c1. If a page could not be fetched, take its 2027-01-01
    out of the Sources edits and say in the sentence which day it was last read.
  - Rio's end date rests on its Official Rules PDF alone ('will end 11:59 PM Thursday, December 31, 2026'); Rio's tier-match page
    still showed 'Get Matched' with no end date on 12-31. If that page changes, say what it says.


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
--write also changes four pins in scripts/check_status_match.js, drops the two status-match entries from
scripts/check_dated_claims.py and rewrites the llms.txt line (GUARD, LLMS_OLD/LLMS_NEW below). The whole of it was run in a
throwaway worktree on 2026-12-31 and the full suite passed there (check_all.sh has the repo path written into it: to test in a
copy, sed its cd line). After --write: bash scripts/check_all.sh, sitemap lastmod, the fact-check consult, and a fresh reader
on the page as written before the push.

The finder: 'over' is true from January 1, so the nocard card's own text and the 'today < END' clause are never shown again.
They are left in place (dead, harmless); delete them with END when the page is next rebuilt for a 2027 offer.

Left as written on purpose: the El Cortez and Club One bullets (still open), #offers and #no (read 2026-12-17 and
2026-11-30, dated in place).

SECOND FRESH READ 2026-12-31 evening, on the draft with the additions (20 quotes: 18 exact, 'open to existing' differs by a
capital, Fontainebleau's "may honor" has no saved source). Twelve points, all written into EDITS: #still-open is its own h2
above #last-days; Rio's closed cards carry their own end line (its rules ended it, its page gives no date); "90 days from the
sign up date, which they don't define"; the no-card answer is retitled; El Cortez's card asks whether an out-of-state card
counts; Wyndham "with no end date in its rules" and Caesars' "may adjust" sentence; Salute quoted as "Platinum level benefits";
"Hotel credits can post after check-out" (no page we have read says when they post).
"""
import pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "guides/status-match/index.html"
h = PAGE.read_text()

# (old, new, times the old text must appear)
EDITS = [
    ("What Your Players Card Gets You (December 2026)</title>", "What Your Players Card Gets You (January 2027)</title>", 1),
    ("Pick the casino card you hold and see every Las Vegas tier it matches to: Caesars Diamond, Rio Rewards, El Cortez, Club One. Covers 172 listings across 22 states and Ontario. The Caesars and Rio offers end December 31, 2026.\">",
     "Pick the casino card you hold and see which Las Vegas status matches are still open. El Cortez and Club One give no end date; the Caesars Diamond and Rio offers ended December 31, 2026 under their posted rules. Covers 172 listings across 22 states and Ontario from the 2026 Caesars list.\">", 1),
    ("\"dateModified\":\"2026-12-29\"", "\"dateModified\":\"2027-01-01\"", 1),
    ("Pick your card and see every Las Vegas status match it gets you, with the end date and the catch. Two offers end December 31.\">",
     "Pick your card and see which Las Vegas status matches are still open. El Cortez and Club One give no end date; the Caesars and Rio offers ended December 31, 2026.\">", 1),
    ("You get every published Las Vegas match for it, when the offer ends, and the catch. The two biggest, Caesars Diamond and Rio Rewards, both end <b>December 31, 2026</b>. <a href=\"#last-days\">What a match made in the last three days gets you</a>.</p>",
     "You get every published Las Vegas match for it, whether it is still open, and the catch. <b>El Cortez and Club One still match</b>, and neither gives an end date (<a href=\"#still-open\">what is still open</a>). "
     "The two biggest offers, Caesars Diamond and Rio Rewards, both ended <b>December 31, 2026</b>. Neither casino had posted a 2027 offer when we looked on January 1, 2027, "
     "so their 2026 lists stay below for reference. Rio&rsquo;s end date is in its Official Rules only, and its tier-match page gives none, so it costs nothing to ask at its desk. <a href=\"#last-days\">If you matched in the last days of December</a>.</p>", 1),
    ("<a href=\"#last-days\">matching on December 29, 30 or 31</a>", "<a href=\"#still-open\">what is still open</a> &middot; <a href=\"#last-days\">if you matched in late December</a>", 1),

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
    ("<h3>What if I can&rsquo;t get to a desk by Thursday?</h3>\n<p>Neither Caesars nor Rio had posted a 2027 offer when we looked on December 29 (<a href=\"#questions\">more under Questions</a>). At Rio, only the Official Rules carry the December 31 end. Its FAQ and the tier-match page we read that day describe the match with no end date, so it costs nothing to ask Rio in January. El Cortez&rsquo;s Club Cortez page and Club One&rsquo;s FAQ, both read again on December 29, give no end date for their matches (<a href=\"#vegas\">both are under the Las Vegas table</a>). Caesars&rsquo; rules for its Wyndham match give no end date either, though they say the offer &ldquo;may be cancelled or modified at any time, without notice&rdquo;.",
     "<h3 id=\"still-open\">What is still open?</h3>\n<p>El Cortez&rsquo;s Club Cortez page and Club One&rsquo;s FAQ, both read again on January 1, 2027, give no end date for their matches (<a href=\"#vegas\">both are under the Las Vegas table</a>). An offer match is a different thing, and the three resorts we found that publish one are under <a href=\"#offers\">offer matches</a>. Neither Caesars nor Rio had posted a 2027 offer when we looked on January 1, 2027 (<a href=\"#questions\">more under Questions</a>). At Rio, only the Official Rules carried the December 31 end. Its FAQ and the tier-match page we read that day describe the match with no end date, so it costs nothing to ask at the Rio Rewards desk. Caesars&rsquo; rules for its Wyndham match give no end date either, though they say the offer &ldquo;may be cancelled or modified at any time, without notice&rdquo;.", 1),
    ("A Wyndham match that takes effect in December ends on January 31, 2027, and one that takes effect in January lasts a year longer",
     "A Wyndham match that takes effect in January 2027 lasts to January 31, 2028", 1),

    # first
    ("<p><b>Caesars&rsquo; nationwide match is for new members only.</b> Its rules say existing Caesars Rewards members &ldquo;will not be eligible for this offer.&rdquo; So if your card is on the list, take it to a Caesars Rewards Center with photo ID and ask for the Diamond Tier Match when you sign up. The rules don&rsquo;t say how long a membership counts as new, so signing up online first is a risk with nothing to gain.</p>",
     "<p><b>Caesars&rsquo; 2026 nationwide match was for new members only.</b> Its rules said existing Caesars Rewards members &ldquo;will not be eligible for this offer.&rdquo; It ended on December 31, 2026, and Caesars had posted no 2027 version when we looked on January 1, 2027. The 2026 offer opened on February 1. Our reading, not a Caesars rule: if a new one comes back on the same terms, anyone who joins Caesars in the meantime would be an existing member, so if your card is on the list below, joining before a 2027 offer is posted could cost you the match. The 2026 rules didn&rsquo;t say how long a membership counts as new.</p>", 1),
    ("<p>The card has to be current, with an expiration date that hasn&rsquo;t passed and the same name as your ID. You also have to sign up for Caesars&rsquo; marketing email.</p>",
     "<p>Under the 2026 terms the card had to be current, with an expiration date that hadn&rsquo;t passed and the same name as your ID. You also had to sign up for Caesars&rsquo; marketing email.</p>", 1),
    ("<p>This matters because there is a tempting shortcut the other way. Caesars Gold is free to anyone who joins, and Rio matches it to Azul. Take that, and you have become an existing Caesars member and may have given up Diamond to get it.</p>",
     "<p>One shortcut in 2026 had that cost. Caesars Gold is free to anyone who joins, and Rio&rsquo;s offer matched it to Azul. Anyone who took that became an existing Caesars member.</p>", 1),
    ("<h3>Already a Caesars member? Two routes are still open</h3>", "<h3>Already a Caesars member? One route is still open</h3>", 1),
    ("<li><b>Atlantic City.</b> Caesars, Harrah&rsquo;s and Tropicana there run their own Diamond match, &ldquo;open to existing and new Caesars Rewards members&rdquo;, through December 31, 2026. You do it in person in Atlantic City with a card from",
     "<li><b>Atlantic City (ended).</b> Caesars, Harrah&rsquo;s and Tropicana there ran their own Diamond match, &ldquo;open to existing and new Caesars Rewards members&rdquo;, through December 31, 2026. No 2027 version was posted when we looked on January 1, 2027. It was done in person in Atlantic City with a card from", 1),
    ("Anyone who used it in 2025 is out. You need 100 Tier Credits before the benefits load.</li>",
     "Anyone who had used it in 2025 was out, and it took 100 Tier Credits before the benefits loaded.</li>", 1),

    # keep
    ("<p>A matched Diamond tier runs out on <b>January 31, 2027</b>. Caesars extends it a full year, to January 31, 2028, if you earn enough Tier Credits by December 31. The later you match, the less it takes:</p>",
     "<p>A Diamond tier matched in 2026 runs out on <b>January 31, 2027</b>. Caesars&rsquo; terms extend it a full year, to January 31, 2028, for anyone who earned enough Tier Credits by December 31, 2026. The later the match, the less it took:</p>", 1),
    ("<p>At Caesars&rsquo; published rates, 1,250 is <b>$1,250</b> of direct-booked rooms and dining, or $6,250 through reel slots, which costs about $500 on average at an 8% hold. Earning Diamond the usual way takes 15,000. So a December trip you were taking anyway could carry Diamond through all of 2027.</p>\n<p>Three things can go wrong, and the rules don&rsquo;t settle them:</p>",
     "<p>At Caesars&rsquo; published rates, 1,250 was <b>$1,250</b> of direct-booked rooms and dining, or $6,250 through reel slots, which costs about $500 on average at an 8% hold. Earning Diamond the usual way takes 15,000. The window for earning the 1,250 closed on December 31, 2026.</p>\n<p>If you earned the credits, three things can still get in the way, and the rules don&rsquo;t settle them:</p>", 1),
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
    # added 2026-12-31 evening: the tense leftovers the fresh reader listed, #first, #vegas, #states, the finder texts, #sources
    ("<p>We looked for other Caesars casinos with a match of their own. The Reno casinos (Eldorado, Silver Legacy and Circus Circus) post one, and so do Horseshoe and Lady Luck in Black Hawk, Colorado. Both matches are for new members only. The promotion pages for Lake Tahoe and Harrah&rsquo;s Laughlin list none. So Atlantic City is the only one we found that takes existing members.</p>",
     "<p>We looked for other Caesars casinos with a match of their own on December 17, 2026, and have not read those pages since. The Reno casinos (Eldorado, Silver Legacy and Circus Circus) posted one then, and so did Horseshoe and Lady Luck in Black Hawk, Colorado. Both matches were for new members only. The promotion pages for Lake Tahoe and Harrah&rsquo;s Laughlin listed none. So Atlantic City was the only one we found that took existing members.</p>", 1),
    ("Platinum is on Rio&rsquo;s list too, for Rio Gold.</p>", "Platinum was on Rio&rsquo;s 2026 list too, for Rio Gold.</p>", 1),
    ("<h2 id=\"vegas\">Las Vegas cards and what they match to</h2>\n<p>Find your card&rsquo;s row, then your tier. A tier that isn&rsquo;t listed has no published match at that casino.</p>",
     "<h2 id=\"vegas\">Las Vegas cards and what they matched to in 2026</h2>\n<p>These are the 2026 lists from Caesars and Rio. Both offers ended on December 31, 2026, and the table stays for reference. Find your card&rsquo;s row, then your tier. A tier that isn&rsquo;t listed had no published match at that casino.</p>", 1),
    ("<p>Two more match cards but don&rsquo;t publish which tier you land on:</p>",
     "<p>Two casinos still match cards. Neither publishes which tier you land on:</p>", 1),
    ("<p>Notes on the table. Rio publishes a chart for these five programs only, and its FAQ says a representative &ldquo;may match&rdquo; your tier, so the desk has the last word. Rio&rsquo;s list skips plain Caesars Diamond, between Platinum and Diamond Plus, so ask. A Rio match lasts 90 days,",
     "<p>Notes on the table. Rio published a chart for these five programs only, and its FAQ says a representative &ldquo;may match&rdquo; your tier, so the desk had the last word. Rio&rsquo;s list skipped plain Caesars Diamond, between Platinum and Diamond Plus. A Rio match lasts 90 days,", 1),
    ("Caesars still calls Station&rsquo;s card by its old name, myRewards. It lists Platinum and President against Red Rock, Green Valley Ranch and Palace Station, and Chairman against Santa Fe, Sunset and Boulder Station and the Wildfire group. Durango isn&rsquo;t named. Caesars takes Club Serrano&rsquo;s Amber and Diamond from Yaamava&rsquo; in California but doesn&rsquo;t name Palms, and Golden Nugget&rsquo;s Chairman and Elite from Laughlin, Tahoe, Atlantic City, Biloxi and Lake Charles but doesn&rsquo;t name Las Vegas. Those two are worth asking about. It also still lists the Cosmopolitan&rsquo;s old Identity card, though that casino now uses MGM Rewards.</p>",
     "Caesars&rsquo; 2026 list still called Station&rsquo;s card by its old name, myRewards. It listed Platinum and President against Red Rock, Green Valley Ranch and Palace Station, and Chairman against Santa Fe, Sunset and Boulder Station and the Wildfire group. Durango wasn&rsquo;t named. Caesars took Club Serrano&rsquo;s Amber and Diamond from Yaamava&rsquo; in California but didn&rsquo;t name Palms, and Golden Nugget&rsquo;s Chairman and Elite from Laughlin, Tahoe, Atlantic City, Biloxi and Lake Charles but didn&rsquo;t name Las Vegas. It also still listed the Cosmopolitan&rsquo;s old Identity card, though that casino now uses MGM Rewards.</p>", 1),
    ("<p>Rio wants more than the card. Its FAQ asks for", "<p>Rio wanted more than the card. Its FAQ asks for", 1),
    ("<h2 id=\"states\">Cards from home that match to Caesars Diamond</h2>\n<p>A card from your local casino can make you Diamond on the Strip. Caesars&rsquo; rules hold <b>172 listings across 22 states and Ontario</b>, and the match can be done at any participating Caesars Rewards Center, not only the one near home. Names are as Caesars prints them,",
     "<h2 id=\"states\">Cards from home that matched to Caesars Diamond in 2026</h2>\n<p>In 2026 a card from your local casino could make you Diamond on the Strip. That offer ended on December 31, 2026, and these lists stay for reference: a new offer, if one is posted, can change any row. Caesars&rsquo; 2026 rules held <b>172 listings across 22 states and Ontario</b>, and the match could be done at any participating Caesars Rewards Center, not only the one near home. Names are as Caesars printed them,", 1),
    ("<th>Tiers Caesars takes</th>", "<th>Tiers Caesars took in 2026</th>", 23),
    ("<h3>What is the cheapest card that matches to Caesars Diamond?</h3>", "<h3>What was the cheapest card that matched to Caesars Diamond?</h3>", 1),
    ("Ask Station when a new tier shows on your card before you plan around it, because Caesars wants to see a current card.</p>",
     "That is from the 2026 list. If a 2027 offer is posted, read its list first, and ask Station when a new tier shows on your card before you plan around it, because the 2026 terms wanted a current card.</p>", 1),
    ("<p>Not to get the tier. Keeping it, or unlocking some of the benefits, takes earned credits, and those can come from rooms and dining at Caesars. A match is worth having when you were going anyway.",
     "<p>At Caesars and Rio in 2026, not to get the tier. Keeping Caesars Diamond, or unlocking some of its benefits, took earned credits, and those could come from rooms and dining at Caesars. El Cortez says its match is for &ldquo;qualified players&rdquo; and doesn&rsquo;t say what qualifies, so ask at the desk. A match is worth having when you were going anyway.", 1),

    # the finder: the "ended" line and the order switch themselves (END); these are the texts under a closed card
    ("'New Caesars members only. Show the card, unexpired, and photo ID in the same name at a Caesars Rewards Center, and sign up for its email. Lasts to January 31, 2027'",
     "'It was for new Caesars members only. It took the card, unexpired, photo ID in the same name at a Caesars Rewards Center, and signing up for its email. A match made in 2026 lasts to January 31, 2027, or a year longer for anyone who earned the extension'", 1),
    ("'#keep', 'How to keep it, and what can go wrong'", "'#keep', 'The extension, and what can go wrong'", 1),
    ("'The Atlantic City version takes existing Caesars members too. In person at Caesars, Harrah’s or Tropicana in Atlantic City, and not if you used it in 2025.'",
     "'The Atlantic City version took existing Caesars members too. It was done in person at Caesars, Harrah’s or Tropicana in Atlantic City, and not by anyone who had used it in 2025.'", 1),
    ("'Caesars lists this card and tier from the same club’s casinos elsewhere, but doesn’t name the Las Vegas one. New Caesars members only, so ask before you join.'",
     "'Caesars listed this card and tier from the same club’s casinos elsewhere, but didn’t name the Las Vegas one. The offer was for new Caesars members only.'", 1),
    ("'Rio lists Caesars Platinum and Diamond Plus but not plain Diamond. Platinum matches to Rio Gold, so ask for at least that.'",
     "'Rio listed Caesars Platinum and Diamond Plus but not plain Diamond. Platinum matched to Rio Gold.'", 1),
    ("'Lasts 90 days. Bring the physical card, unexpired, photo ID in the same name, and a printed offer or your casino’s app to the Rio Rewards desk. U.S. residents, 21 and over. Earned the usual way, it takes '",
     "'Rio’s rules made a matched tier valid 90 days from the sign up date, which they don’t define. Rio asked for the physical card, unexpired, photo ID in the same name, and a printed offer or your casino’s app at the Rio Rewards desk. U.S. residents, 21 and over. Earned the usual way, the tier takes '", 1),

    # sources: the January 1 read (only true after the five reads in the docstring)
    ("(the Caesars and Rio offer rules again on 2026-12-24, 2026-12-28 and 2026-12-29)", "(the Caesars and Rio offer rules again on 2026-12-24, 2026-12-28, 2026-12-29 and 2027-01-01)", 1),
    ("caesars.com/myrewards/promotions/diamond-tier-upgrade, read 2026-12-29)", "caesars.com/myrewards/promotions/diamond-tier-upgrade, read 2026-12-29 and 2027-01-01)", 1),
    ("elcortezhotelcasino.com/gaming/club-cortez, read again 2026-12-29)", "elcortezhotelcasino.com/gaming/club-cortez, read again 2026-12-29 and 2027-01-01)", 1),
    ("riolasvegas.com/frequently-asked-questions, read again 2026-12-24 at its new address)", "riolasvegas.com/frequently-asked-questions, read again 2026-12-24 at its new address and 2027-01-01)", 1),
    ("clubone.vegas/faqs, read again 2026-12-29)", "clubone.vegas/faqs, read again 2026-12-29 and 2027-01-01)", 1),
    ("Caesars Atlantic City <i>Diamond Tier Match</i> (caesars.com/caesars-ac/casino/promotions/diamond-tier-match);", "Caesars Atlantic City <i>Diamond Tier Match</i> (caesars.com/caesars-ac/casino/promotions/diamond-tier-match, read again 2027-01-01);", 1),
    # second fresh read, 2026-12-31 evening
    ("<li><b>Hotel credits post days after check-out.</b>", "<li><b>Hotel credits can post after check-out.</b>", 1),
    ("<h2 id=\"keep\">Keeping Diamond past January</h2>", "<h2 id=\"keep\">Keeping Diamond past January: what a 2026 match took</h2>", 1),
    ("and Wyndham Diamond or Titanium to Caesars Diamond, any time of year.", "and Wyndham Diamond or Titanium to Caesars Diamond, with no end date in its rules.", 1),
    ("So if the choice is yours, apply in January 2027 and it lasts to January 31, 2028.</li>",
     "So if the choice is yours, apply in January 2027 and it lasts to January 31, 2028. That is the rule as written: the same rules say Caesars &ldquo;may adjust the February 1 &ndash; January 31 program year&rdquo; at any time, and the end date with it.</li>", 1),
    ("<p>Caesars and Wyndham match both ways, all year, and", "<p>Caesars and Wyndham match both ways, with no end date in Caesars&rsquo; rules, and", 1),
    ("Caesars&rsquo; Salute card upgrades you to Platinum when you sign up and show military ID.",
     "Caesars&rsquo; promotions list says veterans and active duty military who sign up and show military ID get its Salute card, &ldquo;with an automatic upgrade to Platinum level benefits&rdquo;. Signing up for it is joining Caesars, so the note above applies.", 1),
    ("cortez: ['El Cortez: your tier matched', 'No end date given', 'Takes a current card from any Las Vegas based casino, for “qualified players”. It doesn’t publish which tier you get, so ask at the Club Cortez desk.',",
     "cortez: ['El Cortez: matches your tier', 'No end date given', st => 'Takes a current card from any Las Vegas based casino, for “qualified players”. ' + (st === LV ? '' : 'Yours is a Las Vegas program’s card from a casino elsewhere, so ask whether it counts. ') + 'It doesn’t publish which tier you get, so ask at the Club Cortez desk.',", 1),
    ("diamondask: ['Caesars Diamond: ask',", "diamondask: ['Caesars Diamond: card not named',", 1),
    ("+ '. Normally 15,000 Tier Credits.'", "+ '. Diamond normally takes 15,000 Tier Credits.'", 1),
    ("  const NOCARD_OVER = 'Caesars Gold is free when you join. In 2026 Rio matched it to Azul for 90 days, and the Caesars Diamond match was for new members only. Both offers ended December 31, 2026.';",
     "  const RIO_END = over ? 'Rio’s rules ended this offer December 31, 2026. Its tier-match page gave no end date when we looked on January 1, 2027, so ask at the desk.' : end;\n"
     "  const NOCARD_OVER = 'Caesars Gold is free when you join. In 2026 Rio matched it to Azul for 90 days, and the Caesars Diamond match was for new members only. Both offers ended December 31, 2026. If the Caesars match comes back on the same terms, joining now would make you an existing member.';", 1),
    ("rioask: ['Rio Rewards: ask', end,", "rioask: ['Rio Rewards: ask', RIO_END,", 1),
    ("CARD['rio' + t] = ['Rio ' + t, end,", "CARD['rio' + t] = ['Rio ' + t, RIO_END,", 1),
    ("nocard: ['Start with a free card', end,", "nocard: ['Before you join Caesars', end,", 1),
    ("'#first', 'Why the order matters']", "'#first', 'Read this before you join Caesars']", 1),
]

bad = [(a[:70], h.count(a)) for a, b, n in EDITS if (h.count(a) != n if n else h.count(a) < 1)]
if bad:
    sys.exit("anchors not found as expected (the page changed since 2026-12-29; fix the draft):\n" + "\n".join(f"  {c}x  {a}" for a, c in bad))
for a, b, n in EDITS:
    h = h.replace(a, b)
# what is still open leads the page: lift its block out of #last-days and set it above, as an h2
i, j = h.index('<h3 id="still-open">'), h.index('<h2 id="first">')
blk = h[i:j].replace('<h3 id="still-open">What is still open?</h3>', '<h2 id="still-open">What is still open</h2>')
assert blk.count("<h2") == 1 and blk.count("<p>") == 1, "the still-open block is not one heading and one paragraph"
h = h[:i] + h[j:]
k = h.index('<h2 id="last-days">'); h = h[:k] + blk + h[k:]

# The guard, the dated claims and llms.txt follow the page (added 2026-12-31 evening). Old pin -> new pin.
GUARD = [("'Match first, then spend.'", "'El Cortez and Club One still match'"),
         ("'only the Official Rules carry the December 31 end'", "'only the Official Rules carried the December 31 end'"),
         ("'&ldquo;can be redeemed at the Rio Rewards located at the cage&rdquo;'", "'id=\"still-open\"'"),
         ("'&ldquo;All Promotion times are approximate&rdquo;'", "'Tiers Caesars took in 2026'")]
GJS = ROOT / "scripts/check_status_match.js"
g = GJS.read_text()
assert all(g.count(a) == 1 for a, b in GUARD), "guard pins moved; fix GUARD"
for a, b in GUARD:
    g = g.replace(a, b)
LLMS_OLD = ("get every published Las Vegas match. Caesars Diamond Tier Match (new members only, ends 2026-12-31; the separate Atlantic City version also takes existing members, in person there; "
            "172 eligible casino listings across 22 states and Ontario, listed in full by state with tiers), Rio Rewards Tier Match (Caesars, MGM, Station, Boyd and Palms cards, 90 days, ends 2026-12-31), "
            "El Cortez (any Las Vegas based casino card, tier set at the desk), Club One (one match per lifetime of the account). A Caesars match made")
LLMS_NEW = ("see which Las Vegas status matches are open. Open with no published end date when read 2027-01-01: El Cortez (any Las Vegas based casino card, tier set at the desk) and "
            "Club One (one match per lifetime of the account). Ended 2026-12-31, with no 2027 offer posted by either casino when read 2027-01-01: Caesars Diamond Tier Match (new members only; "
            "the separate Atlantic City version also took existing members, in person there; 172 eligible casino listings across 22 states and Ontario, kept in full by state with tiers for reference) "
            "and Rio Rewards Tier Match (Caesars, MGM, Station, Boyd and Palms cards, 90 days). A Caesars match made")
LL = ROOT / "llms.txt"; ll = LL.read_text()
assert ll.count(LLMS_OLD) == 1, "llms.txt status match line changed; fix LLMS_OLD"
DC = ROOT / "scripts/check_dated_claims.py"; dc = dc0 = DC.read_text()
for needle in ('"Both offers are still open."', '"both end <b>December 31, 2026</b>"'):
    i = dc.index('    ("guides/status-match/index.html", "2026-12-31", ' + needle); dc = dc[:i] + dc[dc.index('),\n', i) + 3:]
assert dc0.count("\n") - dc.count("\n") == 4, "expected to drop two two-line claims"

if "--write" in sys.argv:
    PAGE.write_text(h); GJS.write_text(g); LL.write_text(ll.replace(LLMS_OLD, LLMS_NEW)); DC.write_text(dc)
    print("written:", PAGE, GJS.name, LL.name, DC.name, "- now bash scripts/check_all.sh")
else:
    tmp = pathlib.Path("/tmp/status-match-jan1.html")
    tmp.write_text(h)
    tg = ROOT / "scripts/.check_status_match_jan1.js"; tg.write_text(g)   # beside the real one so its relative paths hold
    print(f"dry run: {len(EDITS)} edits fit; wrote {tmp}. The guard as --write will leave it, on the draft:")
    r = subprocess.run(["node", str(tg), str(tmp)], cwd=ROOT, capture_output=True, text=True); tg.unlink()
    out = (r.stdout + r.stderr).strip().splitlines()
    print("\n".join(l for l in out if "AssertionError" in l or l.startswith("ok")) or r.returncode)
