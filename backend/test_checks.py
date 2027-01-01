from checks import coverage, quote_exists, verify
from schemas import Point

msg = "I need a modern website. Please start soon."
assert quote_exists("Modern website", msg)
assert not quote_exists("art", msg)
p = verify([Point(area="Features", status="Confirmed", text="Payments", quote="online payments")], msg)
assert p[0].status == "Unverified"
assert len(coverage(p)) == 8
print("All checks passed")
