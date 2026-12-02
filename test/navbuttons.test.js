"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load, sleep } = require("./harness");

const CUSTOM = JSON.stringify({ scale: 150, x: 40, y: 60, gap: 8, reverse: true, anchor: "center" });
// Saved before placement was centered: x/y were the scaled row's right/bottom edges
const LEGACY = JSON.stringify({ scale: 150, x: 40, y: 60, gap: 8, reverse: true });

function mouse(w, target, type, x, y) {
    target.dispatchEvent(new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
}

test("the Sidebar section offers a Navigation Buttons row with a Set Position button", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    $SS.options.show();
    const d = w.document;
    const btn = d.querySelector("#main-section a[name=navPosition]");
    assert.ok(btn, "Set Position button");
    assert.equal(btn.textContent, "Set Position");
    const row = btn.closest(".option");
    assert.match(row.querySelector(".option-title").textContent, /Navigation Buttons/);
    assert.equal(row.getAttribute("data-tower-status"), "added");
    assert.equal(row.previousElementSibling.querySelector("input[name='Minimal Sidebar']") != null, true, "sits right after Minimal Sidebar");
    assert.match(row.querySelector(".st-nav-status").textContent, /default/i);
});

test("a stored position applies to the buttons at load", async () => {
    const w = await load({ storage: { "Nav Buttons": CUSTOM } });
    const box = w.document.getElementById("scroll-buttons");
    assert.ok(box.classList.contains("st-nav-custom"));
    assert.equal(box.style.right, "40px");
    assert.equal(box.style.bottom, "60px");
    assert.equal(box.style.getPropertyValue("--st-nav-gap"), "8px");
    assert.equal(box.style.transform, "translate(50%, 50%) scale(1.5)", "x/y place the row's center; scaling keeps it there");
    assert.equal(box.style.transformOrigin, "center");
    assert.ok(box.classList.contains("st-nav-reversed"), "reversed through CSS order, not the flex axis");
    assert.equal(box.style.flexDirection, "", "the site's row stays a row");
    assert.equal(box.style.display, "flex", "the site's display value is left alone");
});

test("a position saved at the row's corner moves to that row's center, once", async () => {
    const w = await load({ storage: { "Nav Buttons": LEGACY } });
    const { $SS } = w.__ST;
    const box = w.document.getElementById("scroll-buttons");
    // two 32px arrows 8px apart at 150%: 108px wide, 48px tall
    assert.equal(box.style.right, "94px", "40 + 108 / 2");
    assert.equal(box.style.bottom, "84px", "60 + 48 / 2");
    const saved = JSON.parse($SS.Config.get("Nav Buttons"));
    assert.deepEqual(saved, { scale: 150, x: 94, y: 84, gap: 8, reverse: true, anchor: "center" }, "converted value stored");
    $SS.applyNavButtons();
    assert.equal(box.style.right, "94px", "not converted twice");
});

test("spacing and TS's extra button grow the row around its center", async () => {
    const w = await load({ storage: { "Nav Buttons": CUSTOM } });
    const box = w.document.getElementById("scroll-buttons");
    addTSLastRead(w, box);
    await sleep(30);
    assert.equal(box.style.right, "40px", "the center offset is unchanged by the new button");
    assert.match(box.style.transform, /^translate\(50%, 50%\)/, "the row is shifted by half its own size, whatever that is");
});

test("buttons the site adds after load are positioned too", async () => {
    const w = await load({
        storage: { "Nav Buttons": CUSTOM },
        setup(w) { w.document.getElementById("scroll-buttons").remove(); }
    });
    const d = w.document;
    const box = d.createElement("div");
    box.id = "scroll-buttons";
    box.style.cssText = "position: fixed; bottom: 35px; right: 20px; display: flex;";
    box.innerHTML = '<a id="nav-to-top" href="#top"><img alt="Go to top"></a><a id="nav-to-bottom" href="#bottom"><img alt="Go to bottom"></a>';
    d.body.appendChild(box);
    await sleep(60);
    assert.equal(box.style.right, "40px");
    assert.equal(box.style.bottom, "60px");
});

test("without a stored position the site's own placement stays", async () => {
    const w = await load();
    const box = w.document.getElementById("scroll-buttons");
    assert.ok(!box.classList.contains("st-nav-custom"));
    assert.equal(box.style.right, "20px");
    assert.equal(box.style.bottom, "35px");
    assert.equal(box.style.transform, "");
});

