"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load } = require("./harness");

// The menu site watch.js builds inside a header board link on hover
function addWatchMenu(w, items) {
    const d = w.document;
    const link = d.querySelector(".boardlist a") || d.querySelector("a");
    const menu = d.createElement("div");
    menu.className = "boardlist top cb-menu watch-menu";
    menu.setAttribute("data-board", "hlgg");
    menu.style.cssText = "top: 30.5px; left: 2px; right: auto; font-style: normal;";
    menu.innerHTML = items.map(t => '<a href="/hlgg/res/' + t + '.html" data-thread="' + t + '" class="cb-menuitem"><span>#' + t + '</span><span class="cb-uri watch-remove">(3)</span></a>').join("");
    link.appendChild(menu);
    return menu;
}

const css = () => {
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    return fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
};

test("thread watcher: the hover menu drops down as a themed panel", async () => {
    const all = css();
    const rule = all.slice(all.indexOf(":root .boardlist.cb-menu.watch-menu,")).split("}")[0];
    assert.match(rule, /position:\s*absolute !important/, "out of the header's text flow");
    assert.match(rule, /top:\s*calc\(100% - 8px\) !important/);
    assert.match(rule, /border-top:\s*8px solid transparent !important/, "a band the mouse crosses without leaving the board link");
    assert.match(rule, /background-clip:\s*padding-box !important/);
    assert.match(rule, /background:\s*rgb\(var\(--sc-mainColor-rgb\)\) !important/, "not the header's background");
    assert.match(rule, /padding:\s*4px 0 !important/, "not the header's padding");
    assert.match(rule, /max-height:\s*60vh/);
    assert.match(rule, /overflow-y:\s*auto/);
    assert.match(all, /:root\.header-gradient \.boardlist\.cb-menu\.watch-menu \{/, "beats the header gradient rule too");
});

test("thread watcher: rows and the empty state", async () => {
    const all = css();
    assert.match(all, /\.boardlist \.watch-menu a\.cb-menuitem \{\s*display:\s*flex;/);
    assert.match(all, /\.boardlist \.watch-menu:empty::before \{\s*content:\s*'No watched threads';/);
    const w = await load();
    const menu = addWatchMenu(w, ["337342", "8429615"]);
    assert.equal(menu.querySelectorAll("a.cb-menuitem").length, 2);
    assert.equal(w.document.querySelectorAll("#StyleTowerLink").length, w.document.querySelectorAll(".boardlist:not(.watch-menu)").length, "no StyleTower link added to the menu");
});

const WATCH = JSON.stringify({
    hlgg: { threads: { "100": 1000, "555": 3000 }, slugs: { "100": "/hlgg/res/100.html", "555": "/hlgg/res/555.html" } },
    vt: { threads: { "77": 2000 }, slugs: {} }
});

function watchSetup(data) {
    return w => { if (data !== undefined) w.localStorage.setItem("watch_js", data); };
}

test("Watched button: added to the header with the count of watched threads", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await new Promise(r => setTimeout(r, 30));
    const btn = w.document.getElementById("st-watch-btn");
    assert.ok(btn, "button in the header");
    assert.ok(btn.closest(".boardlist"));
    assert.equal(btn.title, "Watched Threads");
    assert.equal(btn.querySelector(".st-watch-count").textContent, "3");
    assert.ok(btn.classList.contains("st-watch-some"));
});

test("Watched button: no threads, no count", async () => {
    const w = await load({ setup: watchSetup(JSON.stringify({ hlgg: { threads: {}, slugs: { "1": "/hlgg/res/1.html" } } })) });
    await new Promise(r => setTimeout(r, 30));
    const btn = w.document.getElementById("st-watch-btn");
    assert.equal(btn.querySelector(".st-watch-count").textContent, "");
    btn.click();
    const panel = w.document.getElementById("st-watch-panel");
    assert.match(panel.textContent, /No watched threads/);
});

test("Watched panel: lists the threads newest first with links, and closes", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    const panel = d.getElementById("st-watch-panel");
    assert.ok(panel, "opens on click");
    const links = [...panel.querySelectorAll("a.st-watch-link")];
    assert.deepEqual(links.map(a => a.getAttribute("href")), ["/hlgg/res/555.html", "/vt/res/77.html", "/hlgg/res/100.html"], "newest first; a missing slug falls back to the thread URL");
    assert.match(links[1].textContent, /\/vt\/\s*77/);
    d.body.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    assert.equal(d.getElementById("st-watch-panel"), null, "an outside click closes it");
    d.getElementById("st-watch-btn").click();
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    assert.equal(d.getElementById("st-watch-panel"), null, "Escape closes it");
});

test("Watched panel: removing a thread updates storage, the list and the count", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    d.querySelector("#st-watch-panel .st-watch-remove[data-board='vt'][data-id='77']").click();
    await new Promise(r => setTimeout(r, 10));
    const data = JSON.parse(w.localStorage.getItem("watch_js"));
    assert.deepEqual(Object.keys(data.vt.threads), []);
    assert.deepEqual(Object.keys(data.hlgg.threads).sort(), ["100", "555"], "the others are kept");
    assert.equal(d.querySelectorAll("#st-watch-panel .st-watch-row").length, 2);
    assert.equal(d.querySelector("#st-watch-btn .st-watch-count").textContent, "2");
});

test("Watched panel: the current thread is removed through the site's own link", async () => {
    const w = await load({ setup: watchSetup(JSON.stringify({ hlgg: { threads: { "100": 1 }, slugs: {} } })) });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    const { $SS } = w.__ST;
    assert.equal($SS.getThreadId(), "100", "the fixture is thread 100");
    const site = d.createElement("div");
    site.id = "watch-thread";
    site.innerHTML = '<a class="unimportant" href="javascript:void(0)">Stop watching this thread</a>';
    let clicked = 0;
    site.firstChild.addEventListener("click", () => {
        clicked++;
        w.localStorage.setItem("watch_js", JSON.stringify({ hlgg: { threads: {}, slugs: {} } }));
        site.firstChild.textContent = "Watch this thread";
    });
    d.body.prepend(site);
    d.getElementById("st-watch-btn").click();
    assert.ok(d.querySelector("#st-watch-panel .st-watch-current"), "the current thread is marked");
    d.querySelector("#st-watch-panel .st-watch-remove").click();
    await new Promise(r => setTimeout(r, 10));
    assert.equal(clicked, 1, "the site's link did the unwatching");
    assert.equal(d.querySelector("#st-watch-btn .st-watch-count").textContent, "");
});

test("Watched button: follows watching from another tab", async () => {
    const w = await load({ setup: watchSetup(JSON.stringify({})) });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    w.localStorage.setItem("watch_js", WATCH);
    w.dispatchEvent(new w.StorageEvent("storage", { key: "watch_js" }));
    assert.equal(d.querySelector("#st-watch-btn .st-watch-count").textContent, "3");
});
