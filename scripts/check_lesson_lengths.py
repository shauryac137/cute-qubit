import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "server/curriculum.json").read_text(encoding="utf-8"))
new_courses = {
    "university-quantum-mechanics",
    "quantum-information-science",
    "quantum-error-correction",
    "quantum-algorithms-research",
}
problems = []
for course in data["courses"]:
    lengths = []
    for module in course["modules"]:
        for lesson in module["lessons"]:
            words = len(lesson["body"].split())
            lengths.append(words)
            minimum = 1000 if course["id"] in new_courses else 800
            if words < minimum:
                problems.append(f"{lesson['id']}: {words} words (< {minimum})")
    if lengths:
        print(
            f"{course['id']:38} lessons={len(lengths):2} "
            f"min={min(lengths):4} avg={sum(lengths)//len(lengths):4} max={max(lengths):4}"
        )

total = sum(len(m["lessons"]) for c in data["courses"] for m in c["modules"])
print(f"\ntotal lessons: {total}")
if problems:
    print("\nToo-short lessons:")
    print("\n".join(problems))
    raise SystemExit(1)
print("\nAll lessons meet the minimum length.")