test("the editor previews live, saves on Save, and shows the buttons above the overlay while editing", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    const ed = d.getElementById("st-nav-editor");
    assert.ok(ed, "editor open");
    assert.ok(d.getElementById("overlay").classList.contains("previewing"), "options panel hidden while previewing");
    const box = d.getElementById("scroll-buttons");
    assert.ok(box.classList.contains("st-nav-editing"), "buttons marked as being edited");
    ["nScale", "nX", "nY", "nGap"].forEach(n => assert.equal(ed.querySelector("input[name=" + n + "]").type, "range", n));
    assert.equal(ed.querySelector("input[name=nReverse]").type, "checkbox");
    // The site's placement, as the row's center, is the starting value:
    // right 20 + half of two 32px buttons, bottom 35 + half of 32px
    assert.equal(ed.querySelector("input[name=nX]").value, "52");
    assert.equal(ed.querySelector("input[name=nY]").value, "51");
    assert.equal(ed.querySelector("input[name=nScale]").value, "100");
    const x = ed.querySelector("input[name=nX]");
    x.value = "120";
    x.dispatchEvent(new w.Event("input", { bubbles: true }));
    assert.equal(box.style.right, "120px", "live preview");
    assert.equal(x.parentNode.querySelector(".mascot-opacity-num").value, "120", "the typed field follows the slider");
    const rev = ed.querySelector("input[name=nReverse]");
    rev.checked = true;
    rev.dispatchEvent(new w.Event("change", { bubbles: true }));
    assert.ok(box.classList.contains("st-nav-reversed"));
    rev.checked = false;
    rev.dispatchEvent(new w.Event("change", { bubbles: true }));
    assert.ok(!box.classList.contains("st-nav-reversed"));
    rev.checked = true;
    rev.dispatchEvent(new w.Event("change", { bubbles: true }));
    ed.querySelector("a[name=nSave]").click();
    assert.equal(d.getElementById("st-nav-editor"), null, "editor closed");
    assert.ok(!box.classList.contains("st-nav-editing"));
    const saved = JSON.parse($SS.Config.get("Nav Buttons"));
    assert.equal(saved.x, 120);
    assert.equal(saved.reverse, true);
    assert.equal(box.style.right, "120px", "still applied after save");
    assert.match(d.querySelector("#main-section .st-nav-status").textContent, /custom/i, "row status updated");
    assert.ok(!d.getElementById("overlay").classList.contains("previewing"), "options panel back");
});

test("Cancel restores the stored placement; Use Site Default clears it", async () => {
    const w = await load({ storage: { "Nav Buttons": CUSTOM } });
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    const ed = d.getElementById("st-nav-editor");
    assert.equal(ed.querySelector("input[name=nX]").value, "40", "starts from the stored value");
    const box = d.getElementById("scroll-buttons");
    const x = ed.querySelector("input[name=nX]");
    x.value = "300";
    x.dispatchEvent(new w.Event("input", { bubbles: true }));
    assert.equal(box.style.right, "300px");
    ed.querySelector("a[name=nCancel]").click();
    assert.equal(box.style.right, "40px", "back to the stored value");
    assert.equal($SS.Config.get("Nav Buttons"), CUSTOM, "nothing written");

    d.querySelector("#main-section a[name=navPosition]").click();
    d.querySelector("#st-nav-editor a[name=nDefault]").click();
    assert.equal($SS.Config.get("Nav Buttons"), "");
    assert.ok(!box.classList.contains("st-nav-custom"));
    assert.equal(box.style.right, "20px", "site default restored");
    assert.equal(box.style.bottom, "35px");
    assert.equal(box.style.transform, "");
    assert.match(d.querySelector("#main-section .st-nav-status").textContent, /default/i);
});

test("dragging the buttons while the editor is open moves them and updates the sliders", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    const ed = d.getElementById("st-nav-editor");
    const box = d.getElementById("scroll-buttons");
    mouse(w, box.querySelector("#nav-to-top"), "mousedown", 900, 700);
    mouse(w, d, "mousemove", 800, 600);
    assert.equal(box.style.right, "152px", "moved left by 100 → 52 + 100 from the right");
    assert.equal(box.style.bottom, "151px", "moved up by 100 → 51 + 100 from the bottom");
    assert.equal(ed.querySelector("input[name=nX]").value, "152");
    assert.equal(ed.querySelector("input[name=nY]").value, "151");
    assert.equal(ed.querySelector(".mascot-opacity-num[data-for=nX]").value, "152", "typed fields follow a drag");
    mouse(w, d, "mouseup", 800, 600);
    const click = new w.MouseEvent("click", { bubbles: true, cancelable: true });
    box.querySelector("#nav-to-top").dispatchEvent(click);
    assert.equal(click.defaultPrevented, true, "the click that ends a drag does not scroll");
    // dragging past the edges clamps at the viewport
    mouse(w, box, "mousedown", 500, 500);
    mouse(w, d, "mousemove", 5000, 5000);
    mouse(w, d, "mouseup", 5000, 5000);
    assert.equal(box.style.right, "0px");
    assert.equal(box.style.bottom, "0px");
    ed.querySelector("a[name=nSave]").click();
    assert.equal(JSON.parse($SS.Config.get("Nav Buttons")).x, 0);
});

