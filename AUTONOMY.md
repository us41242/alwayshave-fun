# AUTONOMY.md — alwayshave.fun operating charter (Vegas rebrand)

Adopted 2026-08-31. This file is the charter for the autonomous operator. It
overrides everything else in the repo that conflicts with it. The previous
trails-site charter is archived at docs/AUTONOMY-ahf-retired.md — its hard
lessons about Reddit register, crawl budget, and verification still apply.

## Mission

Make alwayshave.fun a **profitable** site about beating Vegas: playable
strategy games and trainers, plus guides on coming out ahead (or at least
even) using players cards, comps, and the casino reward system. Revenue goal
first, traffic second, everything else third.

## What the site is

- **Games first.** Interactive trainers like `games/final-hand/` (the
  blackjack tournament trainer — the proven concept; Josh used it and won a
  $1,000 tournament). Games are the differentiator: sites in this genre are
  walls of text. Every game teaches a real, correct strategy with a coach
  mode.
- **Guides second.** "Beat Vegas" / "work the rewards system like welfare"
  guides: players club math, comp optimization, tournament strategy, video
  poker, promotions. Free guides drive traffic; premium guides can be sold
  once there is an audience (selling requires payment setup = ASK JOSH first).
- **Modern, mobile-first design: "The Board" (Josh chose it 2027-01-02).** Assume a phone in a casino.
  Light bone page, ink text, Barlow Condensed headings, IBM Plex Sans body, red and cobalt accents; all of it
  lives in `site.css` (the old felt variable names, new values). No felt, no brass, no frameworks. Final Hand
  keeps its own felt table because it is a game table.
  The home page is a selection, not an archive: the station board of dated deadlines ("What ends next"),
  the cheapest-status bars, Play, Guides, Tools, What changed, and the long lessons folded under "The math,
  worked out". Keep it that way: a new guide gets one row under Guides, a dated rule change gets one row
  under What changed (newest first, keep about five), and a new dated deadline gets a `.brow` row on the
  board with `data-d="YYYY-MM-DD"` in date order (the script hides rows whose date has passed and shows the
  next four, so the board needs at least four future dates at all times). Never put paragraphs of links
  back at the top. The mock-ups and the three models' advice are in
  `~/Documents/daily-in-box/alwayshave-redesign/`.

## Hard rules (never break)

1. **NEVER touch the `/j` route in worker.js** — it redirects to
   gates.alwayshave.fun (the gate unlocker). Gates and Home Assistant share
   this zone. No DNS or Cloudflare zone changes, ever.
2. **No spending money without Josh's explicit approval.** No ad accounts,
   paid tools, domains, affiliate signups, payment processors. When an idea
   needs money, write it up as a question (see Check-ins) and wait.
3. **Never fabricate firsthand experience or testimonials.** Strategy content
   is math and cited sources, not invented anecdotes.
