"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load, sleep } = require("./harness");

// What shows: our Auto Scroll hides the site's checkbox and label text
// (display: none) rather than removing them
const text = el => {
    const c = el.cloneNode(true);
    c.querySelectorAll("[style*='display: none']").forEach(n => n.remove());
    return c.textContent.replace(/\s+/g, " ").trim();
};

// The footer as the live site, auto-reload.js and TS build it: bracketed
// links (the catalog's text is bracketed too now), [Update], the site's
// auto-scroll checkbox and auto-reload's Auto checkbox with its countdown
function liveFooter(w) {
    const d = w.document;
    d.getElementById("thread-links").innerHTML =
        '<a id="thread-return" href="/hlgg/index.html">[Return]</a> <a id="thread-top" href="#top">[Go to top]</a> <a id="thread-catalog" href="/hlgg/catalog.html">[Catalog]</a>';
    d.getElementById("updater").innerHTML =
        '<a href="#" id="update_thread" style="padding-left:10px">[Update]</a> (<input type="checkbox" class="auto-scroll"> Scroll to New posts) (<input type="checkbox" id="auto_update_status" checked> Auto) <span id="update_secs">5</span>';
}

test("thread footer: links and Update become pills without brackets", async () => {
    const w = await load({ setup: liveFooter });
    await sleep(30);
    const d = w.document;
    const links = [...d.querySelectorAll("#thread-links > a")];
    assert.deepEqual(links.map(text), ["Return", "Go to top", "Catalog"], "no [[Catalog]] or [Return]");
    links.forEach(a => assert.ok(a.classList.contains("st-pill"), a.id));
    const up = d.getElementById("update_thread");
    assert.equal(text(up), "Update");
    assert.ok(up.classList.contains("st-pill"));
    assert.doesNotMatch(text(d.getElementById("updater")), /[[\]()]/, "no brackets or parentheses left");
});

test("thread footer: each checkbox and its text share one clickable pill", async () => {
    const w = await load({ setup: liveFooter, storage: { "Auto Scroll": false } });
    await sleep(30);
    const d = w.document;
    const labels = [...d.querySelectorAll("#updater > label.st-pill-check")];
    assert.deepEqual(labels.map(text), ["Scroll to New posts", "Auto"]);
    const auto = d.getElementById("auto_update_status");
    assert.equal(auto.parentNode, labels[1], "the site's checkbox keeps its id inside the pill");
    assert.ok(auto.checked);
    const secs = d.getElementById("update_secs");
    assert.equal(secs.parentNode.id, "updater", "the countdown stays its own element after the pills");
    assert.equal(text(secs), "5");
});

test("thread footer: our Auto Scroll checkbox lands in a pill too", async () => {
    const w = await load({ setup: liveFooter, storage: { "Auto Scroll": true } });
    await sleep(80);
    const d = w.document;
    const mine = d.querySelector("#updater input.auto-scroll-claude");
    assert.ok(mine);
    const pill = mine.closest("label.st-pill-check");
    assert.ok(pill, "wrapped in a label pill");
    assert.equal(text(pill), "Auto Scroll", "the hidden site label and the closing parenthesis are gone");
    assert.doesNotMatch(text(d.getElementById("updater")), /[[\]()]/);
});

test("thread footer: links TS adds later and a rebuilt updater are pilled as well", async () => {
    const w = await load({ setup: liveFooter, storage: { "Auto Scroll": false } });
    await sleep(30);
    const d = w.document;
    const t = d.createElement("a");
    t.className = "threading-new";
    t.textContent = "[Thread New Posts]";
    d.getElementById("thread-links").appendChild(t);
    await sleep(30);
    assert.ok(t.classList.contains("st-pill"));
    assert.equal(text(t), "Thread New Posts");

    const old = d.getElementById("updater");
    const fresh = d.createElement("span");
    fresh.id = "updater";
    fresh.innerHTML = '[<a href="#" id="update_thread">Update</a>] (<input type="checkbox" id="auto_update_status"> Auto) <span id="update_secs"></span>';
    old.parentNode.replaceChild(fresh, old);
    await sleep(30);
    assert.ok(d.getElementById("update_thread").classList.contains("st-pill"));
    assert.deepEqual([...fresh.querySelectorAll("label.st-pill-check")].map(text), ["Auto"]);
    assert.doesNotMatch(text(fresh), /[[\]()]/);
});

test("thread footer: the countdown ticking does not re-run the pass", async () => {
    const w = await load({ setup: liveFooter, storage: { "Auto Scroll": false } });
    await sleep(30);
    const d = w.document;
    const { $SS } = w.__ST;
    let runs = 0;
    const orig = $SS.pillThreadFooter;
    $SS.pillThreadFooter = function () { runs++; return orig.apply(this, arguments); };
    const secs = d.getElementById("update_secs");
    for (let i = 4; i > 0; i--) secs.textContent = String(i);
    await sleep(30);
    assert.equal(runs, 0);
});

test("thread footer: the pills are themed and the catalog link is not bracketed by CSS", async () => {
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    const css = fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
    assert.doesNotMatch(css, /#thread-catalog::(before|after)/, "the site brackets it now; ours made [[Catalog]]");
    const pill = css.slice(css.indexOf("#thread-interactions .st-pill,")).split("}")[0];
    assert.match(pill, /border-radius:\s*12px/);
    assert.match(pill, /background:\s*var\(--sc-mainColor\)/);
    assert.match(pill, /border:\s*1px solid color-mix\(in srgb, var\(--sc-linkColor\) 30%, transparent\)/, "an outline that differs from the reply color");
    assert.match(css, /#thread-interactions #thread_stats \{\s*line-height:\s*24px;/, "stats centered on the pill row");
});

test("top banner: [Return] [Go to bottom] become the same pills", async () => {
    const w = await load({ storage: { "Auto Scroll": false } });
    await sleep(30);
    const links = [...w.document.querySelectorAll("div.banner > a")];
    assert.deepEqual(links.map(text), ["Return", "Go to bottom"]);
    links.forEach(a => assert.ok(a.classList.contains("st-pill")));
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    const css = fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
    assert.match(css, /#thread-interactions \.st-pill,\s*div\.banner > a\.st-pill \{/, "shares the footer pill's look");
});