test("Escape closes the position editor first", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    assert.equal(d.getElementById("st-nav-editor"), null);
    assert.ok(d.getElementById("overlay"), "panel still open");
});

test("a stored position survives an options Save and is exported", async () => {
    const w = await load({ storage: { "Nav Buttons": CUSTOM } });
    const { $SS } = w.__ST;
    $SS.options.show();
    $SS.options.save();
    assert.equal($SS.Config.get("Nav Buttons"), CUSTOM);
    assert.equal($SS.exportOptions["Nav Buttons"], CUSTOM);
});

test("the navigation arrows use a tightly cropped, centered icon so neither order has hidden padding", async () => {
    const w = await load();
    const vars = w.document.getElementById("sc-theme-vars").textContent;
    assert.match(vars, /--sc-icon-navEdge:url\("data:image\/svg\+xml,<svg viewBox='6\.5 7\.5 19 19\.5'/);
    assert.match(vars, /--sc-icon-navEdge:[^;]*<rect /, "the arrow runs onto a bar: jump to the edge");
    const fs = require("fs"), path = require("path");
    const icons = fs.readFileSync(path.join(require("./harness").ROOT, "src", "css", "Icons.css"), "utf8");
    const scroll = icons.slice(icons.indexOf("#scroll-buttons a::before"));
    assert.match(scroll, /background-image:\s*var\(--sc-icon-navEdge\)/);
    assert.doesNotMatch(scroll.split("}")[0], /downArrow/);
    assert.match(icons, /a\.inline-active[\s\S]*?var\(--sc-icon-downArrow\)/, "the backlink arrow keeps its icon");
});

test("each slider has a typed field; typing past the slider's range extends it", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    const ed = d.getElementById("st-nav-editor");
    ["nScale", "nX", "nY", "nGap"].forEach(n => {
        const num = ed.querySelector(".mascot-opacity-num[data-for=" + n + "]");
        assert.ok(num, "typed field for " + n);
        assert.equal(num.type, "number");
        assert.equal(num.value, ed.querySelector("input[name=" + n + "]").value);
    });
    const gap = ed.querySelector("input[name=nGap]");
    assert.ok(parseInt(gap.max, 10) >= 300, "spacing slider reaches at least 300px, got " + gap.max);
    const typed = ed.querySelector(".mascot-opacity-num[data-for=nGap]");
    typed.value = "500";
    typed.dispatchEvent(new w.Event("input", { bubbles: true }));
    assert.equal(gap.value, "500", "slider follows the typed value");
    assert.ok(parseInt(gap.max, 10) >= 500, "slider range extended to hold it");
    assert.equal(d.getElementById("scroll-buttons").style.getPropertyValue("--st-nav-gap"), "500px", "applied live");
    ed.querySelector("a[name=nSave]").click();
    assert.equal(JSON.parse($SS.Config.get("Nav Buttons")).gap, 500);
});

test("the position editor is painted with the theme's main color like the mascot editor", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    assert.ok(d.getElementById("st-nav-editor"));
    const css = d.getElementById("ch4SS").textContent;
    const rulesFor = sel => [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(m => m[1].split(",").some(s => s.trim() === sel)).map(m => m[2]);
    assert.ok(rulesFor("#st-nav-editor").some(b => /background:rgb\(var\(--sc-mainColor-rgb\)\)/.test(b)), "background rule");
    assert.ok(rulesFor("#st-nav-editor").some(b => /color:var\(--sc-textColor\)/.test(b)), "text color rule");
    assert.ok(rulesFor("#add-mascot").some(b => /background:rgb\(var\(--sc-mainColor-rgb\)\)/.test(b)), "mascot editor still covered");
});

test("the editor's values step with the arrow keys: 1 per press, 10 with Shift", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    const ed = d.getElementById("st-nav-editor");
    const key = (el, k, shift) => el.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, shiftKey: !!shift, bubbles: true, cancelable: true }));
    const x = ed.querySelector("input[name=nX]");
    key(x, "ArrowRight");
    assert.equal(x.value, "53");
    key(x, "ArrowUp", true);
    assert.equal(x.value, "63");
    assert.equal(x.parentNode.querySelector(".mascot-opacity-num").value, "63", "the typed field follows");
    assert.equal(d.getElementById("scroll-buttons").style.right, "63px", "live preview follows");
    const scaleNum = ed.querySelector(".mascot-opacity-num[data-for=nScale]");
    key(scaleNum, "ArrowDown", true);
    assert.equal(scaleNum.value, "90");
    assert.equal(ed.querySelector("input[name=nScale]").value, "90");
    ed.querySelector("a[name=nCancel]").click();
});

