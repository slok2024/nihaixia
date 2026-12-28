# -*- coding: utf-8 -*-
"""把 _source 的数据打包成 data/*.js（浏览器 file:// 直接可用的全局变量）。"""
import json, gzip, re, os, sys, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_source"
OUT = ROOT / "data"
OUT.mkdir(exist_ok=True)

def dump_js(fname, assign, obj):
    s = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    s = s.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    text = "window.NHX=window.NHX||{};window.NHX.D=window.NHX.D||{};window.NHX.D.%s=%s;\n" % (assign, s)
    (OUT / fname).write_text(text, encoding="utf-8")
    print("%-26s %8.1f KB" % (fname, len(text.encode("utf-8")) / 1024))

def jload(name):
    return json.loads((SRC / "data" / name).read_text(encoding="utf-8"))

# ---------- 经典索引 ----------
with gzip.open(SRC / "data" / "classic_index.json.gz", "rt", encoding="utf-8") as f:
    classics = json.load(f)["entries"]
SH = [e for e in classics if e["s"] == "shanghan"]
JG = [e for e in classics if e["s"] == "jingui"]

# 宋本号 -> 索引：shanghan 的 a = assets/shanghan/clause_NNN.md，NNN-1 为公式里的 seq
sh_title = {}
for e in SH:
    m = re.search(r"clause_(\d+)\.md$", e.get("a") or "")
    if m:
        sh_title[int(m.group(1)) - 1] = e["t"]
jg_title = [e["t"] for e in JG]

# ---------- 方剂 ----------
fj = jload("formulas.json")
fi = jload("formula_index.json")
formulas = []
for f in fj["formulas"]:
    rec = {
        "id": f.get("id"), "n": f.get("name"),
        "al": [a.strip() for a in (f.get("alias") or "").split(",") if a.strip()],
        "m": f.get("meridian") or "", "c": f.get("category") or "",
        "cp": [[c.get("name"), c.get("dosage") or "", c.get("role") or "", c.get("clinical") or ""] for c in f.get("components") or []],
        "ind": f.get("indication") or "", "ctr": f.get("contraindication") or "",
        "dos": f.get("dosage") or "", "exp": f.get("explanation") or "",
        "kw": f.get("keywords") or [],
    }
    v = fi.get(f.get("name"))
    if isinstance(v, dict):
        rec["cl"] = {
            "s": [[seq + 1, (sh_title.get(seq) or "")[:160]] for seq in (v.get("s") or [])[:14]],
            "j": [[i, (jg_title[i][:160] if i < len(jg_title) else "")] for i in (v.get("j") or [])[:10]],
            "bc": sum(int(x.get("n") or 0) for x in (v.get("b") or []) if isinstance(x, dict)),
            "zj": sum(int(x.get("n") or 0) for x in (v.get("z") or []) if isinstance(x, dict)),
        }
    formulas.append(rec)
print("formulas", len(formulas))

# ---------- 剂量速查（05/06）解析 ----------
def parse_dose_md(path):
    out = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 3 or cells[0] in ("方名", "---", "") or set(cells[0]) <= {"-", " "}:
            continue
        if len(cells) == 4:
            name, orig, clin, note = cells
        else:
            name, clin, note = cells[0], cells[1], cells[2]
            orig = ""
        if name.startswith(":"):
            continue
        out.setdefault(name, {"o": orig, "c": clin, "n": note})
    return out

dose = {}
for fn in ("05-clinical-dose-quickref.md", "06-clinical-dose-c99.md"):
    dose.update(parse_dose_md(SRC / "references" / "distilled" / fn))
print("dose entries", len(dose))

# 把临床剂量挂到方剂（去空格比对 + 别名）
by_name = {}
for r in formulas:
    for k in [r["n"]] + r["al"]:
        by_name.setdefault(re.sub(r"\s+", "", k), r)
hit = 0
for k, v in dose.items():
    key = re.sub(r"\s+", "", k)
    r = by_name.get(key)
    if r is not None and "dose" not in r:
        r["dose"] = {"o": v["o"], "c": v["c"], "n": v["n"]}
        hit += 1
print("dose attached", hit, "/", len(dose))
dump_js("formulas.js", "formulas", formulas)

# ---------- 本草 ----------
hj = jload("herbs.json")
herbs = []
for h in hj["herbs"]:
    herbs.append({
        "n": h.get("name"), "na": h.get("nature") or "", "c": h.get("category") or "",
        "a": h.get("action") or "", "d": h.get("dosage") or "", "ct": h.get("contraindication") or "",
        "fl": h.get("flavor") or "", "me": h.get("meridians") or [],
    })
