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

# Expose textbook images individually so the student sign-in page stays light.
import re, json, base64
match=re.search(r"const pages=({[\s\S]*?});", base)
if not match:
    raise RuntimeError("Missing textbook pages")
assets=site/"book-pages"
assets.mkdir(exist_ok=True)
for number,contents in json.loads(match[1]).items():
    if not number.isdecimal():
        raise RuntimeError("Unexpected textbook page number")
    (assets/(number+".jpg")).write_bytes(base64.b64decode(contents,validate=True))
