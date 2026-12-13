import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CURRICULUM = ROOT / "server/curriculum.json"
DB = ROOT / "server/data/app.db"
FRAGMENTS = ROOT / "content/fragments"

data = json.loads(CURRICULUM.read_text(encoding="utf-8"))
by_id = {c["id"]: c for c in data["courses"]}
updated = 0
missing = []

for fragment_path in sorted(FRAGMENTS.glob("*.json")):
    fragment = json.loads(fragment_path.read_text(encoding="utf-8"))
    course_id = fragment_path.stem
    course = by_id.get(course_id)
    if not course:
        missing.append(f"unknown course in fragment: {course_id}")
        continue
    for lesson in [l for m in course["modules"] for l in m["lessons"]]:
        entry = fragment.get(lesson["id"])
        if not entry or not entry.get("body", "").strip():
            missing.append(f"{lesson['id']} missing/empty body")
            continue
        lesson["body"] = entry["body"].strip()
        if "exercise" in entry and entry["exercise"] is not None:
            lesson["exercise"] = entry["exercise"]
        updated += 1

    expected = {l["id"] for m in course["modules"] for l in m["lessons"]}
    extras = sorted(set(fragment) - expected)
    if extras:
        missing.append(f"{course_id} has extra lesson keys: {', '.join(extras)}")

if missing:
    raise SystemExit("Content merge problems:\n- " + "\n- ".join(missing))

CURRICULUM.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

conn = sqlite3.connect(DB)
try:
    for fragment_path in sorted(FRAGMENTS.glob("*.json")):
        fragment = json.loads(fragment_path.read_text(encoding="utf-8"))
        for lesson_id, entry in fragment.items():
            conn.execute(
                "UPDATE lessons SET body = ?, exercise = COALESCE(?, exercise) WHERE id = ?",
                (entry["body"].strip(), entry.get("exercise"), lesson_id),
            )
    conn.commit()
finally:
    conn.close()

print(f"merged {updated} lesson bodies across {len(list(FRAGMENTS.glob('*.json')))} fragments")