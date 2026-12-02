"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load, sleep } = require("./harness");

// jsdom has no layout, so the scrollbar probe reads as a classic scrollbar;
// these tests set the measured result and re-run the class pass
function withScrollbars(w, overlay) {
    const { $SS } = w.__ST;
    $SS._overlayScrollbars = overlay;
    $SS.classes.init();
    return w.document.documentElement.classList;
}

// Holotower TS's marker rail, and its last-read button with its 16px shift
function addTS(w) {
    const d = w.document;
    const rail = d.createElement("div");
    rail.id = "you-scroll-rail";
    rail.innerHTML = '<div class="you-marker" style="--top: 40; --height: 1"><div class="you-hover-marker"></div></div>';
    d.body.appendChild(rail);
    const box = d.getElementById("scroll-buttons");
    box.style.right = "4px";
    const a = d.createElement("a");
    a.id = "nav-to-new";
    box.appendChild(a);
    return box;
}

test("Scroll Markers: one added dropdown, Clear of Scrollbar by default", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    assert.equal($SS.conf["Scroll Markers"], 2);
    $SS.options.show();
    const d = w.document;
    const sel = d.querySelector("#oneechan-options select[name='Scroll Markers']");
    assert.ok(sel, "listed in the options");
    assert.deepEqual([...sel.options].map(o => o.textContent.trim()), ["Window Edge", "Clear of Scrollbar", "On Sidebar"]);
    assert.equal(sel.closest(".option").getAttribute("data-tower-status"), "added");
    assert.ok(!d.querySelector("#oneechan-options [name='Clear Scroll Markers'], #oneechan-options [name='Scroll Markers on Sidebar']"), "the two checkboxes are gone");
});

for (const [old, want] of [
    [{ "Clear Scroll Markers": false }, 1],
    [{ "Clear Scroll Markers": true }, 2],
    [{ "Scroll Markers on Sidebar": false, "Clear Scroll Markers": true }, 2],
    [{ "Scroll Markers on Sidebar": true, "Clear Scroll Markers": false }, 3],
    [{ "Scroll Markers on Sidebar": true }, 3]
]) test("Scroll Markers: the old checkboxes " + JSON.stringify(old) + " become " + want + " once", async () => {
    const w = await load({ storage: old });
    const { $SS } = w.__ST;
    assert.equal($SS.conf["Scroll Markers"], want);
    assert.equal($SS.Config.get("Scroll Markers"), want, "saved");
    assert.equal($SS.Config.get("Clear Scroll Markers"), undefined, "old keys removed");
    assert.equal($SS.Config.get("Scroll Markers on Sidebar"), undefined);
});

test("Scroll Markers: a saved dropdown value is not overwritten by stale checkboxes", async () => {
    const w = await load({ storage: { "Scroll Markers": 1, "Scroll Markers on Sidebar": true } });
    assert.equal(w.__ST.$SS.conf["Scroll Markers"], 1);
});

test("Scroll Markers, Clear of Scrollbar: engages only with overlay scrollbars", async () => {
    const w = await load();
    assert.ok(!withScrollbars(w, false).contains("st-clear-markers"), "a classic scrollbar takes its own width; markers stay");
    assert.ok(withScrollbars(w, true).contains("st-clear-markers"));
});

test("Scroll Markers: Window Edge leaves TS's markers at the edge", async () => {
    const w = await load({ storage: { "Scroll Markers": 1 } });
    assert.ok(!withScrollbars(w, true).contains("st-clear-markers"));
});

test("Scroll Markers, Clear of Scrollbar: the scrollbar probe measures a box forced to scroll", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    delete $SS._overlayScrollbars;
    assert.equal($SS.overlayScrollbars(), false, "no layout: treated as a classic scrollbar");
    assert.equal(w.document.querySelectorAll("div[style*='overflow:scroll'], div[style*='overflow: scroll']").length, 0, "the probe is removed");
});

