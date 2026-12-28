# ponytail: run every content guard in one command — local (repo files) or live (curl the deployed
# (the homepage path is $HM, never $HOME: HOME is exported, and Chrome hangs with HOME=index.html — the old "tournament_card flake")
# pages and run the same guards on them). Twenty guards with twenty different argument shapes was a
# per-session copy-paste ritual; this is the ritual.
# usage: bash scripts/check_all.sh [local|live]

set -u
cd /Users/joshuaedrake/Documents/alwayshave-fun
B=${1:-local}   # local | live
if [ "$B" = live ]; then
  P() { curl -fsS "https://alwayshave.fun$1" > /tmp/live_$2.html && echo /tmp/live_$2.html; }
  PC=$(P /players-cards-compared/ pc); HM=$(P / home); DIA=$(P /caesars-diamond/ dia)
  OLY=$(P /caesars-olympus/ oly); MGM=$(P /mgm-gold-platinum/ mgm); RW=$(P /resorts-world-genting-rewards-tiers/ rw)
  STN=$(P /station-boarding-pass-tiers/ stn); VEN=$(P /venetian-rewards-tiers/ ven); TEV=$(P /tournament-ev-calculator/ tev)
  VP=$(P /video-poker-trainer/ vp); BOYD=$(P /boyd-rewards-tiers/ boyd); CARD=$(P /tournament-card/ card)
  BS=$(P /tournament-bet-sizer/ bs); WYNN=$(P /wynn-rewards-tiers/ wynn); FH=$(P /final-hand/ fh); EW=$(P /eight-ways/ ew); SM=$(P /status-match/ sm); TR=$(P /tier-credits-reset/ tr); CH=$(P /players-card-changes/ ch); PE=$(P /casino-points-expire/ pe); TB=$(P /tier-benefits-expire/ tb); WC=$(P /which-players-card/ wc); WL=$(P /win-loss-statement/ wl)
else
  PC=guides/players-cards-compared/index.html; HM=index.html; DIA=guides/caesars-diamond/index.html
  OLY=guides/caesars-olympus/index.html; MGM=guides/mgm-gold-platinum/index.html
  BOYD=guides/boyd-rewards-tiers/index.html
  RW=guides/resorts-world-genting-rewards-tiers/index.html; STN=guides/station-boarding-pass-tiers/index.html
  VEN=guides/venetian-rewards-tiers/index.html; TEV=tools/tournament-ev-calculator/index.html
  VP=games/video-poker/index.html; CARD=tools/tournament-card/index.html
  BS=tools/tournament-bet-sizer/index.html; WYNN=guides/wynn-rewards-tiers/index.html; FH=games/final-hand/index.html
  EW=games/eight-ways/index.html; SM=guides/status-match/index.html; TR=guides/tier-credits-reset/index.html; CH=guides/players-card-changes/index.html; PE=guides/casino-points-expire/index.html; TB=guides/tier-benefits-expire/index.html; WC=guides/which-players-card/index.html; WL=guides/win-loss-statement/index.html
fi
r=0
run() { printf '%-28s ' "$1"; shift; if "$@" >/tmp/g.out 2>&1; then tail -1 /tmp/g.out; else echo "FAIL"; cat /tmp/g.out; r=1; fi; }
run players_card_def node scripts/check_players_card_def.js $PC
run binions          node scripts/check_binions.js $PC
run locals_compare   node scripts/check_locals_compare.js $PC
run rio              node scripts/check_rio.js $PC
run at_the_bar        node scripts/check_at_the_bar.js $PC
run status_match     node scripts/check_status_match.js $SM $PC
run tier_reset       node scripts/check_tier_reset.js $TR $PC
run changes          node scripts/check_changes.js $CH
run points_expire    node scripts/check_points_expire.js $PE
run tier_benefits    node scripts/check_tier_benefits.js $TB
run which_card       node scripts/check_which_card.js $WC
run win_loss         node scripts/check_win_loss.js $WL
run casino_cards     node scripts/check_casino_cards.js $PC $MGM $DIA
run sign_up          node scripts/check_sign_up.js $PC
run boyd_points      node scripts/check_boyd_points.js $PC
run boyd_tiers       node scripts/check_boyd_tiers.js $BOYD
run wynn             node scripts/check_wynn_page.js $WYNN
run tier_calc        node scripts/check_tier_calc.js $PC
run no_gambling      node scripts/check_no_gambling_table.js $PC
run deadlines        node scripts/check_deadlines.js $PC $DIA $MGM $WYNN $BOYD $STN $RW $VEN
run diamond          node scripts/check_diamond_page.js $DIA
run olympus          node scripts/check_olympus_page.js $OLY
run mgm              node scripts/check_mgm_page.js $MGM
run rw               node scripts/check_rw_page.js $RW
run station          node scripts/check_station_page.js $STN
run station_food     node scripts/check_station_food_comps.js $STN
run venetian         node scripts/check_venetian_page.js $VEN
run tev              node scripts/check_tev_page.js $TEV
run tournament_card  node scripts/check_tournament_card.js $CARD
run final_hand       node scripts/check_final_hand.js $FH
run eight_ways       node scripts/check_eight_ways.js $EW
run home_quiz        node scripts/check_home_quiz.js $HM
run tier_table       python3 scripts/check_tier_table.py $HM
run vp_leaks         node scripts/check_vp_leaks.js $VP
run tier_routes      python3 scripts/check_tier_routes.py $HM
run dated_claims     python3 scripts/check_dated_claims.py
run earn_rates       python3 scripts/check_earn_rates.py
run manifest         python3 scripts/check_manifest.py
run llms_txt         python3 scripts/check_llms_txt.py
run tier_links       python3 scripts/check_tier_links.py
run internal_links   python3 scripts/check_internal_links.py
run arrival_beacon   node scripts/check_arrival_beacon.js
run phone_width      node scripts/check_phone_width.js $B
run static_defaults  python3 scripts/check_static_defaults.py $BS $TEV $BOYD $DIA $OLY $MGM $PC $RW $STN $VEN $WYNN
run sitemap_lastmod  python3 scripts/sitemap_lastmod.py --check
echo "=== exit $r"
exit $r
