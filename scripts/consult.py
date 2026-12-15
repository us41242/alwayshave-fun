#!/usr/bin/env python3
"""Ask Gemini and Muse the same question; print and save both answers.

usage: consult.py <slug> "question" [page.html ...]     (pages are stripped to text and appended)
Saves docs/consults/YYYY-MM-DD-<slug>.md. Exit 0 = both answered, 3 = only one did, 1 = neither.
Answers are suggestions, not sources: check every claimed error against the program's own page.
Never send private data: the free tiers may train on what they receive.
"""
import datetime, html, json, pathlib, re, sys, time, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
KEYS = pathlib.Path.home() / "Documents/Environmental Variables/GLOBAL.txt"
# Pro and Gemini 4 have no free quota on this key (checked 2026-12-14). First one that answers wins.
GEMINI = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-flash-latest"]
# Listed at $0 in and out. Not switched to a paid Muse model without Josh's OK (AUTONOMY rule 2).
MUSE = "meta/muse-ember-1.1"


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


def muse(prompt):
    k = key("AI_GATEWAY_API_KEY")
    if not k:
        raise RuntimeError("no AI_GATEWAY_API_KEY in GLOBAL.txt (Josh creates it in Vercel)")
    d = post("https://ai-gateway.vercel.sh/v1/chat/completions", {"authorization": f"Bearer {k}"},
             {"model": MUSE, "messages": [{"role": "user", "content": prompt}]})
    return MUSE, d["choices"][0]["message"]["content"]


def page_text(path):
    t = re.sub(r"(?s)<(script|style)\b.*?</\1>", " ", pathlib.Path(path).read_text())
    t = re.sub(r"</(td|th)>", " | ", re.sub(r"</(p|tr|h\d|li|div)>", "\n", t))
    return re.sub(r"\n\s*\n+", "\n", re.sub(r"[ \t]+", " ", html.unescape(re.sub(r"<[^>]+>", "", t))))


def main():
    slug, q, pages = sys.argv[1], sys.argv[2], sys.argv[3:]
    today = datetime.date.today().isoformat()
    prompt = f"Today is {today}.\n\n{q}" + "".join(f"\n\n===== PAGE {p} =====\n{page_text(p)}" for p in pages)
    out, ok = [f"# Consult {today}: {slug}\n\n## Asked\n\n{q}\n\nPages: {', '.join(pages) or 'none'}"], 0
    for name, ask in (("Gemini", gemini), ("Muse", muse)):
        try:
            model, text = ask(prompt)
            out.append(f"## {name} ({model})\n\n{text}")
            ok += 1
        except Exception as e:
            out.append(f"## {name}: NO ANSWER\n\n{e}")
    f = ROOT / "docs/consults" / f"{today}-{re.sub(r'[^a-z0-9-]', '-', slug.lower())}.md"
    f.parent.mkdir(exist_ok=True)
    f.write_text("\n\n".join(out) + "\n")
    print("\n\n".join(out), f"\n\nsaved {f}")
    sys.exit({2: 0, 1: 3, 0: 1}[ok])


main()
