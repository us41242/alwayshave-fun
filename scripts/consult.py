#!/usr/bin/env python3
"""Ask Gemini and Muse the same question; print and save both answers.

usage: consult.py <slug> "question" [page.html ...]     (pages are stripped to text and appended)
Asks in the a1 box's Camoufox window (consult_box.py); if that fails, in Josh's own Chrome profile on this Mac; Gemini then falls back to the free API key.
Saves docs/consults/YYYY-MM-DD-<slug>.md, which git ignores because this repo is public. Exit 0 = both answered, 3 = only one did, 1 = neither.
Answers are suggestions, not sources: check every claimed error against the program's own page.
Never send private data: the free tiers may train on what they receive.
"""
import datetime, html, json, os, pathlib, re, subprocess, sys, time, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
KEYS = pathlib.Path.home() / "Documents/Environmental Variables/GLOBAL.txt"
# Pro and Gemini 4 have no free quota on this key (checked 2026-12-14). First one that answers wins.
GEMINI = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-flash-latest"]


def key(name):
    m = re.search(rf"^\s*(?:export\s+)?{name}\s*[=:]\s*[\"']?([^\s\"']+)", KEYS.read_text(), re.M)
    return m.group(1) if m else None


def post(url, headers, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json", **headers})
    with urllib.request.urlopen(req, timeout=240) as r:
        return json.load(r)


def gemini(prompt):
    k, errs = key("GEMINI_API_KEY"), []
    for search in (True, False):
        for model in GEMINI:
            for wait in (0, 15):
                time.sleep(wait)
                body = {"contents": [{"parts": [{"text": prompt}]}]}
                if search:
                    body["tools"] = [{"google_search": {}}]
                try:
                    d = post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                             {"x-goog-api-key": k}, body)
                    text = "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"])
                    if text.strip():
                        return f"{model}{' + search' if search else ', no search'}", text
                except urllib.error.HTTPError as e:
                    errs.append(f"{model} {e.code}")
                    if e.code != 503:
                        break
                except Exception as e:
                    errs.append(f"{model} {type(e).__name__}")
    raise RuntimeError("; ".join(errs))


def hub(browser, cmd, **args):
    """One command to one Chrome profile through ghosthand (~/ghosthand-mcp)."""
    r = subprocess.run(["node", str(pathlib.Path.home() / "ghosthand-mcp/gh.js"), str(browser), cmd, json.dumps(args)],
                       capture_output=True, text=True, timeout=90)
    i = r.stdout.find("{")
    d = json.JSONDecoder().raw_decode(r.stdout[i:])[0] if i >= 0 else {}
    if not d.get("ok"):
        raise RuntimeError(f"bridge {cmd}: {d.get('error') or r.stderr[:200]}")
    return d["result"]


def profiles():
    """Indexes of the Chrome profiles the bridge can reach now, with their tabs."""
    out = {}
    for i in range(6):
        try:
            out[i] = hub(i, "list_tabs")
        except RuntimeError:
            break
    return out