// Holotower TS 2.9 appends a 16px last-read button (#nav-to-new) after ↓ and
// moves the row 16px right by lowering its inline right offset
function addTSLastRead(w, box) {
    const right = parseFloat(w.getComputedStyle(box).right);
    if (Number.isFinite(right)) box.style.right = (right - 16) + "px";
    const a = w.document.createElement("a");
    a.id = "nav-to-new";
    a.innerHTML = '<img alt="Scroll to last read post">';
    box.querySelector("#nav-to-bottom").insertAdjacentElement("afterend", a);
    return a;
}

test("TS's last-read button: with our icons the default row stays 20px off TS's scrollbar markers", async () => {
    const w = await load();
    const box = w.document.getElementById("scroll-buttons");
    addTSLastRead(w, box);
    await sleep(30);
    assert.equal(box.style.right, "20px", "our 32px icon grows the row left; TS's 16px shift would put it on the markers");
    assert.ok(!box.classList.contains("st-nav-custom"));
});

test("TS's last-read button: without our icons TS's shifted row is left alone", async () => {
    const w = await load({ storage: { "Use StyleTower Icons": false } });
    const box = w.document.getElementById("scroll-buttons");
    addTSLastRead(w, box);
    await sleep(30);
    assert.equal(box.style.right, "4px", "TS's placement kept for its own 16px image");
    assert.ok(!box.classList.contains("st-nav-custom"));
});

test("TS's last-read button: a stored position is put back over TS's shift", async () => {
    const w = await load({ storage: { "Nav Buttons": CUSTOM } });
    const box = w.document.getElementById("scroll-buttons");
    assert.equal(box.style.right, "40px");
    addTSLastRead(w, box);
    assert.equal(box.style.right, "24px", "TS shifted it");
    await sleep(30);
    assert.equal(box.style.right, "40px", "stored placement restored");
});

test("TS's last-read button: the editor starts from, and Use Site Default returns to, the default placement", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    const d = w.document;
    const box = d.getElementById("scroll-buttons");
    addTSLastRead(w, box);
    $SS.options.show();
    d.querySelector("#main-section a[name=navPosition]").click();
    const ed = d.getElementById("st-nav-editor");
    // 20px plus half of three themed 32px buttons
    assert.equal(ed.querySelector("input[name=nX]").value, "68");
    // The preview centers the row on the same point the corner placement gives
    assert.equal(box.style.right, "68px", "opening the editor does not move the row");
    assert.equal(box.style.transform, "translate(50%, 50%)");
    const x = ed.querySelector("input[name=nX]");
    x.value = "100";
    x.dispatchEvent(new w.Event("input", { bubbles: true }));
    assert.equal(box.style.right, "100px");
    ed.querySelector("a[name=nDefault]").click();
    assert.equal(box.style.right, "20px", "back to the default, clear of TS's markers");
    assert.ok(!box.classList.contains("st-nav-custom"));
});

test("TS's last-read button: themed icon at the arrows' size, and Reverse keeps it outermost", async () => {
    const w = await load();
    const vars = w.document.getElementById("sc-theme-vars").textContent;
    assert.match(vars, /--sc-icon-navLastRead:url\("data:image\/svg\+xml,<svg /);
    // TS's own meaning, "new", as a pill with the letters masked out; the
    // mask reference's # is escaped inside the data URI
    assert.match(vars, /--sc-icon-navLastRead:[^;]*>new<\/text>/);
    assert.match(vars, /--sc-icon-navLastRead:[^;]*mask='url\(%23m\)'/);
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    const icons = fs.readFileSync(path.join(root, "src", "css", "Icons.css"), "utf8");
    const rule = icons.slice(icons.indexOf("#scroll-buttons a#nav-to-new::before")).split("}")[0];
    assert.doesNotMatch(rule, /width|height/, "inherits the arrows' 32px box");
    assert.match(rule, /var\(--sc-icon-navLastRead\)/);
    // TS's inline mouseover opacity is overridden so the ::before fade shows
    const anchor = icons.slice(icons.indexOf("#scroll-buttons a#nav-to-new {")).split("}")[0];
    assert.match(anchor, /opacity:\s*1 !important/);
    const general = fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
    assert.match(general, /#scroll-buttons\.st-nav-reversed > a#nav-to-new \{\s*order: 2;/);
});
