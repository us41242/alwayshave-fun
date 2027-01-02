#!/usr/bin/env python3
"""Runs ON THE A1 BOX, sent there by consult.py. Asks one signed-in site one question in the box's Camoufox
profile (~/box-desktop/camoufox-profile) on its desktop (display :77), then closes the browser.

stdin: JSON {url, box, signed_in, prompt, begin, end, site}. stdout: one JSON line {ok, answer} or {ok: false, kind, error}.
kind is "stalled" (ask again in a new chat), "signed_out" or "error".
The browser is opened per question and closed after: on 2027-01-01 a tab left open on this box took all of its memory.
"""
import json, os, re, sys, time

os.environ.setdefault("DISPLAY", ":77")
from camoufox.sync_api import Camoufox

a = json.load(sys.stdin)
el = f"document.querySelector({json.dumps(a['box'])})"


def done(**r):
    print(json.dumps(r), flush=True)
    sys.exit(0)


try:
    cm = Camoufox(persistent_context=True, user_data_dir=os.path.expanduser("~/box-desktop/camoufox-profile"),
                  headless=False, window=(950, 1000))
    ctx = cm.__enter__()
except Exception as e:
    done(ok=False, kind="error", error=f"box Camoufox did not open (is its window already open?): {str(e)[:200]}")
try:
    page = ctx.new_page()
    page.goto(a["url"], wait_until="domcontentloaded", timeout=60000)
    page.bring_to_front()
    for _ in range(20):
        time.sleep(2)
        if page.evaluate(f"!!{el}&&document.body.innerText.length>50"):
            break
    time.sleep(5)
    if not page.evaluate(f"!!{el}&&{a['signed_in']}"):
        done(ok=False, kind="signed_out", error=f"signed out, or the page did not load: {page.evaluate('document.body.innerText.slice(0,120)')!r}")
    got = page.evaluate(f"(()=>{{const e={el};e.focus();document.execCommand('selectAll');"
                        f"document.execCommand('insertText',false,{json.dumps(a['prompt'])});return (e.value||e.innerText).length}})()")
    if not got or got < len(a["prompt"]) * 0.8:
        done(ok=False, kind="error", error=f"message box took {got} of {len(a['prompt'])} characters")
    time.sleep(1)
    page.keyboard.press("Enter")
    stop = "!!document.querySelector('button[aria-label^=Stop]')"
    for n in range(96):                      # up to 8 minutes
        time.sleep(5)
        txt = page.evaluate("document.body.innerText") or ""
        m = re.findall(rf"{a['begin']}(.*?){a['end']}", txt, re.S)
        if m and m[-1].strip():
            done(ok=True, answer=m[-1].strip())
        started = re.search(a["begin"], txt)
        if a["site"] == "Gemini" and n >= 3 and not started:
            tail = txt[txt.rfind(a["prompt"][-30:]) + 30:]
            if "Gemini said" in tail and not page.evaluate(stop):
                done(ok=False, kind="error", error=f"Gemini replied without the marker: {tail.split('Gemini said', 1)[1].strip()[:160]!r}")
        if n == 35 and not started:          # 3 minutes; a working chat starts within about one
            done(ok=False, kind="stalled", error=f"no answer started in 3 minutes (page {len(txt)} characters; still generating: {page.evaluate(stop)})")
    done(ok=False, kind="error", error=f"no finished answer in 8 minutes (still generating: {page.evaluate(stop)}; page {len(txt)} characters)")
except SystemExit:
    raise
except Exception as e:
    done(ok=False, kind="error", error=f"{type(e).__name__}: {str(e)[:300]}")
finally:
    try:
        cm.__exit__(None, None, None)
    except Exception:
        pass
