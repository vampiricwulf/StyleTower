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

test("Clear Scroll Markers: an added option, on by default", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    assert.equal($SS.conf["Clear Scroll Markers"], true);
    $SS.options.show();
    const input = w.document.querySelector("#oneechan-options input[name='Clear Scroll Markers']");
    assert.ok(input, "listed in the options");
    assert.equal(input.closest(".option").getAttribute("data-tower-status"), "added");
});

test("Clear Scroll Markers: engages only with overlay scrollbars", async () => {
    const w = await load();
    assert.ok(!withScrollbars(w, false).contains("st-clear-markers"), "a classic scrollbar takes its own width; markers stay");
    assert.ok(withScrollbars(w, true).contains("st-clear-markers"));
});

test("Clear Scroll Markers: turning it off leaves TS's markers at the edge", async () => {
    const w = await load({ storage: { "Clear Scroll Markers": false } });
    assert.ok(!withScrollbars(w, true).contains("st-clear-markers"));
});

test("Clear Scroll Markers: the scrollbar probe measures a box forced to scroll", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    delete $SS._overlayScrollbars;
    assert.equal($SS.overlayScrollbars(), false, "no layout: treated as a classic scrollbar");
    assert.equal(w.document.querySelectorAll("div[style*='overflow:scroll'], div[style*='overflow: scroll']").length, 0, "the probe is removed");
});

test("Clear Scroll Markers: markers move in past the scrollbar and the default row clears them", async () => {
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

test("Clear Scroll Markers: without TS on the page the site's row is left alone", async () => {
    const w = await load();
    withScrollbars(w, true);
    w.__ST.$SS.applyNavButtons();
    assert.equal(w.document.getElementById("scroll-buttons").style.right, "20px");
});

test("Clear Scroll Markers: a stored position still wins", async () => {
    const w = await load({ storage: { "Nav Buttons": JSON.stringify({ scale: 100, x: 154, y: 731, gap: 50, reverse: false, anchor: "center" }) } });
    const box = addTS(w);
    withScrollbars(w, true);
    await sleep(30);
    assert.equal(box.style.right, "154px");
});
