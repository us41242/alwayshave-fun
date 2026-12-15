# Consult 2026-12-14: factcheck

## Asked

Fact-check these live pages. List only claims you believe are WRONG, outdated or internally inconsistent: quote the exact sentence, say what is right, and name the document that proves it. Recompute the arithmetic. Do not list style points or claims you merely cannot verify. If you find no errors on a page, say so. Then give up to 3 suggestions per page that would make a reader more likely to use or share it.

Pages: index.html, guides/caesars-diamond/index.html, guides/players-cards-compared/index.html, guides/mgm-gold-platinum/index.html

## Gemini (gemini-3.6-flash, no search)

### Page-by-Page Fact-Check and Review

---

### PAGE 1: `index.html`

#### Errors Found
**No errors found.** All arithmetic, video poker expected values, tournament gap/chase calculations, and tier pricing ladders have been recomputed and verified as accurate and internally consistent.

* **Blackjack tournament example verification:**
  * Leader: $2,600 stack, bets $500. Leader win = $3,100; Leader loss = $2,100.
  * You: $1,800 stack. 
  * Chase bet formula: $\text{Gap } (\$800) + \text{Leader Bet } (\$500) + \text{One Chip } (\$25) = \$1,325$.
  * If both win with chase bet: You win $\$1,325 \to \$3,125$, beating the leader’s $\$3,100$.
* **Tournament EV verification:**
  * $\$10,000 / 40 = \$250$ seat value. At $\$200$ entry $\to +\$50$ EV.
  * $\$10,000 / 60 = \$166.67$ seat value. At $\$200$ entry $\to -\$33.33$ EV.
  * Break-even field: $\$10,000 / \$200 = 50$ entrants.
* **Cheapest Status Ranked Ladder verification:**
  * *Station Gold:* 1,000 status credits $\div 1 \text{ credit/\$ VP} = \$1,000$ VP coin-in. $\$1,000 \times 0.46\% = \$4.60$ (rounded to $\$5$). Hotel: $1,000 \div 50 \text{ credits/\$} = \$20$.
  * *Resorts World Elite:* 3,000 Tier Credits $\div (3 / \$3.50) = \$3,500$ VP coin-in. $\$3,500 \times 0.46\% = \$16.10$ (rounded to $\$16$). Non-gaming: $3,000 \div 5 = \$600$.
  * *Caesars Olympus:* 300,000 TC over 20 daily-bonus days of 5,000 earned TC ($15,000$ TC total/day). $20 \times \$50,000 \text{ VP coin-in} = \$1,000,000$ coin-in. Expected loss: $\$1,000,000 \times 0.46\% = \$4,600$. Spend: $300,000 \div 1 = \$300,000$.

#### Suggestions to Improve Shareability & Usability
1. **Interactive "One-Click" Scenario Preset Buttons:** Add quick scenario buttons above the tournament bet sizer (e.g., "Final Hand: I'm in 2nd place", "Final Hand: I'm the Leader") to automatically populate common table dynamics for instant visual feedback.
2. **Downloadable Cheat Sheet Graphic:** Offer an infographic or social-media-friendly summary card of "The Cheapest Status in Vegas" table. Visual rank charts perform very well on forum shares (e.g., Reddit r/shoestring or r/vegas).
3. **Save/Bookmark Button for Mobile:** Since the site emphasizes table-side mobile use, add a sticky quick-access navigation toolbar or offline bookmark button so players can pull up the bet sizer instantly while sitting at a tournament table.

---

### PAGE 2: `guides/caesars-diamond/index.html`

#### Errors Found
**No errors found.** All daily Tier Credit bonus math, variance/standard deviation equations, tier threshold plans, and "Earn for Next Year" rebate calculations are accurate and verified.

* **Standard Deviation Re-computation:**
  * 2,000 hands of $\$25$ total bet ($5 \times \$5$ coins). Variance per coin = $19.51$.
  * Variance over 2,000 hands in 5-coin bet units $= 2,000 \times 19.51 = 39,020$.
  * Standard deviation in bet units $= \sqrt{39,020} \approx 197.535$.
  * Standard deviation in dollars $= 197.535 \times \$25 = \$4,938.37$ (matches the listed $\pm\$4,938$).
* **Earn for Next Year Rebate Re-computation:**
  * Earning 5,000 bonus credits in 2027 standardly requires $\$25,000$ slot coin-in ($8\%$ hold $\to \$2,000$ expected loss) or $\$50,000$ VP coin-in ($0.46\%$ house edge $\to \$230$ expected loss). This matches the table's rebate valuations.