dump_js("herbs.js", "herbs", herbs)
print("herbs", len(herbs), "excluded", hj.get("excluded"))

# ---------- 穴位 ----------
aj = jload("acupoints.json")
acu = []
for a in aj["acupoints"]:
    acu.append({
        "n": a.get("name"), "m": a.get("meridian") or "", "at": a.get("attribute") or "",
        "ds": a.get("description") or "", "lo": a.get("location") or "", "nd": a.get("needling") or "",
        "mx": a.get("moxibustion") or "", "cn": a.get("clinicalNotes") or "", "ct": a.get("contraindication") or "",
    })
dump_js("acupoints.js", "acupoints", acu)
print("acupoints", len(acu))

# ---------- 针灸处方 / 透针 ----------
acj = jload("acupuncture.json")
cats = []
for c in acj["acupuncture"]["categories"]:
    ents = []
    for e in c.get("entries", []):
        ents.append({
            "id": e.get("id"), "s": e.get("symptom") or "", "al": e.get("aliases") or [],
            "p": [[p.get("name"), p.get("method") or ""] for p in e.get("acupoints") or []],
            "no": e.get("notes") or "", "sr": e.get("source") or "",
        })
    cats.append({"id": c.get("id"), "n": c.get("name"), "e": ents})
pen = [{"id": p.get("id"), "n": p.get("name"), "ind": p.get("indications") or [], "sr": p.get("source") or ""} for p in acj.get("penetration") or []]
dump_js("acupuncture.js", "acupuncture", {"cats": cats, "pen": pen})
print("acu cats", len(cats), [len(c["e"]) for c in cats], "pen", len(pen))

# ---------- 耳穴 / 病名 / 重索引 ----------
ear = jload("ear_points.json")
earp = [{"n": p.get("name"), "py": p.get("pinyin") or "", "cd": p.get("code") or "", "rg": p.get("region") or "",
         "rc": p.get("regionCode") or "", "lo": p.get("location") or "", "in": p.get("indication") or ""} for p in ear.get("points") or []]
dis = jload("disease_alias_index.json")["entries"]
dis2 = [{"a": d.get("a"), "m": d.get("m") or [], "al": d.get("al") or [], "k": d.get("k") or "", "no": d.get("note") or "",
         "sr": d.get("src") or [], "n": d.get("n") or 0} for d in dis]
crit = jload("critical_illness_index.json")
dump_js("misc.js", "misc", {
    "ear": earp, "earMeta": {"standard": ear.get("standard"), "standardName": ear.get("standardName"), "source": ear.get("source"), "regions": ear.get("regions")},
    "dis": dis2, "critIdx": crit.get("entries"), "critNote": crit.get("note"), "herbExcluded": hj.get("excluded"),
})
print("ear", len(earp), "dis", len(dis2))

# ---------- 医案总表 ----------
rows = []
bad = 0
for line in (SRC / "cases" / "00_merged_table.md").read_text(encoding="utf-8").splitlines():
    if not line.startswith("|"):
        continue
    cells = line.strip().strip("|").split("|")
    if len(cells) != 12:
        bad += 1
        continue
    cells = [c.strip() for c in cells]
    if cells[0] in ("序号", "---") or set(cells[0]) <= {"-", " "}:
        continue
    rows.append({"n": cells[0], "d": cells[1], "p": cells[2], "dx": cells[3], "bj": cells[4], "xy": cells[5],
                 "f": cells[6], "z": cells[7], "zf": cells[8], "lc": cells[9], "ys": cells[10], "gd": cells[11]})
dump_js("cases.js", "cases", rows)
print("cases", len(rows), "bad", bad)

# ---------- 医案全文（03_yian.md） ----------
yian_txt = (SRC / "modules" / "03_yian.md").read_text(encoding="utf-8")
secs = re.split(r"\n### ", yian_txt)[1:]
yian = []
for s in secs:
    lines = s.split("\n")
    title = lines[0].strip()
    body = "\n".join(lines[1:]).strip()
    m = re.search(r"\*\*日期\*\*[：:]\s*(.+)", body)
    date = m.group(1).strip() if m else ""
    m = re.search(r"\*\*疾病\*\*[：:]\s*(.+)", body)
    dis_ = m.group(1).strip() if m else ""
    m = re.search(r"\*\*六经\*\*[：:]\s*(.+)", body)
    jing = m.group(1).strip() if m else ""
    m = re.search(r"\*\*方剂\*\*[：:]\s*(.+)", body)
    fang = m.group(1).strip() if m else ""
    # 去掉尾部来源引用
    body = re.sub(r"\n>?\s*来源[：:].*$", "", body, flags=re.S).strip()
    body = re.sub(r"\*\*医案内容\*\*[：:]", "", body).strip()
    yian.append({"t": title, "d": date, "b": dis_, "m": jing, "f": fang, "c": body})
