from pathlib import Path
site=Path("site")
base=(site/"index.html").read_text(encoding="utf-8")
if base.count("</html>")!=1:
    raise RuntimeError("Unexpected platform document")
for route in ("students", "teacher"):
    dest=site/route
    dest.mkdir(exist_ok=True)
    html=base.replace('src="upgrade.js"', 'src="../upgrade.js"').replace("</html>", '<script src="../student-access.js"></script></html>')
    (dest/"index.html").write_text(html,encoding="utf-8")
