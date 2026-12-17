"""Every internal href on every page, and every alwayshave.fun link in llms.txt, must be a live route, file or #anchor.
Added 2026-12-16: players-cards linked /video-poker/ (410; the trainer is /video-poker-trainer/) for days.
usage: python3 scripts/check_internal_links.py"""
import pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
routes = {"/" + (s + "/" if s else ""): R / f.lstrip("/")
          for s, f in re.findall(r"'/([^']*?)/?':\s*'/([^']+\.html)'", (R / "worker.js").read_text())}
assert len(routes) >= 18, f"only {len(routes)} routes parsed from worker.js"
html = {u: p.read_text() for u, p in routes.items()}
ids = {u: set(re.findall(r'\bid="([^"]+)"', h)) for u, h in html.items()}
bad, n = [], 0
for page, text in [*html.items(), ("/llms.txt", (R / "llms.txt").read_text())]:
    links = re.findall(r'href="((?:https://alwayshave\.fun)?[/#][^"]*)"', text) if page != "/llms.txt" else \
        re.findall(r"\]\((https://alwayshave\.fun[^)]*)\)", text)
    for link in links:
        if link.startswith("//"): continue
        n += 1
        path, _, frag = link.replace("https://alwayshave.fun", "").partition("#")
        path = path.partition("?")[0] or ("/" if link.startswith("http") else page)
        if path not in routes and not (R / path.lstrip("/")).is_file(): bad.append(f"{page} -> {link}: no such page")
        elif frag and path in ids and frag not in ids[path]: bad.append(f"{page} -> {link}: no such anchor")
print("\n".join(bad) or f"ok; {n} internal links resolve")
sys.exit(bool(bad))
