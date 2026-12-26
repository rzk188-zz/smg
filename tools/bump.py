#!/usr/bin/env python3
# 發布前跑一次：每個檔案用自己的內容算版本號（?v=xxxxxxxx）
# 沒改到的檔案版本號不會變，手機就不用重新下載，更新後打開比較快。
# 用法：python3 tools/bump.py   （會順便把 sw.js 的 CACHE 版本 +1）
import hashlib, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
idx = root / "index.html"
html = idx.read_text(encoding="utf-8")
def rep(m):
    path = m.group(2)
    f = root / path
    if not f.exists(): return m.group(0)
    h = hashlib.md5(f.read_bytes()).hexdigest()[:8]
    return f'{m.group(1)}{path}?v={h}{m.group(3)}'
new = re.sub(r'((?:src|href)=")([^"?:]+\.(?:js|css))\?v=[0-9a-zA-Z]+(")', rep, html)
idx.write_text(new, encoding="utf-8")
# card.html（Discord /小窩 卡片頁）也要同步版本號，不然會吃到舊 CSS/JS 快取顯示舊圖
card = root / "card.html"
if card.exists():
    ch = card.read_text(encoding="utf-8")
    card.write_text(re.sub(r'((?:src|href)=")([^"?:]+\.(?:js|css))\?v=[0-9a-zA-Z]+(")', rep, ch), encoding="utf-8")
sw = root / "sw.js"
s = sw.read_text(encoding="utf-8")
s = re.sub(r'meow-pub-v(\d+)', lambda m: f"meow-pub-v{int(m.group(1)) + 1}", s, count=1)
sw.write_text(s, encoding="utf-8")
version = re.search(r'meow-pub-v\d+', s).group(0)
# 版號單一來源：bump 後寫回 private，下一版 protect 才不會把 public 蓋回舊版號、
# 再 bump 出同一個版號（2026-12-26 查證 private v1740/public v1741 漂移，
# 下一版會重用 v1741，瀏覽器判定 SW 無更新、舊快取不清）。
private = root.parent / "meow-nest-private-src"
private_sw = private / "sw.js"
if private_sw.exists():
    ps = private_sw.read_text(encoding="utf-8")
    ps = re.sub(r'meow-pub-v\d+', version, ps, count=1)
    private_sw.write_text(ps, encoding="utf-8")
# 召喚峽谷殼層 LOCAL 是手動版號，必須等於本次 SW 版號（protect 前先改好）；
# 不一致就大聲警告，避免遊戲本體吃舊快取還以為已推新版。
shell = private / "games" / "summongorge.js"
if shell.exists():
    m = re.search(r'games/summongorge/index\.html\?v=(\d+)', shell.read_text(encoding="utf-8"))
    want = version.removeprefix("meow-pub-v")
    if m and m.group(1) != want:
        print(f"WARNING summongorge LOCAL ?v={m.group(1)} != SW {version}，protect 前請先改 LOCAL")
print("ok", version)
