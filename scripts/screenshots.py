"""Captures the tree image used in the README from the built page.

    npm run build
    pip install playwright && playwright install chromium
    python scripts/screenshots.py

The page loads Readex Pro, Aref Ruqaa Ink, Funnel Display and Inter from Google
Fonts, so run this with a connection. Without them the script stops: screenshots
in the README must show the real fonts. --allow-fallback skips that check.
"""
import argparse, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
AR = "كيس فيه 5 حمراء و2 خضراء وكرية صفراء\nنسحب 3 كرات على التوالي بدون إرجاع\nA: كرتان حمراوان على الأقل\nB: من نفس اللون\nC: لا واحدة صفراء"
FONTS = ("Readex Pro", "Aref Ruqaa Ink", "Funnel Display", "Inter")
SIZES = {"desktop": (1280, 860, 1.5)}

# name -> (device, theme, problem, what to capture)
SHOTS = {
    "tree": ("desktop", "light", AR, "#tree-viewport"),
}


def fonts_loaded(page):
    return page.evaluate(
        "names => names.filter(n => [...document.fonts].some(f => f.family.replace(/\"/g,'') === n && f.status === 'loaded'))",
        list(FONTS),
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default=(ROOT / "dist/arbre-probabilites.html").as_uri())
    ap.add_argument("--out", default=str(ROOT / "docs/screenshots"))
    ap.add_argument("--allow-fallback", action="store_true")
    args = ap.parse_args()
    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name, (device, theme, problem, target) in SHOTS.items():
            w, h, dpr = SIZES[device]
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, color_scheme=theme)
            page = ctx.new_page()
            page.goto(args.url)
            page.wait_for_timeout(1200)
            if problem:
                page.fill("#problem-input", problem)
                page.click("#ai-solve")
                page.wait_for_timeout(700)
                page.locator("#ai-conversation button", has_text="تأكيد").first.click()
                page.wait_for_timeout(2200)
            if target in ("#guide", "#settings"):
                page.evaluate(f"location.hash = '{target}'")
                page.wait_for_timeout(1200)
            page.evaluate("document.fonts.ready")
            missing = [f for f in FONTS if f not in fonts_loaded(page)]
            if missing and not args.allow_fallback:
                sys.exit(f"fonts not loaded: {', '.join(missing)} (no connection to Google Fonts?)")
            page.add_style_tag(content="html{scroll-behavior:auto!important}")
            path = str(out / f"{name}.png")
            if target.startswith("#") and target not in ("#guide", "#settings"):
                loc = page.locator(target).first
                loc.scroll_into_view_if_needed()
                page.wait_for_timeout(300)
                loc.screenshot(path=path)
            else:
                page.evaluate("scrollTo(0, 0)")
                page.wait_for_timeout(300)
                page.screenshot(path=path)
            ctx.close()
            print("ok", name)
        browser.close()


if __name__ == "__main__":
    main()
