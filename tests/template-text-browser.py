"""Focused Chromium interaction and export regression for the Collection text editor.
Run with python tests/template-text-browser.py (Playwright + Chromium installed).
No HTTP server, artwork assets, or network required.
"""
from pathlib import Path
import base64, os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
def data_module(source):
    return "data:text/javascript;base64," + base64.b64encode(source.encode()).decode()

pixel = data_module((ROOT / "src/engine/themes/approved/pixel-glyphs.mjs").read_text())
module = data_module((ROOT / "src/studio/text-editor.mjs").read_text().replace(
    "../engine/themes/approved/pixel-glyphs.mjs", pixel))
html = """<style>body{font:14px sans-serif}#board{width:600px;touch-action:none}svg{width:100%;height:auto}text,[data-pixel-text]{pointer-events:bounding-box;cursor:pointer} [hidden]{display:none!important}</style>
<div id="board"></div><button id="toggle">Text</button>
<section id="panel" hidden><select id="layer"></select><input id="value" maxlength="160"><input id="size" type="number"><input id="color" type="color">
<button id="add">Add</button><button id="remove">Remove</button><button id="reset">Reset</button><button id="resetAll">Reset all</button><button id="done">Done</button><p id="status"></p></section>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"), args=["--no-sandbox"])
    page = b.new_page(viewport={"width": 900, "height": 700})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_content(html)
    page.evaluate("""async ({module,pixel})=>{
        const {textEditor}=await import(module), {pixelText}=await import(pixel);
        const $=id=>document.getElementById(id);
        let d='';pixelText({path:v=>d=v},'PIXEL',50.0004,190.0004,21.0004,'#123456');
        window.base={width:600,height:360,examIds:['e1'],svg:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360"><rect width="600" height="360" fill="#FFFFFF"/><g font-family="sans-serif"><text x="50" y="45" font-size="30" fill="#123456">Final exams</text><text x="50" y="80" font-size="18" fill="#123456">BS(CS) · 2025 · J</text><g data-calendar-layer="true"><text x="50" y="125" font-size="20" fill="#123456">Data Structures</text><path d="'+d+'" fill="#123456" data-pixel-text="PIXEL" data-pixel-x="50" data-pixel-y="190" data-pixel-size="21"/></g></g></svg>'};
        $('board').innerHTML=base.svg;window.editor=textEditor({...Object.fromEntries(['board','toggle','panel','layer','value','size','color','add','remove','reset','resetAll','done','status'].map(k=>[k,$(k)])),calendarEditing:()=>false,finishCalendar:()=>{}});
        editor.setScene(base);window.exported=()=>editor.exportScene(base).svg;
    }""", {"module": module, "pixel": pixel})
    assert page.evaluate("exported()===base.svg"), "untouched default SVG changed"
    title = page.locator("#board text").nth(0)
    title.click()
    assert page.locator("#value").input_value() == "Final exams"
    page.locator("#value").fill("My Finals <2027> & friends")
    assert title.text_content() == "My Finals <2027> & friends"
    box = title.bounding_box()
    x, y = box["x"]+box["width"]/2, box["y"]+box["height"]/2
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+28,y+20,steps=5);page.mouse.up()
    assert "translate(" in title.get_attribute("transform")
    page.locator("#layer").select_option("1")
    page.locator("#remove").click()
    assert page.locator("#board text").nth(1).get_attribute("display") == "none"
    page.locator("#layer").select_option("2")
    page.locator("#value").fill("DS")
    page.locator("#size").fill("24");page.locator("#size").press("Tab")
    assert page.locator("#board text").nth(2).get_attribute("font-size") == "24"
    page.locator("#layer").select_option("3")
    path = page.locator("#board [data-pixel-text]")
    original = path.get_attribute("d")
    page.locator("#value").fill("PIXEL EDIT")
    assert path.get_attribute("d") != original
    page.locator("#reset").click()
    assert path.get_attribute("d") == original
    page.locator("#add").click();page.locator("#value").fill("Good luck")
    svg = page.evaluate("exported()")
    assert "data-text-active" not in svg
    assert "My Finals &lt;2027&gt; &amp; friends" in svg and "Good luck" in svg
    assert page.evaluate("""()=>{const s=editor.exportScene({...base,svg:base.svg.replace('data-calendar-layer="true"','data-calendar-layer="true" transform="translate(10 5)"')});return s.examIds[0]==='e1'&&s.svg.includes('translate(10 5)')&&s.svg.includes('Good luck')}""")
    # Decode and rasterize the same serialized SVG used by the PNG exporter.
    assert page.evaluate("""async()=>{const blob=new Blob([exported()],{type:'image/svg+xml'}),url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=600;canvas.height=360;canvas.getContext('2d').drawImage(img,0,0);return (await new Promise(r=>canvas.toBlob(r))).size>0}finally{URL.revokeObjectURL(url)}}""")
    page.locator("#resetAll").click()
    assert page.evaluate("exported()===base.svg"), "reset must recover byte-identical default scene"
    page.set_viewport_size({"width":390,"height":844})
    page.evaluate("document.getElementById('board').style.width='100%'")
    page.locator("#board text").first.click()
    assert page.locator("#value").input_value() == "Final exams"
    page.locator("#done").click()
    assert page.locator("#panel").is_hidden()
    assert not errors, errors
    print("PASS default, click, edit, drag, hide, pixel reset, add, SVG/PNG, placement composition, reset, mobile interaction")
    b.close()