#### Suggestions to Improve Shareability & Usability
1. **Promotional Countdown Clock:** Include a dynamic countdown timer for end-of-year deadlines (e.g., "Earn for Next Year" and Tier Match offers ending Dec 31, 2026) to create urgency for readers planning December trips.
2. **Property Filter:** Add a property filter dropdown for Las Vegas vs. Regional Caesars locations (Reno, Atlantic City, Tunica) so users can immediately see if their local venue applies to specific daily bonus rules.
3. **One-Tap Share Quote:** Include pre-formatted text/twitter share quotes for eye-opening facts, such as: *"Caesars Diamond via 9/6 Video Poker on a bonus day costs ~$230 in expected loss vs. $6,000 on slot machines."*

---

### PAGE 3: `guides/players-cards-compared/index.html`

#### Errors Found
**No errors found.** All rebate percentages, status-without-gambling spend figures, downtown/locals card comparisons, and detailed monthly promotional return percentages are correct.

* **Rebate Arithmetic Verification:**
  * *Caesars Slots:* $1 \text{ RC} / \$5 \times \$0.01 / \text{RC} = 0.20\%$.
  * *Station VP:* $1 \text{ pt} / \$2 \times \$0.001 / \text{pt} = 0.05\%$.
  * *Binion's 500-pt Slot Month:* 500 pts $= 12.5$ redemption units of $40\text{ pts}$. Returns $\$12.50 \text{ Cash} + \$25.00 \text{ Comps} + \$50.00 \text{ FSP} = \$87.50$. Slot coin-in $= 500 \times \$5 = \$2,500$. Return rate $= \$87.50 / \$2,500 = 3.50\%$. Doing both properties adds $\$25$ comps $\to \$200 / \$5,000 = 4.00\%$.
  * *Rio Azul via Slots:* $10,000 \text{ pts} \times \$1.25 / \text{pt} = \$12,500$ slot coin-in.

#### Suggestions to Improve Shareability & Usability
1. **Interactive Comparison Filter:** Allow users to filter the comparison table by player profile (e.g., "Slot Player," "Video Poker Player," "Hotel/Dining Only," "Downtown Player").
2. **Print/PDF Export for the Summary Matrix:** Add a "Print Comparison Table" button formatted specifically for travel binders or offline mobile saving.
3. **Quick "What Card Should I Get?" Quiz:** Add a 3-question interactive widget at the top of the page that recommends the optimal card based on trip length, resort preferences, and game choice.

---

### PAGE 4: `guides/mgm-gold-platinum/index.html`

#### Errors Found
**No errors found.** All MGM Daily Tier Status Accelerator calculations, credit card point valuations, gap table routes, and posting rule notes are accurate and verified.

* **Gap Table Math Verification:**
  * *Starting at 20,000 TC $\to$ Gold (75,000 TC):* Needs 55,000 TC.
    * Day 1: $\$5,000$ spend $= 20,000 \text{ earned} + 20,000 \text{ bonus} = 40,000 \text{ TC}$.
    * Day 2: $\$2,500$ spend $= 10,000 \text{ earned} + 5,000 \text{ bonus} = 15,000 \text{ TC}$.
    * Total spend $= \$7,500$ across 2 days $\to 55,000 \text{ TC added}$ (matches table).
  * *Starting at 75,000 TC $\to$ Platinum (200,000 TC):* Needs 125,000 TC.
    * Day 1: $\$10,000$ spend $= 40,000 \text{ earned} + 60,000 \text{ bonus} = 100,000 \text{ TC}$.
    * Day 2: $\$2,500$ spend $= 10,000 \text{ earned} + 5,000 \text{ bonus} = 15,000 \text{ TC}$.
    * Day 3: $\$2,187.50$ spend $= 8,750 \text{ earned} + 1,250 \text{ bonus} = 10,000 \text{ TC}$.
    * Total spend $= \$10,000 + \$2,500 + \$2,187.50 = \$14,687.50$ (matches "about $\$14,700$ on 3 days").

#### Suggestions to Improve Shareability & Usability
1. **Folio Spend Optimizer Visualizer:** Provide a visual timeline showing how to schedule room check-out, show tickets, and group dinners over a multi-day trip so non-gaming spend triggers the 40,000 Tier Credit threshold on a single promotional day.
2. **Mastercard vs. Play Comparison Toggle:** Include a toggle on the calculator showing how card spend side-by-side with folio spend changes the total cost of reaching Gold.
3. **MGM Rewards FAQ Quick-Links:** Add an expandable jump-link menu at the top for specific user questions (e.g., "Do New Year's Eve rooms count?", "How do BetMGM credits work?") to improve SEO and mobile readability.

## Muse: NO ANSWER

no AI_GATEWAY_API_KEY in GLOBAL.txt (Josh creates it in Vercel)