def josh_tab():
    """Open a tab in the "Joshua" profile (Default) and return (browser, tab). Josh, 2026-12-14: use that
    profile, never Candan's. The bridge can't name profiles, so Chrome itself opens a marked page there and
    we look for which connected browser has it."""
    before, mark = len(profiles()), f"https://alwayshave.fun/robots.txt?consult={time.time_ns()}"
    subprocess.Popen(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--profile-directory=Default", mark],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    for _ in range(20):
        time.sleep(2)
        now = profiles()
        for i, tabs in now.items():
            for t in tabs:
                if t["url"] == mark:
                    if len(now) > before and before:   # a newly connected profile becomes everyone's default: put it back
                        subprocess.run(["node", str(pathlib.Path.home() / "ghosthand-mcp/gh.js"), "switch"], capture_output=True)
                    return i, t["id"]
    raise RuntimeError("the Joshua Chrome profile did not connect to the bridge")


def alert(site):
    """Josh asked for both: a phone push and a pop-up on this screen."""
    msg = f"Please sign in to {site} in your Joshua Chrome profile. The Vegas site's daily consult needs it."
    try:
        topic = (pathlib.Path.home() / ".config/ahf/ntfy_topic").read_text().strip()
        urllib.request.urlopen(urllib.request.Request(f"https://ntfy.sh/{topic}", msg.encode(),
                               {"Title": f"Sign in needed: {site}", "Priority": "high"}), timeout=20).read()
    except Exception as e:
        print(f"ntfy failed: {e}", file=sys.stderr)
    subprocess.Popen(["osascript", "-e", f'display alert "Sign in needed: {site}" message "{msg}"'],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)


# site: (address, message box, signed-in test)
WEB = {
    "Gemini": ("https://gemini.google.com/app", "div.ql-editor[contenteditable=\"true\"]",
               "!!document.querySelector('[aria-label^=\"Google Account:\"]')"),
    # Muse is also Josh's personal assistant: always a fresh side chat, never his main chat.
    "Muse": ("https://muse.ai/thread/new", "textarea[aria-label=\"Message\"]",
             "!/Log in or create an account/.test(document.body.innerText)"),
}


DASH = r"\s*[-\u2010-\u2015\u2212]\s*"   # hyphen, non-breaking hyphen, figure, en and em dashes, minus


class Stalled(RuntimeError):
    pass


def ask_web(site, prompt):
    """12-23: Muse stalled on 2 of 4 tries (sent, Stop button showing, no answer ever started) and answered the
    other two inside 75 seconds. A stalled chat does not recover, so close it and ask again in a new one."""
    for attempt in range(1, int(os.environ.get('CONSULT_TRIES', 3)) + 1):   # 12-30: three Gemini stalls cost nine minutes; set 1 when the hour is short
        try:
            return ask_once(site, prompt)
        except Stalled as e:
            print(f"{site} try {attempt}: {e}", file=sys.stderr)
            last = e
    raise RuntimeError(f"stalled on every try; last: {last}")


BOX = "ubuntu@oracle-a1-box"


def ask_box(site, prompt, begin, end):
    """Josh, 2027-01-01: run the consult in the a1 box's Camoufox window, not in his Mac's Chrome. consult_box.py
    is sent to the box each time, opens the browser for this one question and closes it after."""
    url, box, signed_in = WEB[site]
    ssh = ["ssh", "-o", "ConnectTimeout=15", "-o", "BatchMode=yes", BOX]
    subprocess.run(ssh + ["cat > box-desktop/consult_ask.py"], input=pathlib.Path(__file__).with_name("consult_box.py").read_text(),
                   text=True, check=True, capture_output=True, timeout=60)
    r = subprocess.run(ssh + ["lt/.venv/bin/python box-desktop/consult_ask.py"], capture_output=True, text=True, timeout=660,
                       input=json.dumps({"url": url, "box": box, "signed_in": signed_in, "prompt": prompt, "begin": begin, "end": end, "site": site}))
    line = (r.stdout.strip().splitlines() or [""])[-1]
    d = json.loads(line) if line.startswith("{") else {"error": f"no reply from the box script: {r.stderr[-200:]}"}
    if not d.get("ok"):
        raise RuntimeError(d.get("error"))
    return f"{url.split('/')[2]}, signed in on the a1 box, live web", d["answer"]


def ask_once(site, prompt):
    url, box, signed_in = WEB[site]
    # The answer comes back between markers, so a short answer counts, we know when it is finished, and nothing
    # else on the page is read (Muse lists Josh's private activity beside the chat). The whole marker is never
    # written in the prompt, or the prompt itself would match.
    code = str(time.time_ns())[-7:]
    prompt = (f'Format: put a first line made of the word BEGIN, a hyphen and the number {code}, and a last line made '
              f'of the word END, a hyphen and the same number.\n\n{prompt}')
    begin = rf"BEGIN{DASH}{code}"
    if not os.environ.get("CONSULT_MAC"):   # set CONSULT_MAC=1 to skip the box
        try:
            return ask_box(site, prompt, begin, rf"END{DASH}{code}")
        except Exception as e:
            if "replied without the marker" in str(e):   # 2027-01-01: Gemini's own refusal was the same on the box and on the Mac, and the Mac retry cost five minutes
                raise
            print(f"{site} on the box failed ({e}); using the Mac's Chrome", file=sys.stderr)
    browser, tab = josh_tab()
    def ev(js):
        v = hub(browser, "eval", tabId=tab, expression=js)
        if not v.get("ok", True):
            raise RuntimeError(f"page script: {v}")
        return v.get("value")
    try:
        hub(browser, "navigate", tabId=tab, url=url)
        # 12-24: Muse's message box took 0 characters with the tab hidden and the whole message with it in
        # front (three of three). Put Chrome and this tab in front before typing. Best effort: a failure here
        # should not stop the question. (Gemini's "stalls" were a different bug: see DASH.)
        try:
            subprocess.run(["osascript", "-e", 'tell application "Google Chrome" to activate'], capture_output=True, timeout=20)
            hub(browser, "select_tab", tabId=tab)
        except Exception as e:
            print(f"{site}: could not bring the tab to the front: {e}", file=sys.stderr)
        el = f"document.querySelector({json.dumps(box)})"
        for _ in range(20):
            time.sleep(2)
            if ev(f"!!{el}&&document.body.innerText.length>50"):
                break
        time.sleep(5)
        if not ev(f"!!{el}&&{signed_in}"):
            alert(site)
            raise RuntimeError("signed out; Josh was alerted")
        got = ev(f"(()=>{{const e={el};e.focus();document.execCommand('selectAll');"
                 f"document.execCommand('insertText',false,{json.dumps(prompt)});return (e.value||e.innerText).length}})()")
        if not got or got < len(prompt) * 0.8:
            raise RuntimeError(f"message box took {got} of {len(prompt)} characters")
        time.sleep(1)
        hub(browser, "press_key", tabId=tab, key="Enter", selector=box)
        for n in range(96):                      # up to 8 minutes
            time.sleep(5)
            txt = ev("document.body.innerText") or ""
            # 12-24: a "stalled" Gemini page held the word BEGIN twice more than the question did and was no
            # longer generating: the answer was there, with a marker line this did not match. Accept any
            # dash (Gemini writes a non-breaking hyphen or an en dash at times) and spaces around it.
            m = re.findall(rf"{begin}(.*?)END{DASH}{code}", txt, re.S)
            if m and m[-1].strip():
                return f"{url.split('/')[2]}, signed in, live web", m[-1].strip()
            # 12-30: six "stalls" were Gemini replying within five seconds with no marker line, to a one-word question
            # too ("I'm having a hard time fulfilling your request. Can I help you with something else instead?"; the
            # model picker read "Pro"). A finished reply without the marker will not grow one: report it at once and
            # let the caller fall back. Gemini only: Muse's page carries Josh's own activity, so it is never printed.
            if site == "Gemini" and n >= 3 and not re.search(begin, txt):
                tail = txt[txt.rfind(prompt[-30:]) + 30:]
                if "Gemini said" in tail and not ev("!!document.querySelector('button[aria-label^=Stop]')"):
                    raise RuntimeError(f"Gemini replied without the marker: {tail.split('Gemini said', 1)[1].strip()[:160]!r}")
            if n == 35 and not re.search(begin, txt):   # 3 minutes; a working chat starts within about one
                # 12-24: two stalled Gemini pages differed by 800 characters for one question, so something was
                # written. Count only: an answer whose first line is not in the asked form shows up as extra BEGINs.
                raise Stalled(f"no answer started in 3 minutes (page {len(txt)} characters, {len(txt) - len(prompt)} more than the question; "
                              f"the word BEGIN {txt.count('BEGIN') - prompt.count('BEGIN')} more times than the question has it; "
                              f"still generating: {ev('!!document.querySelector(' + json.dumps('button[aria-label^=Stop]') + ')')}; "
                              f"tab {ev('document.visibilityState')}; "
                              # 12-30: two more stalls with one extra BEGIN on the page. Print the 30 characters after the
                              # last BEGIN (the answer's marker line, nothing else) so the mismatch can be seen.
                              f"after the last BEGIN: {txt[txt.rfind('BEGIN') + 5:][:30]!r})")
        # Say what the tab showed, so a time-out explains itself (12-22/23: four time-outs at 4 am with no
        # clue; the same questions answered in 20 to 70 seconds at 5 pm). Only counts, never page text.
        txt = ev("document.body.innerText") or ""
        k = max([x.start() for x in re.finditer(begin, txt)], default=-1)
        gen = ev("!!document.querySelector('button[aria-label^=Stop]')")
        raise RuntimeError(f"no finished answer in 8 minutes (answer started: {'yes, %d characters and no END line' % (len(txt) - k) if k >= 0 else 'no'}; "
                           f"still generating: {gen}; "
                           f"page {len(txt)} characters; tab {ev('document.visibilityState')}, focused {ev('document.hasFocus()')}; "
                           f"address {(ev('location.href') or '')[:40]})")
    finally:
        try:
            hub(browser, "close_tab", tabId=tab)
        except Exception:
            pass  # a tab that is already gone used to replace the real error (2026-12-17: Muse "No tab with id")


NO_PRIVATE = ("Use public web pages only. Do not open or mention my email, calendar, files, memory, "
              "health or anything else personal, and do not take any action. Answer in this chat only.\n\n")


def gemini_any(prompt):
    try:
        return ask_web("Gemini", NO_PRIVATE + prompt)
    except Exception as e:
        print(f"Gemini web failed ({e}); using the API key", file=sys.stderr)
        return gemini(prompt)


def muse(prompt):
    return ask_web("Muse", NO_PRIVATE + prompt)


def page_text(path):
    t = re.sub(r"(?s)<(script|style)\b.*?</\1>", " ", pathlib.Path(path).read_text())
    t = re.sub(r"<sup\b[^>]*>(.*?)</sup>", r" [note \1]", t)  # "$1<sup>3</sup>" used to read as "$13"
    t = re.sub(r"</(td|th)>", " | ", re.sub(r"</(p|tr|h\d|li|div)>", "\n", t))
    return re.sub(r"\n\s*\n+", "\n", re.sub(r"[ \t]+", " ", html.unescape(re.sub(r"<[^>]+>", "", t))))


def main():
    slug, q, pages = sys.argv[1], sys.argv[2], sys.argv[3:]
    today = datetime.date.today().isoformat()
    prompt = f"Today is {today}.\n\n{q}" + "".join(f"\n\n===== PAGE {p} =====\n{page_text(p)}" for p in pages)
    out, ok = [f"# Consult {today}: {slug}\n\n## Asked\n\n{q}\n\nPages: {', '.join(pages) or 'none'}"], 0
    for name, ask in (("Muse", muse), ("Gemini", gemini_any)):   # Muse first: 12-30 a slow Gemini API fallback held it back six minutes
        try:
            model, text = ask(prompt)
            out.append(f"## {name} ({model})\n\n{text}")
            print(out[-1], file=sys.stderr, flush=True)   # 12-31: a hung Gemini key fallback held a finished Muse answer back for ten minutes
            ok += 1
        except Exception as e:
            out.append(f"## {name}: NO ANSWER\n\n{e}")
    f = ROOT / "docs/consults" / f"{today}-{re.sub(r'[^a-z0-9-]', '-', slug.lower())}.md"
    f.parent.mkdir(exist_ok=True)
    f.write_text("\n\n".join(out) + "\n")
    print("\n\n".join(out), f"\n\nsaved {f}")
    sys.exit({2: 0, 1: 3, 0: 1}[ok])


if __name__ == "__main__":
    main()
