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

// The site's thread JSON (vichan API) for the watched threads, served to fetch
function threadApi(threads) {
    return w => {
        w.__fetched = [];
        w.fetch = url => {
            w.__fetched.push(url);
            const m = /^\/(\w+)\/res\/(\d+)\.json$/.exec(url);
            const t = m && threads[m[1] + "/" + m[2]];
            if (t === 404 || !t) return Promise.resolve({ ok: false, status: 404 });
            return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(t) });
        };
    };
}
const sec = ms => Math.floor(ms / 1000);

test("Watched panel: shows new posts since each thread was last seen, with title, replies and 404s", async () => {
    const now = Date.now();
    const watch = JSON.stringify({ hlgg: { threads: { "100": now - 3600e3, "555": now - 60e3, "9": now - 10e3 }, slugs: {} } });
    const api = {
        "hlgg/100": { posts: [
            { no: 100, time: sec(now - 7200e3), sub: "", com: "Pekora <br>thread &amp; more" },
            { no: 101, time: sec(now - 1800e3) }, { no: 102, time: sec(now - 600e3) }, { no: 103, time: sec(now - 300e3) }] },
        "hlgg/555": { posts: [{ no: 555, time: sec(now - 7200e3), sub: "<b>Fubuki</b> general" }, { no: 556, time: sec(now - 7000e3) }] },
        "hlgg/9": 404
    };
    const w = await load({ setup: w => { watchSetup(watch)(w); threadApi(api)(w); } });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 40));
    let rows = [...d.querySelectorAll("#st-watch-panel .st-watch-row")];
    assert.equal(rows.length, 3);
    const row = id => rows.find(r => r.querySelector(".st-watch-remove").getAttribute("data-id") === id);
    assert.deepEqual(rows.map(r => r.getAttribute("data-key")), ["hlgg/9", "hlgg/555", "hlgg/100"], "the open panel keeps its order while checks come in");
    assert.equal(row("100").querySelector(".st-watch-new-count").textContent, "3 new");
    assert.ok(row("100").classList.contains("st-watch-fresh"));
    assert.match(row("100").querySelector(".st-watch-title").textContent, /^Pekora thread & more$/, "comment text without markup");
    assert.match(row("100").querySelector(".st-watch-meta").textContent, /^3 replies · 5m ago$/);
    assert.equal(row("555").querySelector(".st-watch-new-count"), null, "nothing new");
    assert.equal(row("555").querySelector(".st-watch-title").textContent, "Fubuki general", "subject, markup stripped");
    assert.equal(row("555").querySelector(".st-watch-title b"), null);
    assert.ok(row("9").classList.contains("st-watch-dead"));
    assert.equal(row("9").querySelector(".st-watch-state").textContent, "404");
    assert.deepEqual(w.__fetched.sort(), ["/hlgg/res/100.json", "/hlgg/res/555.json", "/hlgg/res/9.json"]);

    // Reopened soon after: no refetch, and new posts come first now
    d.getElementById("st-watch-btn").click();
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 20));
    assert.equal(w.__fetched.length, 3, "cached for 30 seconds");
    rows = [...d.querySelectorAll("#st-watch-panel .st-watch-row")];
    assert.equal(rows[0].getAttribute("data-key"), "hlgg/100", "a thread with new posts comes first");
    assert.equal(d.querySelector("#st-watch-btn .st-watch-new").textContent, "+3", "the button counts from the checked threads");
});

test("Watched panel: a thread seen again since starts its count over", async () => {
    const now = Date.now();
    const api = { "hlgg/100": { posts: [{ no: 100, time: sec(now - 7200e3) }, { no: 101, time: sec(now - 600e3) }] } };
    const w = await load({ setup: w => { watchSetup(JSON.stringify({ hlgg: { threads: { "100": now - 3600e3 }, slugs: {} } }))(w); threadApi(api)(w); } });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 30));
    assert.equal(d.querySelector("#st-watch-panel .st-watch-new-count").textContent, "1 new");
    d.getElementById("st-watch-btn").click();
    w.localStorage.setItem("watch_js", JSON.stringify({ hlgg: { threads: { "100": now }, slugs: {} } }));
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 30));
    assert.equal(d.querySelector("#st-watch-panel .st-watch-new-count"), null);
    assert.equal(w.__fetched.length, 2);
});

test("Watched button: shows the site's new-post total from the board link", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    const link = d.createElement("a");
    link.setAttribute("data-board", "hlgg");
    link.href = "/hlgg/";
    link.textContent = "/hlgg/ (4)";
    // The site's hover menu inside the link must not count
    link.innerHTML += '<div class="cb-menu watch-menu"><a class="cb-menuitem"><span>#1</span><span class="watch-remove">(9)</span></a></div>';
    d.querySelector(".boardlist").appendChild(link);
    const { $SS } = w.__ST;
    $SS.refreshWatchButton();
    const btn = d.getElementById("st-watch-btn");
    assert.equal(btn.querySelector(".st-watch-new").textContent, "+4");
    assert.ok(btn.classList.contains("st-watch-has-new"));
    assert.match(btn.title, /4 new posts/);
    link.firstChild.nodeValue = "/hlgg/";
    $SS.refreshWatchButton();
    assert.equal(btn.querySelector(".st-watch-new").textContent, "");
});