dump_js("yian.js", "yian", yian)
print("yian", len(yian))

# ---------- 经典按来源拆包 ----------
LABELS = {"shanghan": "伤寒论", "jingui": "金匮要略", "neijing": "黄帝内经", "bencao": "神农本草经", "zhenjiu": "针灸", "guji": "古籍"}
for s in ("shanghan", "jingui", "neijing", "bencao", "zhenjiu", "guji"):
    items = []
    for e in classics:
        if e["s"] != s:
            continue
        it = {"t": e.get("t") or "", "x": e.get("x") or ""}
        if e.get("b"):
            it["b"] = e["b"]
        if e.get("i") is not None:
            it["i"] = e["i"]
        if s == "shanghan":
            m = re.search(r"clause_(\d+)\.md$", e.get("a") or "")
            if m:
                it["no"] = int(m.group(1))
        items.append(it)
    dump_js("classics_%s.js" % s, "c_" + s, items)
    print("  classics", s, len(items))

# ---------- 速查（distilled 4 个小文件） ----------
dist = {}
for fn, key in (("01-six-meridian-formulas.md", "six"), ("02-acupuncture-quick-ref.md", "acu"),
                ("03-clinical-experience.md", "exp"), ("05-clinical-dose-quickref.md", "dose1"), ("06-clinical-dose-c99.md", "dose2")):
    dist[key] = (SRC / "references" / "distilled" / fn).read_text(encoding="utf-8")
dump_js("distilled.js", "distilled", dist)

# ---------- 重症讲义 ----------
crit_files = ["0.前言.md", "1.血癌.md", "2.红斑性狼疮.md", "3.脑瘤.md", "4.肾衰竭尿毒症.md", "5.乳癌.md", "6.肝癌.md"]
crits = []
for fn in crit_files:
    t = (SRC / "modules" / "15_critical_illness" / fn).read_text(encoding="utf-8")
    crits.append({"f": fn, "md": t})
dump_js("critical.js", "critical", crits)

# ---------- 讲义大模块 ----------
def pack(group, fname, items):
    out = []
    for mid, path in items:
        p = SRC / "modules" / path if not path.startswith("references") else SRC / path
        t = p.read_text(encoding="utf-8")
        title = t.split("\n", 1)[0].lstrip("# ").strip()
        out.append({"id": mid, "t": title, "md": t})
    dump_js(fname, group, out)
    print("  ", group, len(out), "%.1f KB" % (sum(len(x["md"].encode()) for x in out) / 1024))

pack("m_shanghan", "mod_shanghan.js", [("01", "01_shanghan_sun.md"), ("02", "02_shanghan_other.md"), ("13", "13_shanghan_quebing.md")])
pack("m_jingui", "mod_jingui.js", [("04", "04_jingui.md"), ("05", "05_huangdi_neijing.md")])
pack("m_neijing", "mod_neijing.js", [("08", "08_huangdi_detail.md")])
pack("m_zhenjiu", "mod_zhenjiu.js", [("09", "09_zhenjiu_bencao.md"), ("04b", "references/distilled/04-acupuncture-highlights.md")])
pack("m_talks", "mod_talks.js", [("06", "06_liangdong.md"), ("07", "07_bimen_hantang.md"), ("10", "10_fuyang_luntan.md"),
                                 ("11", "11_zhongjing_xinfa.md"), ("12", "12_stanford_jingfang.md"), ("14", "14_yijinjing_bidu.md")])

# ---------- 静态资源 ----------
assets = ROOT / "assets"
assets.mkdir(exist_ok=True)
shutil.copyfile(SRC / "logo.jpg", assets / "logo.jpg")
print("logo copied")

# ---------- 统计 ----------
stat = {
    "formulas": len(formulas), "herbs": len(herbs), "acupoints": len(acu),
    "acuRx": sum(len(c["e"]) for c in cats), "pen": len(pen), "ear": len(earp),
    "dis": len(dis2), "cases": len(rows), "yian": len(yian),
    "classics": len(classics), "crit": len(crits),
}
dump_js("stats.js", "stats", stat)
print(json.dumps(stat, ensure_ascii=False))