test("Scroll Markers, Clear of Scrollbar: markers move in past the scrollbar and the default row clears them", async () => {
    const w = await load();
    const box = addTS(w);
    withScrollbars(w, true);
    w.__ST.$SS.applyNavButtons();
    await sleep(30);
    assert.equal(box.style.right, "36px", "16px in plus the markers' 20px hover area");
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    const css = fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
    assert.match(css, /:root\.st-clear-markers #you-scroll-rail \.you-marker \{\s*right:\s*16px;/);
});

test("Scroll Markers, Clear of Scrollbar: without TS on the page the site's row is left alone", async () => {
    const w = await load();
    withScrollbars(w, true);
    w.__ST.$SS.applyNavButtons();
    assert.equal(w.document.getElementById("scroll-buttons").style.right, "20px");
});

test("Scroll Markers, Clear of Scrollbar: a stored position still wins", async () => {
    const w = await load({ storage: { "Nav Buttons": JSON.stringify({ scale: 100, x: 154, y: 731, gap: 50, reverse: false, anchor: "center" }) } });
    const box = addTS(w);
    withScrollbars(w, true);
    await sleep(30);
    assert.equal(box.style.right, "154px");
});

const CSS = () => {
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    return fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
};

test("scroll markers: mapped between the fixed header and the window's bottom", () => {
    const css = CSS();
    const rule = css.slice(css.indexOf(":root #you-scroll-rail .you-marker {")).split("}")[0];
    assert.match(rule, /top:\s*calc\(var\(--header-height, 0px\) \+ 4px \+ var\(--top\) \* \(100vh - var\(--header-height, 0px\) - 12px\) \/ 100\)/);
    assert.match(rule, /height:\s*calc\(var\(--height\) \* \(100vh - var\(--header-height, 0px\) - 12px\) \/ 100\)/);
});

test("Scroll Markers, On Sidebar: only with a right or left full sidebar, and it replaces Clear Scroll Markers", async () => {
    for (const [pos, mini, want] of [[1, false, true], [2, false, true], [3, false, false], [1, true, false]]) {
        const w = await load({ storage: { "Scroll Markers": 3, "Sidebar Position": pos, "Minimal Sidebar": mini } });
        const cl = withScrollbars(w, true);
        assert.equal(cl.contains("st-sidebar-markers"), want, "position " + pos + " mini " + mini);
        assert.equal(cl.contains("st-clear-markers"), !want);
    }
    const css = CSS();
    assert.match(css, /:root\.st-sidebar-markers\.right-sidebar #you-scroll-rail \.you-marker \{\s*right: auto;\s*left: calc\(100% - 300px\);\s*transform-origin: left center;/);
    assert.match(css, /:root\.st-sidebar-markers\.left-sidebar #you-scroll-rail \.you-marker \{\s*right: calc\(100% - 300px\);/);
});

test("Scroll Markers, On Sidebar: the nav row keeps the site's spot", async () => {
    const w = await load({ storage: { "Scroll Markers": 3, "Sidebar Position": 1 } });
    const box = addTS(w);
    withScrollbars(w, true);
    w.__ST.$SS.applyNavButtons();
    assert.equal(box.style.right, "20px");
});

async function hover(w, x, y) {
    w.document.dispatchEvent(new w.MouseEvent("mousemove", { clientX: x, clientY: y }));
    await sleep(60);
}

test("Magnify Scroll Markers: added option, on by default", async () => {
    const w = await load();
    assert.equal(w.__ST.$SS.conf["Magnify Scroll Markers"], true);
});

test("Magnify Scroll Markers: the nearest marker grows most, far ones not at all, and leaving resets", async () => {
    const w = await load();
    const d = w.document;
    addTS(w);
    const rail = d.getElementById("you-scroll-rail");
    rail.insertAdjacentHTML("beforeend", '<div class="you-marker" style="--top: 90; --height: 1"></div>');
    const [near, far] = rail.children;
    const { $SS } = w.__ST;
    $SS._markerX = 1000;
    const H = w.innerHeight, span = H - 12;
    const y = 4 + 40 * span / 100;
    await hover(w, 1000, y);
    const s = m => (m.style.transform.match(/scale\(([\d.]+),([\d.]+)\)/) || []).slice(1).map(Number);
    assert.deepEqual(s(near), [2.6, 1.8], "right on it: full size");
    assert.equal(far.style.transform, "", "out of reach");
    await hover(w, 1050, y);
    const [sx] = s(near);
    assert.ok(sx > 1 && sx < 2.6, "grows gradually: " + sx);
    await hover(w, 500, y);
    assert.equal(near.style.transform, "", "away from the rail: back to normal");
});

test("Magnify Scroll Markers: turning it off leaves the markers alone", async () => {
    const w = await load({ storage: { "Magnify Scroll Markers": false } });
    addTS(w);
    w.__ST.$SS._markerX = 1000;
    await hover(w, 1000, 4 + 40 * (w.innerHeight - 12) / 100);
    assert.equal(w.document.querySelector(".you-marker").style.transform, "");
});

test("Scroll Markers: importing a v1.0.35-36 export maps the old checkboxes", async () => {
    for (const [old, want] of [[{ "Scroll Markers on Sidebar": true }, 3], [{ "Clear Scroll Markers": false }, 1], [{ "Clear Scroll Markers": true, "Scroll Markers on Sidebar": false }, 2], [{ "Scroll Markers": 1, "Scroll Markers on Sidebar": true }, 1]]) {
        const w = await load({ storage: { "Scroll Markers": 2 } });
        const { $SS } = w.__ST;
        $SS.options.importSettings(old);
        assert.equal($SS.Config.get("Scroll Markers"), want, JSON.stringify(old));
        assert.equal($SS.Config.get("Clear Scroll Markers"), undefined);
        assert.equal($SS.Config.get("Scroll Markers on Sidebar"), undefined);
    }
});