test("Watched panel: without fetch it still lists the threads", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await new Promise(r => setTimeout(r, 30));
    delete w.fetch;
    w.document.getElementById("st-watch-btn").click();
    assert.equal(w.document.querySelectorAll("#st-watch-panel .st-watch-row").length, 3);
});

async function deadSetup(storage) {
    const now = Date.now();
    const watch = JSON.stringify({ hlgg: { threads: { "100": now - 60e3, "9": now - 60e3, "8": now - 60e3 }, slugs: {} } });
    const api = { "hlgg/100": { posts: [{ no: 100, time: sec(now - 7200e3), sub: "alive" }] }, "hlgg/9": 404, "hlgg/8": 404 };
    const w = await load({ storage, setup: w => { watchSetup(watch)(w); threadApi(api)(w); } });
    await new Promise(r => setTimeout(r, 30));
    return w;
}
const watchedIds = w => Object.keys(JSON.parse(w.localStorage.getItem("watch_js")).hlgg.threads).sort();

test("Auto-Purge 404 Threads: an added option, Off by default", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    assert.equal($SS.conf["Auto-Purge 404 Threads"], 1);
    $SS.options.show();
    const sel = w.document.querySelector("#oneechan-options select[name='Auto-Purge 404 Threads']");
    assert.deepEqual([...sel.options].map(o => o.textContent.trim()), ["Off", "When Found", "In the Background"]);
    assert.equal(sel.closest(".option").getAttribute("data-tower-status"), "added");
});

test("Watched panel: Purge 404s removes the gone threads and keeps the rest", async () => {
    const w = await deadSetup();
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 40));
    const purge = d.querySelector("#st-watch-panel .st-watch-purge");
    assert.ok(purge, "offered once 404s are found");
    assert.equal(purge.textContent, "Purge 404s (2)");
    assert.deepEqual(watchedIds(w), ["100", "8", "9"], "Off: nothing goes by itself");
    purge.click();
    assert.deepEqual(watchedIds(w), ["100"]);
    assert.equal(d.querySelectorAll("#st-watch-panel .st-watch-row").length, 1);
    assert.equal(d.querySelector("#st-watch-panel .st-watch-purge"), null, "no 404s left, no button");
    assert.equal(d.querySelector("#st-watch-btn .st-watch-count").textContent, "1");
});

test("Auto-Purge 404 Threads, When Found: the panel's check removes them with a notice", async () => {
    const w = await deadSetup({ "Auto-Purge 404 Threads": 2 });
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 60));
    assert.deepEqual(watchedIds(w), ["100"]);
    const notes = [...d.querySelectorAll(".styletower-notification-text")].map(n => n.textContent);
    assert.ok(notes.some(t => /Removed 2 404'd threads/.test(t)), JSON.stringify(notes));
});

test("Auto-Purge 404 Threads, In the Background: one tab checks every 10 minutes", async () => {
    const w = await deadSetup({ "Auto-Purge 404 Threads": 3 });
    const { $SS } = w.__ST;
    assert.equal($SS.watchBackgroundTick(), true, "checks");
    await new Promise(r => setTimeout(r, 60));
    assert.deepEqual(watchedIds(w), ["100"], "purged without opening the panel");
    assert.equal($SS.watchBackgroundTick(), false, "not again within 10 minutes (another tab's stamp counts too)");
    w.localStorage.setItem("StyleTower.watchCheckedAt", String(Date.now() - 11 * 60e3));
    assert.equal($SS.watchBackgroundTick(), true);
    $SS.conf["Auto-Purge 404 Threads"] = 2;
    w.localStorage.removeItem("StyleTower.watchCheckedAt");
    assert.equal($SS.watchBackgroundTick(), false, "only in the background mode");
});

test("Watched button: a board-watched board's new-thread count is not counted as posts", async () => {
    const w = await load({ setup: watchSetup(JSON.stringify({ hlgg: { watched: 123, threads: { "1": 5 }, slugs: {} }, vt: { threads: { "2": 5 }, slugs: {} } })) });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    for (const [b, n] of [["hlgg", 7], ["vt", 2]]) {
        const a = d.createElement("a");
        a.setAttribute("data-board", b);
        a.textContent = "/" + b + "/ (" + n + ")";
        d.querySelector(".boardlist").appendChild(a);
    }
    w.__ST.$SS.refreshWatchButton();
    assert.equal(d.querySelector("#st-watch-btn .st-watch-new").textContent, "+2");
});

