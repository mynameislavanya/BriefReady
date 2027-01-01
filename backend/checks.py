"""Plain Python rules. No AI here, so results are predictable and testable."""
import re
from schemas import AREAS, Point

def _clean(s: str) -> str:
    s = s.replace("’", "'").replace("“", '"').replace("”", '"')
    return " ".join(s.lower().split())

def quote_exists(quote: str, source: str) -> bool:
    q = _clean(quote).strip(' ."\'')
    if not q:
        return False
    # whole words only, so "art" does not match inside "start"
    return re.search(rf"(?<!\w){re.escape(q)}(?!\w)", _clean(source)) is not None

def verify(points: list[Point], message: str) -> list[Point]:
    for p in points:
        if p.status == "Missing":
            p.quote, p.text = "", "To be confirmed"
        elif not quote_exists(p.quote, message):
            p.status = "Unverified"
    return points

def coverage(points: list[Point]) -> list[Point]:
    """Every one of the eight areas must appear at least once."""
    seen = {p.area for p in points}
    return points + [Point(area=a, status="Missing", text="To be confirmed", quote="")
                     for a in AREAS if a not in seen]