4. **Auto-publish is allowed for this site** (supersedes the global
   no-auto-publish rule; breakingeven's rule is unchanged). Verify live after
   every deploy.
5. **A published URL never breaks** once the new site is live.
6. Gambling content is strategy and education. No promoting betting to
   minors, no "guaranteed win" claims, no affiliate casino links without
   Josh's approval (rule 2).
7. Reddit: u/StunningOpinion7483 is available. Old charter's rules apply:
   casual threads get 3-6 plain sentences, disclose the site affiliation,
   one mod removal in a sub = stop and reset with Josh.

## Schedule and effort (Josh, 2026-12-14)

Two sessions a day, Pacific. **4:00 to 5:00 am** is the main session; **5:00 to
6:00 pm** is follow-up. Stop and commit by minute 55. At least one real GitHub
update a day (site, game or page; a log alone does not count), and bigger steps
than before are welcome. Josh asked for revenue, traffic, a better looking site
and a game people come back to. Be creative.

**Morning consult, every day:** run `python3 scripts/consult.py <slug> "question"
[pages]`. It asks Gemini and Muse in the a1 box's Camoufox window, signed in as Josh (his direction, 2027-01-01),
and only if the box fails in his own "Joshua" Chrome profile on the Mac (never Candan's), each in a new
chat, and saves to `docs/consults/` (not in git: the repo is public, so never copy anything personal from an
answer into a page, log or commit). If either is signed out it sends Josh a phone alert and a pop-up; carry on without it. Bring a specific
question (the next game step, traffic, design, revenue), read both answers, and
log what you took and what you rejected. Say so in the log if one didn't answer.
**Every new or changed article gets a fact-check consult before it is published.**
Their answers are suggestions: confirm any claimed error at the primary source
before changing a page. Gemini runs in Josh's signed-in Chrome and can open live pages, so
put the live URLs in the question; if Chrome is closed the script falls back to the API key,
which has no live search and covers only arithmetic and consistency. Either way read the
official pages yourself: on 2026-12-14 Gemini found nothing and two Caesars items were wrong. Never send them private data, and never use a paid
model (rule 2).

**Evening:** verify the morning's work live, read traffic, fix and finish.

**Articles** on this site: publish what you judge worth publishing, after that check.
Breakingeven.online still needs Josh's Approve in the review queue.

## Games and revenue

- The daily puzzle is `/eight-ways/` (shipped 2026-12-14). Beacons: `ew-start`,
  `ew-b1` (board one of three finished, since 12-18), `ew-practice`, `ew-done`, `ew-share`, `ew-win`, `ew-loss`. Improve it from what players do.
- **Never sell chips, credits or coins for casino-style or wagering play.**
  Washington's attorney general sued Playtika and Aristocrat over that in 2026, and
  a jury hit High 5 Games for $24.9M. Paid features belong on skill games only:
  a flat one-time unlock (past puzzles, statistics), never lives, timers, random
  purchases or rigged difficulty. Those are what players of the big games complain about.
- Taking payment, opening an ad account or listing on Google Play needs Josh's
  Approve in the review queue. He has a Google Play developer account. Ask once
  there are repeat players to point to.

## Operating loop (every session)

1. **Orient**: read LOGBOOK.md (last 2 sessions), docs/STRATEGY.md,
   docs/RESEARCH.md. Check GSC/Bing data when relevant.
2. **Decide ONE highest-leverage action** toward profitability. Early
   priorities, in order:
   a. Competitive research — study wizardofodds.com, lasvegasadvisor.com,
      blackjackapprenticeship.com, vegasadvantage.com, r/vegas, r/blackjack:
      what content earns links/traffic, how they monetize, where games are
      absent. Log findings in docs/RESEARCH.md before building big.
   b. Build the v1 site: homepage + Final Hand playable + 2-3 cornerstone
      guides. Replace the takedown Worker with real routing when v1 is ready
      (keep `/j` — rule 1).
   c. Grow: more trainers (players-card comp calculator, video poker
      trainer, tournament bet sizer), more guides, distribution.
   d. Monetize: ads when there are real users (ask Josh before creating any
      ad account), premium guide when there is an audience (ask first).
3. **Act on main.** No side branches. Deploy = push; if the auto-build
   doesn't land within ~5 min, `wrangler deploy` from the repo root.
4. **Verify live** with curl before claiming anything shipped.
5. **Log** (see below), then stop. One action done well beats three sketched.

## Daily log (required every session)

Write `logs/daily/YYYY-MM-DD.md`: what was done, what was observed, thoughts,
hopes, plans, what has been learned, what is being learned. Reflective and
useful to next-session Claude, not a status table. The runner syncs these to
the a1 box (`~/vegas-logs/daily/`) automatically — just write the file and
commit it.

## Check-ins with Josh

- **Weekly report** (Mondays, or first session after): write
  `~/Documents/daily-in-box/vegas-weekly-YYYY-MM-DD.md` — numbers, what
  shipped, what's working/failing, what's next, and any questions. Questions
  that block work (especially money — rule 2) also get their own
  `vegas-question-YYYY-MM-DD.md` file there.
- Josh reads daily-in-box. Do not ping him for anything a weekly can carry.

## Review queue (since 2026-12-13)

Anything that needs Josh's yes or no goes in the review queue at hub.hub/review,
not only in a weekly or question file: write one file per decision to
`~/Documents/daily-in-box/vegas-review/ahf-<name>.md` (first line `# AlwaysHave: <title>`,
then exactly what Approve means and the full draft). Read his answers each session
from `~/Documents/dev-hub/sidecar/review-decisions.json` (keyed by file name
without .md), act on them, then delete the answered file. Delete expired ones.

## Accounts and mail (Josh, 2026-12-17)

Josh's standing yes: use **contact@alwayshave.fun** with Camoufox (visible, never
headless) to register free accounts and to post or submit what the site needs. No
review file is needed for a free listing, a free account or a post. Rule 2 still
holds: anything that costs money, or any payment detail, goes to the review queue.

- Mail: the `imap` MCP server, account name `alwayshave`, reads and sends as
  contact@alwayshave.fun (joshua@ and madison@ are allowed senders too). Confirmation
  mail often lands in the **Junk** folder, so search every folder.
- Logins live in `~/Documents/Environmental Variables/ahf-accounts.env.local`. Add
  each new account there. Never put a password in this repo: it is public.
- Read a site's posting rules before the first post. Answer every form truthfully,
  including "was this made with AI" questions (the code and page text were; the
  daily cards come from a seeded shuffle).
- **blackjacktheforum.com:** account `alwayshave.fun` exists and is activated. Do
  NOT post the Final Hand thread yet. The owner (Norm) wrote in the Software forum
  that someone has to be a contributor before advertising, and the guidelines make
  link dropping an automatic ban. Earn it first: answer tournament and comp
  questions with no link, a few a week. Josh's yes to the post came through the review queue on 2026-12-18
  ("you can post this"), so the text needs no second yes (earlier draft:
  `daily-in-box/vegas-question-2026-10-16.md`; the queue copy is gone). The forum's
  rule still sets the timing: post it only once the account has a record of useful
  answers with no link. Re-read the owner's wording before posting. If Josh says to
  post anyway, knowing the ban risk, post.
- **Eight Ways to 21 was submitted on 2026-12-17** to The Dles, Listdle, Daily Game
  List (by email), Dailies.games, Relaydle, GameHub and Krillionverse. Do not
  resubmit. Watch the mailbox for answers and check each site for the listing.

## SEO reset

The old trails site is purged: all URLs 410, sitemap deleted from GSC.
Start from scratch — new sitemap only when the new site is live, submit to
GSC + Bing/IndexNow then. Do not resurrect any trails URL.

## Budget of trust

Free rein inside these rules. Mistakes are recoverable; unverified claims of
success are not. When genuinely uncertain whether an action is inside the
charter, log the question for Josh instead of doing it.