test("Watched button: unwatching from the panel drops that thread's new posts from the total", async () => {
    const now = Date.now();
    const watch = JSON.stringify({ hlgg: { threads: { "100": now - 3600e3, "555": now - 3600e3 }, slugs: {} } });
    const api = { "hlgg/100": { posts: [{ no: 100, time: sec(now - 7200e3) }, { no: 101, time: sec(now - 60e3) }, { no: 102, time: sec(now - 30e3) }] },
        "hlgg/555": { posts: [{ no: 555, time: sec(now - 7200e3) }] } };
    const w = await load({ setup: w => { watchSetup(watch)(w); threadApi(api)(w); } });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    // The site's stale link total, as watch.js leaves it after an unwatch
    const a = d.createElement("a");
    a.setAttribute("data-board", "hlgg");
    a.textContent = "/hlgg/ (2)";
    d.querySelector(".boardlist").appendChild(a);
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 40));
    assert.equal(d.querySelector("#st-watch-btn .st-watch-new").textContent, "+2");
    d.querySelector("#st-watch-panel .st-watch-remove[data-id='100']").click();
    await new Promise(r => setTimeout(r, 10));
    assert.equal(d.querySelector("#st-watch-btn .st-watch-new").textContent, "", "the site still says (2); the panel knows better");
});

test("Watched panel: anchored by its right edge under the button", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await new Promise(r => setTimeout(r, 30));
    w.document.getElementById("st-watch-btn").click();
    const panel = w.document.getElementById("st-watch-panel");
    assert.equal(panel.style.left, "auto");
    assert.match(panel.style.right, /^\d+px$/);
});

test("Auto-Purge: a thread the site puts back goes again quietly, and one on this page is left alone", async () => {
    const w = await deadSetup({ "Auto-Purge 404 Threads": 2 });
    const d = w.document;
    const { $SS } = w.__ST;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 60));
    assert.deepEqual(watchedIds(w), ["100"]);
    const count = () => [...d.querySelectorAll(".styletower-notification-text")].filter(n => /Removed/.test(n.textContent)).length;
    assert.equal(count(), 1);
    // The site's check_scroll writes thread 9 back
    const data = JSON.parse(w.localStorage.getItem("watch_js"));
    data.hlgg.threads["9"] = Date.now();
    w.localStorage.setItem("watch_js", JSON.stringify(data));
    $SS._watchStatus["hlgg/9"] = { dead: true, at: Date.now(), since: data.hlgg.threads["9"] };
    $SS.watchChecked();
    assert.deepEqual(watchedIds(w), ["100"], "removed again");
    assert.equal(count(), 1, "without another notice");
    // A dead thread shown on this page (the fixture is thread 100) stays for auto-purge
    $SS._watchStatus["hlgg/100"] = { dead: true, at: Date.now(), since: JSON.parse(w.localStorage.getItem("watch_js")).hlgg.threads["100"] };
    $SS.watchChecked();
    assert.deepEqual(watchedIds(w), ["100"], "the page would only re-add it");
});

test("Watched button: the panel's counts give way to the site's after a minute", async () => {
    const now = Date.now();
    const watch = JSON.stringify({ hlgg: { threads: { "100": now - 60e3 }, slugs: {} } });
    const api = { "hlgg/100": { posts: [{ no: 100, time: sec(now - 7200e3) }] } };
    const w = await load({ setup: w => { watchSetup(watch)(w); threadApi(api)(w); } });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    const { $SS } = w.__ST;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 30));
    d.getElementById("st-watch-btn").click();
    const a = d.createElement("a");
    a.setAttribute("data-board", "hlgg");
    a.textContent = "/hlgg/ (5)";
    d.querySelector(".boardlist").appendChild(a);
    $SS.refreshWatchButton();
    assert.equal(d.querySelector("#st-watch-btn .st-watch-new").textContent, "", "just checked: its own count");
    $SS._watchStatus["hlgg/100"].at = Date.now() - 2 * 60e3;
    $SS.refreshWatchButton();
    assert.equal(d.querySelector("#st-watch-btn .st-watch-new").textContent, "+5", "later: the site's polling");
});

test("Watched panel: a 404'd row keeps its title and tooltip", async () => {
    const now = Date.now();
    const watch = JSON.stringify({ hlgg: { threads: { "555": now - 60e3 }, slugs: {} } });
    const api = { "hlgg/555": { posts: [{ no: 555, time: sec(now - 7200e3), sub: "Fubuki general" }] } };
    const w = await load({ setup: w => { watchSetup(watch)(w); threadApi(api)(w); } });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document;
    const { $SS } = w.__ST;
    d.getElementById("st-watch-btn").click();
    await new Promise(r => setTimeout(r, 30));
    api["hlgg/555"] = 404;
    $SS._watchStatus["hlgg/555"].at = 0;
    $SS.fetchWatchStatus($SS.watchedThreads());
    await new Promise(r => setTimeout(r, 30));
    const row = d.querySelector("#st-watch-panel .st-watch-row");
    assert.ok(row.classList.contains("st-watch-dead"));
    assert.equal(row.querySelector(".st-watch-title").textContent, "Fubuki general");
    assert.equal(row.querySelector(".st-watch-link").title, "Fubuki general");
});
