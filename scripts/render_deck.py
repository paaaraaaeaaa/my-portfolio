"""포트폴리오 PDF의 각 쪽을 홈 포트폴리오 창이 쓰는 그림으로 만든다. PDF를 바꿀 때마다 실행한다.
   PDF 원본은 내려받을 수 없게 저장소에 넣지 않는다.
   pip install pymupdf pillow && python scripts/render_deck.py "C:/job-planning/output/_직군공통/06_포트폴리오_v2_사이트용.pdf"
   p01.webp = 큰 그림(너비 2160), t01.webp = 크게 보기 아래 쪽 목록(너비 260)"""
import sys
from pathlib import Path
import pymupdf
from PIL import Image

root = Path(__file__).resolve().parent.parent / "assets"
out = root / "images" / "deck"
out.mkdir(parents=True, exist_ok=True)
pdf = pymupdf.open(sys.argv[1])   # 못 열면 기존 그림을 지우기 전에 멈춘다
for old in out.glob("[pt][0-9][0-9].webp"):
    old.unlink()
for i, page in enumerate(pdf, 1):
    zoom = 2160 / page.rect.width
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    img.save(out / f"p{i:02}.webp", quality=82, method=6)
    img.resize((260, round(260 * img.height / img.width)), Image.LANCZOS).save(out / f"t{i:02}.webp", quality=80, method=6)
assert len(list(out.glob("p*.webp"))) == len(pdf)
print(len(pdf), "pages,", sum(f.stat().st_size for f in out.glob("*.webp")) // 1024, "KB")
