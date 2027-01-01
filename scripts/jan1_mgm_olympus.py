#!/usr/bin/env python3
"""Draft of the January 1, 2027 rewrite of /mgm-gold-platinum/ and /caesars-olympus/ (written 2026-12-30).
Same pattern and same warning as scripts/jan1_status_match.py. Delete this file once it has been applied.

It puts the December sections in the past tense. It is a draft, not a source. Read these on January 1 FIRST
(headless Chrome --dump-dom; both sites refuse curl), and diff them against the 2026-12-30 copies if /tmp/ahf30
still exists:

  1. mgmresorts.com/en/mgm-rewards.html                               (still "Now - March 31, 2027"? any other Tier Credit bonus?)
  2. mgmresorts.com/en/mgm-rewards/daily-tier-status-accelerator.html (last promotional day; bonus chart)
  3. mgmresorts.com/en/mgm-rewards/milestones.html                    (2027 wording: does it now say what 2027 earns toward 2028?)
  4. mgmresorts.com/en/mgm-rewards/program-rules.html                 (rule 17 unchanged?)
  5. caesars.com/myrewards/olympus                                    (a 2027 threshold? Founding Members announced? events?)

On 2026-12-30 all five read as the site describes them: Accelerator to March 31, 2027, Milestones still worded for
2026 into 2027, Olympus page unchanged since 2026-12-06. If 3 or 5 has new 2027 text, write that up instead of the
"hasn't said" sentences below. READ is the date string the new sentences carry; they are only true after the read.

FRESH READ 2026-12-31 evening by an agent that saw the two drafted pages and the 2026-12-30 copies in /tmp/ahf30 (20 quotes,
19 exact, "on each January 1" differs by a capital; every worked figure holds except the Olympus one below; the Signature
Experiences figures could not be checked, that page is not saved). Fixed in EDITS: "The reset does not lower your tier before
February 1" (rule 17 lets a member advance at any time), "is a promotional day", "MGM says to allow until January 31",
"by program rule 17" on the 2029 date, "Founding Members" for "first class".
STILL TO FIX BEFORE --write, none of it on the "Not covered" list below:
  - MGM calculator row 'Rolls over to 2027, if bonuses count' / 'nothing (it starts at 50,000)': credits entered on January 1
    are 2027 credits and Milestones publishes a rollover for 2026 only. Remove the row and its script strings until MGM
    publishes a 2027 rule
  - MGM contradiction: 'The night of December 31 posts on January 1, too late for 2026' against 'Two things MGM's pages don't
    say ... which tier year the January 1 posting of a December 31 room night belongs to'. Make it 'too late for a December 31
    bonus'
  (the Olympus 40% arithmetic the reader found was corrected on the live page the same evening: $200 to $400, commit b4ec2aa)
  (the wrong-tense MGM and Olympus sentences the reader listed, and both dateModified values, are now in EDITS)
  - the "Not covered" list says the Olympus title carries the date; it does not
  - still in the draft from the "Not covered" list: MGM lede 'What you can still reach before December 31', 'earn it by
    December 30 and ask at an MGM Rewards desk first', 'late-December purchases may miss the cutoff', 'whether it fits before
    December 31', 'read 2026-12-21, now runs the offer'; Olympus description, lede, calculator intro, Atlantic City question

usage: python3 scripts/jan1_mgm_olympus.py            dry run: checks every old text is on its page exactly as often as stated
       python3 scripts/jan1_mgm_olympus.py --write    edits the two pages
After --write: bash scripts/check_all.sh and fix the pins check_mgm_page.js and check_olympus_page.js report; remove
the 2026-12-31 MGM and Olympus entries from check_dated_claims.py (and the homepage Olympus one after fixing the
ranked table there); rewrite the llms.txt lines; then the fact-check consult and two fresh readers before the push.

Not covered, to do by hand the same session:
  - MGM #rollover bullets: "Accelerator bonuses should count, but don't leave it to the last day" (now: look at the
    account after January 31), "Card and cruise credits count" (late-December card purchases), and the spend table's
    sentence about bonus days "in the first three months"
  - MGM #calc intro "whether it fits before December 31", and the lede if it still speaks of December
  - MGM #questions "When do MGM Tier Credits reset?" (true as written; add the link to /tier-credits-reset/#after-reset)
  - Olympus: title, description, lede and the calculator intro all say "by December 31, 2026"; the 2027 line is
    unknown until Caesars publishes it, so they need a sentence each, not a tense change
  - Olympus "Is there an Olympus event in Atlantic City in December 2026?" (re-date after the read, or drop)
  - the homepage ranked tier table's "300,000 Tier Credits by December 31, 2026"
  - both pages' Sources lines: add the January 1 read date
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
READ = "2027-01-01"
MGM, OLY = "guides/mgm-gold-platinum/index.html", "guides/caesars-olympus/index.html"


def block(f, start, end):
    """The page text from start up to (not including) end, so a whole table or paragraph can be an 'old' text."""
    h = (ROOT / f).read_text()
    i = h.find(start)
    j = h.find(end, i + 1)
    return h[i:j] if i >= 0 and j > i else f"<<block not found: {start[:50]}>>"


# (file, old, new, times the old text must appear)
EDITS = [
    # MGM #time-left: the plans for December are over. Heading, intro, table and its reading note go; the posting rule stays.
    (MGM, block(MGM, '<h2 id="time-left">', "<h3>The New Year's Eve room night doesn't count for 2026</h3>"),
     '<h2 id="time-left">The 2026 count has closed: what January changes</h2>\n'
     "<p>The 2026 count closed at the end of December 31, 2026, and program rule 17 set every balance to zero on January 1. "
     "<b>The reset does not lower your tier before February 1.</b> Credits earned in 2026 set your tier for February 1, 2027 to January 31, 2028, "
     "and until then the benefit year that began February 1, 2026 is still running "
     '(<a href="/tier-credits-reset/#after-reset">when the tier on your card ends, program by program</a>). '
     'Rollover Tier Credits, 7,500 or 25,000, are added after the reset, and MGM says to allow until January 31, 2027 (<a href="#rollover">below</a>). '
     f"The Accelerator did not end with the year: MGM's Accelerator page, read {READ}, gives <b>March 31, 2027</b> as the last promotional day. "
     "A bonus day now counts toward your 2027 count, and by program rule 17 a tier reached in 2027 lasts through January 31, 2029.</p>\n", 1),
    (MGM, "<h3>The New Year's Eve room night doesn't count for 2026</h3>", "<h3>The New Year's Eve room night posted on January 1</h3>", 1),
    (MGM, "The night of December 30 posts at about 2:00 am on December 31, the last promotional day of 2026. The night of December 31 posts at about 2:00 am on <b>January 1</b>, after the 2026 count has closed. So the New Year's Eve room night can't count toward a December 31 bonus. Now that the offer runs to March 31, 2027, January 1 is a promotional day as well, and by the same rule that night's charges are earned on it.</p>",
     "The night of December 30 posted at about 2:00 am on December 31, the last promotional day of 2026. The night of December 31 posted at about 2:00 am on <b>January 1</b>, after the 2026 count had closed, so it could not count toward a December 31 bonus. The offer runs to March 31, 2027, so January 1 is a promotional day as well, and by the same rule that night's charges were earned on it.</p>", 1),
    (MGM, block(MGM, "<p>What does count on December 31: dinner, a show, the spa and gaming", "<p>Two things MGM's pages don't say"), "", 1),
    (MGM, "<p>Two things MGM's pages don't say (program rules read 2026-12-10, Accelerator page read again 2026-12-21).",
     f"<p>Two things MGM's pages don't say (program rules and Accelerator page read again {READ}).", 1),
    (MGM, "While the offer ended on December 31 it was fair to assume 2026. Now that it runs on into 2027, that is less safe. If your plan depends on a December 31 bonus, ask at an MGM Rewards desk before you spend, or finish a day earlier.</p>",
     "If a December 31 bonus or that room night is what decides your tier or your rollover, look at your account once the rollover has posted (MGM says to allow until January 31, 2027) and ask at an MGM Rewards desk if it is not what you expected.</p>", 1),

    # MGM #rollover: tense, and the December decision paragraph goes
    (MGM, "Your 2026 balance goes to zero on January 1, 2027, and MGM then adds back a fixed amount. Earn 50,000 Tier Credits between January 1 and December 31, 2026 and you start 2027 with <b>7,500</b>. Earn 125,000 and you start with <b>25,000</b>.",
     "Your 2026 balance went to zero on January 1, 2027, and MGM then adds back a fixed amount. If you earned 50,000 Tier Credits between January 1 and December 31, 2026 you start 2027 with <b>7,500</b>. If you earned 125,000 you start with <b>25,000</b>.", 1),
    (MGM, block(MGM, "<p><b>Is it worth one more day in December?</b>", "<p>The details, from MGM's Milestones page"), "", 1),

    # MGM #questions: the December question becomes the current month's (only after reading pages 1 and 2)
    (MGM, '<h3 id="december-bonus">Is MGM running a Tier Credit bonus in December 2026?</h3>',
     '<h3 id="december-bonus">Is MGM running a Tier Credit bonus in January 2027?</h3>', 1),
    (MGM, "both read 2026-12-21; offers mailed to you or run by one property are not listed there. <a href=\"#time-left\">What it still reaches before December 31</a> is above.</p>",
     f"both read {READ}; offers mailed to you or run by one property are not listed there. Bonus days now count toward your 2027 total.</p>", 1),

    # Olympus #questions
    (OLY, "<p>The dates, in order: Tier Credits stop counting at the end of <b>December 31, 2026</b>. Caesars notifies Founding Members in <b>January 2027</b>.",
     "<p>The dates, in order: Tier Credits stopped counting at the end of <b>December 31, 2026</b>. Caesars says it notifies Founding Members in <b>January 2027</b>.", 1),
    (OLY, "Caesars hasn't said what it will take to qualify in 2027 for the year after, or whether 300,000 stays the line.</p>",
     f"Caesars hasn't said what it will take to qualify in 2027 for the year after, or whether 300,000 stays the line (its Olympus page, read {READ}).</p>", 1),
    (OLY, block(OLY, '<h3 id="time-left">Is there still time to reach 300,000?</h3>', "<p>The same arithmetic for every other Caesars tier"),
     '<h3 id="time-left">Is there still time to reach 300,000?</h3>\n'
     "<p><b>No. The count for Olympus&rsquo;s Founding Members closed on December 31, 2026.</b> Caesars' page says members had until that date to earn 300,000 Tier Credits "
     "&ldquo;and become eligible for consideration&rdquo;, that reaching it &ldquo;does not guarantee membership&rdquo;, and that Founding Members &ldquo;will be notified in January 2027&rdquo;. "
     f"Tier Credits reset to 0 on January 1, and Caesars has not published what a 2027 count has to reach (read {READ}). "
     "The prices on this page are what 300,000 cost under the 2026 earn rates and bonus chart; one bonus level gets smaller on January 5, 2027 "
     '(<a href="/caesars-diamond/#bonus-2027">what changes</a>), and the 5,000-credit day the cheap route uses is not the one that changes.</p>\n\n', 1),
    # added 2026-12-31 evening from the fresh read: tense leftovers outside the sections above
    (MGM, "only in the same calendar year: both by December 31, 2026, or both between January 1 and March 31, 2027.", "only in the same calendar year: both between January 1 and March 31, 2027.", 1),
    (MGM, "The 2026 Tier Status Accelerator, Priced (Calculator)</title>", "The Tier Status Accelerator, Priced (Calculator)</title>", 1),
    (MGM, "<p><b>Part of them, if you earn enough.</b>", "<p><b>Part of them, if you earned enough in 2026.</b>", 1),
    (MGM, "The combined balance on December 31, 2026 decides the amount,", "The combined balance on December 31, 2026 decided the amount,", 1),
    (MGM, "MGM says you have to <i>earn</i> 50,000 or 125,000 in 2026,", "MGM says you had to <i>earn</i> 50,000 or 125,000 in 2026,", 1),
    (MGM, "the bonus for a December 31 promotional day is issued at about 9:00 am on January 1.", "the bonus for a December 31 promotional day was issued at about 9:00 am on January 1.", 1),
    (MGM, "The night of December 31 posts on January 1, <a href=\"#time-left\">too late for 2026</a>.", "The night of December 31, 2026 posted on January 1, <a href=\"#time-left\">too late for a December 31 bonus</a>.", 1),
    (MGM, "\"dateModified\":\"2026-12-25\"", "\"dateModified\":\"2027-01-01\"", 1),
    (OLY, "Twenty of them is about 67 hours between now and December 31.", "Twenty of them is about 67 hours.", 1),
    (OLY, "To be considered you need <b>300,000 Tier Credits earned in 2026</b>,", "To be considered you needed <b>300,000 Tier Credits earned in 2026</b>,", 1),
    (OLY, "\"dateModified\":\"2026-12-23\"", "\"dateModified\":\"2027-01-01\"", 1),
]

pages, bad = {}, 0
for f, old, new, n in EDITS:
    h = pages.setdefault(f, (ROOT / f).read_text())
    if h.count(old) != n:
        bad += 1
        print(f"MISFIT {f}: found {h.count(old)}, want {n}: {old[:90]!r}")
    pages[f] = h.replace(old, new)
if bad:
    sys.exit(f"{bad} of {len(EDITS)} edits do not fit; the pages changed since this was drafted")
if "--write" in sys.argv:
    for f, h in pages.items():
        (ROOT / f).write_text(h)
    print(f"wrote {len(pages)} pages, {len(EDITS)} edits. Now scripts/check_all.sh, the claims table, llms.txt.")
else:
    for f, h in pages.items():
        pathlib.Path("/tmp/jan1-" + f.split("/")[1] + ".html").write_text(h)
    print(f"dry run: {len(EDITS)} edits fit on {len(pages)} pages; nothing written (copies in /tmp/jan1-*.html)")
