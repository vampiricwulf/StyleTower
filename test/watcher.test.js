"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load } = require("./harness");

const css = () => {
    const fs = require("fs"), path = require("path"), root = require("./harness").ROOT;
    return fs.readFileSync(path.join(root, "src", "css", "General.css"), "utf8");
};

test("Watched panel: replaces the site's hover menu and TS's panel, but not on the home page", () => {
    assert.match(css(), /\.boardlist \.watch-menu,\r?\nbody:not\(\.homepage-standard-mode\) #ts-watcher \{\s*display:\s*none !important;/);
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
    assert.ok(d.getElementById("st-watch-panel"), "the panel stays open");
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

test("Watched panel: threads with new replies to (You) are red", async () => {
    const now = Date.now(), old = sec(now - 7200e3), fresh = sec(now - 600e3);
    const q = (id, text) => '<a onclick="highlightReply(\'' + id + '\', event);" href="/hlgg/res/100.html#' + id + '">' + (text || "&gt;&gt;" + id) + "</a><br/>hi";
    const thread = (no, ...posts) => ({ posts: [{ no, time: old }, ...posts] });
    const api = {
        "hlgg/100": thread(100, { no: 101, time: old }, { no: 102, time: fresh, com: q(101) }, { no: 103, time: fresh, com: q(101) }, { no: 104, time: fresh, com: q(1010) }),
        "hlgg/200": thread(200, { no: 201, time: old, com: q(101) }, { no: 202, time: fresh, com: q(999) }), // the reply to you is not new
        "hlgg/300": thread(300, { no: 301, time: fresh, com: q(77, "&gt;&gt;&gt;/vt/77") }), // another board
        "hlgg/400": thread(400, { no: 401, time: fresh, com: q(101) }), // your own post
        "hlgg/500": thread(500, { no: 501, time: fresh, com: "&gt;&gt;101 not a link, " + q(77) }) // 77 is yours on /vt/ only
    };
    const threads = {};
    [100, 200, 300, 400, 500].forEach(i => { threads[i] = now - 3600e3; });
    const w = await load({ setup: w => {
        watchSetup(JSON.stringify({ hlgg: { threads, slugs: {} } }))(w);
        w.localStorage.setItem("own_posts", JSON.stringify({ hlgg: ["101", "401"], vt: [77] }));
        threadApi(api)(w);
    } });
    await new Promise(r => setTimeout(r, 30));
    const d = w.document, btn = d.getElementById("st-watch-btn");
    btn.click();
    await new Promise(r => setTimeout(r, 60));
    const red = [...d.querySelectorAll("#st-watch-panel .st-watch-you")].map(r => r.getAttribute("data-key")).sort();
    assert.deepEqual(red, ["hlgg/100", "hlgg/300"]);
    assert.match(d.querySelector("[data-key='hlgg/100'] .st-watch-new-count").title, /, 2 replies to you$/);
    assert.ok(btn.classList.contains("st-watch-you"));
    // Both read since: no longer red
    Object.assign(threads, { 100: now, 300: now });
    w.localStorage.setItem("watch_js", JSON.stringify({ hlgg: { threads, slugs: {} } }));
    w.__ST.$SS.refreshWatchButton();
    assert.ok(!btn.classList.contains("st-watch-you"));
});

// A board link as the site's watcher marks it
function boardLink(w, board, attr) {
    const a = w.document.createElement("a");
    a.href = "/" + board + "/";
    a.textContent = board;
    a.setAttribute(attr || "data-board", board);
    w.document.querySelector(".boardlist").appendChild(a);
    return a;
}
const over = (w, el) => el.dispatchEvent(new w.MouseEvent("mouseover", { bubbles: true }));
const keys = w => [...w.document.querySelectorAll("#st-watch-panel .st-watch-row")].map(r => r.getAttribute("data-key"));
const sleepFor = ms => new Promise(r => setTimeout(r, ms));

test("Watched panel: hovering a board link lists that board's threads until the mouse leaves", async () => {
    const w = await load({ setup: w => { watchSetup(WATCH)(w); threadApi({ "vt/77": 404 })(w); } });
    await sleepFor(30);
    const d = w.document, hlgg = boardLink(w, "hlgg"), vt = boardLink(w, "vt", "data-ts-watch-board"), none = boardLink(w, "none");
    const panel = () => d.getElementById("st-watch-panel");
    over(w, none);
    assert.equal(panel(), null, "nothing watched there");
    over(w, hlgg);
    assert.deepEqual(keys(w), ["hlgg/555", "hlgg/100"]);
    const first = panel();
    over(w, d.body);
    await sleepFor(50);
    over(w, first.querySelector(".st-watch-row"));
    await sleepFor(250);
    assert.equal(panel(), first, "crossing into the panel keeps it");
    over(w, vt);
    assert.deepEqual(keys(w), ["vt/77"], "another board, also as TS marks it");
    await sleepFor(40);
    assert.deepEqual(w.__fetched.filter(u => /vt/.test(u)), ["/vt/res/77.json"]);
    over(w, d.body);
    await sleepFor(250);
    assert.equal(panel(), null);
    d.getElementById("st-watch-btn").click();
    over(w, vt);
    over(w, d.body);
    await sleepFor(250);
    assert.equal(keys(w).length, 3, "opened from the button, hovering changes nothing");
});

test("Watched panel: Purge 404s in a board's panel takes only that board's", async () => {
    const now = Date.now(), watch = JSON.stringify({ hlgg: { threads: { "9": now }, slugs: {} }, vt: { threads: { "8": now }, slugs: {} } });
    const w = await load({ setup: w => { watchSetup(watch)(w); threadApi({})(w); } });
    await sleepFor(30);
    const d = w.document;
    d.getElementById("st-watch-btn").click(); // finds both gone
    await sleepFor(40);
    d.getElementById("st-watch-btn").click();
    over(w, boardLink(w, "vt"));
    const purge = d.querySelector("#st-watch-panel .st-watch-purge");
    assert.equal(purge.textContent, "Purge 404s (1)");
    purge.click();
    const left = JSON.parse(w.localStorage.getItem("watch_js"));
    assert.deepEqual([Object.keys(left.hlgg.threads), Object.keys(left.vt.threads)], [["9"], []]);
});

test("Watched panel: dragged by its title bar it stays, lists every board and keeps in the window", async () => {
    const w = await load({ setup: watchSetup(WATCH) });
    await sleepFor(30);
    const d = w.document;
    over(w, boardLink(w, "hlgg"));
    const panel = d.getElementById("st-watch-panel"), head = panel.querySelector(".st-watch-head");
    const point = (type, x, y, target) => {
        const e = new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
        (target || head).dispatchEvent(e);
    };
    point("pointerdown", 5, 5, head.querySelector(".st-watch-refresh"));
    point("pointermove", 100, 100);
    assert.equal(panel._mode, "hover", "a button is no handle");
    point("pointerdown", 5, 5);
    point("pointermove", 105, 85);
    assert.deepEqual([panel.style.left, panel.style.top, panel.style.right], ["100px", "80px", "auto"]);
    assert.equal(keys(w).length, 3);
    assert.ok(head.isConnected);
    point("pointermove", -500, 99999);
    assert.deepEqual([panel.style.left, panel.style.top], ["0px", w.innerHeight + "px"]);
    point("pointerup", 0, 0);
    point("pointermove", 300, 300);
    assert.equal(panel.style.left, "0px", "released");
    d.body.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    over(w, d.body);
    await sleepFor(250);
    assert.ok(panel.isConnected, "stays through clicks and the mouse leaving");
    panel.querySelector(".st-watch-close").click();
    assert.ok(!panel.isConnected);
});

test("Watched panel: refresh checks again at once", async () => {
    const w = await load({ setup: w => { watchSetup(WATCH)(w); threadApi({})(w); } });
    await sleepFor(30);
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    const refresh = d.querySelector("#st-watch-panel .st-watch-refresh");
    assert.ok(refresh.classList.contains("fa-spin"), "checking");
    await sleepFor(40);
    assert.equal(w.__fetched.length, 3);
    assert.ok(!refresh.classList.contains("fa-spin"));
    refresh.click();
    await sleepFor(40);
    assert.equal(w.__fetched.length, 6);
});

/* Holotower TS 3.0 keeps the watch list in its own "Thread Settings"
   (watchedThreads), empties watch_js on load and has its own panel */
function tsWatch(entries, extra) {
    return JSON.stringify(Object.assign({ threadWatcher: true, headerFixed: true, watchedThreads: entries }, extra || {}));
}
const TS_WATCH = {
    "hlgg/100": { board: "hlgg", id: "100", readAt: 1000, title: "/hlgg/ - 100", unread: 0, you: 0 },
    "hlgg/555": { board: "hlgg", id: "555", readAt: 3000, title: "/hlgg/ - Fubuki general", unread: 4, you: 1 },
    "vt/77": { board: "vt", id: "77", readAt: 2000, title: "/vt/ - 77", unread: 0, you: 0, dead: true },
    "vt/78": { board: "vt", id: "78", readAt: 2000, title: "/vt/ - 78", unread: 0, you: 0, dead: true }
};
// TS writes under this lock; jsdom has no Web Locks
function locks(w) {
    w.__locks = [];
    Object.defineProperty(w.navigator, "locks", { configurable: true, value: {
        request: (name, cb) => { w.__locks.push(name); return Promise.resolve().then(() => cb({ name })); }
    } });
}
function tsSetup(entries, extra) {
    return w => {
        locks(w);
        w.localStorage.setItem("Thread Settings", tsWatch(entries, extra));
        w.localStorage.setItem("watch_js", JSON.stringify({ hlgg: {}, vt: {} }));
        threadApi({})(w);
        // The harness has no layout or tab: count as the visible one
        Object.defineProperty(w.document, "hidden", { configurable: true, value: false });
    };
}
// TS's own (hidden) panel; it renders on its own event
function tsPanel(w) {
    const d = w.document, panel = d.createElement("section");
    panel.id = "ts-watcher";
    panel.innerHTML = '<div class="ts-watcher-head"><a href="#" data-watch="refresh"></a></div>';
    panel.querySelector("a").onclick = e => { e.preventDefault(); w.__tsRefreshed = (w.__tsRefreshed || 0) + 1; };
    d.body.appendChild(panel);
    const render = () => { w.__renders = (w.__renders || 0) + 1; d.dispatchEvent(new w.Event("ts-watch-change")); };
    d.addEventListener("ts-last-read-change", render);
    render();
    return panel;
}
const tsKeys = w => Object.keys(JSON.parse(w.localStorage.getItem("Thread Settings")).watchedThreads);
const notices = w => [...w.document.querySelectorAll(".styletower-notification-text")].map(n => n.textContent).filter(t => /404'd/.test(t));
const wait = ms => new Promise(r => setTimeout(r, ms));

const row = (w, k) => w.document.querySelector("#st-watch-panel .st-watch-row[data-key='" + k + "']");
const count = (w, cls) => w.document.querySelector("#st-watch-btn .st-watch-" + (cls || "count")).textContent;

test("TS 3.0 watcher: the panel lists TS's threads with TS's counts", async () => {
    const now = Date.now();
    // Every post is newer than readAt, which TS leaves alone as you read
    const api = {
        "hlgg/100": { posts: [{ no: 100, time: sec(now - 7200e3), com: "Pekora" }, { no: 101, time: sec(now - 300e3) }] },
        "hlgg/555": { posts: [{ no: 555, time: sec(now - 7200e3), sub: "Fubuki general" }, { no: 556, time: sec(now - 600e3) }] }
    };
    const w = await load({ setup: w => { tsSetup(TS_WATCH, { lastReadPosts: { vt: { "77": { postId: "88" } } } })(w); threadApi(api)(w); } });
    await wait(30);
    const d = w.document, btn = d.getElementById("st-watch-btn");
    assert.equal(count(w), "4");
    assert.equal(count(w, "new"), "+4", "TS's unread, before any check");
    assert.ok(btn.classList.contains("st-watch-you"), "TS counted a reply to you");
    btn.click();
    assert.ok(row(w, "vt/77").classList.contains("st-watch-dead"));
    assert.equal(row(w, "hlgg/555").querySelector(".st-watch-title").textContent, "Fubuki general", "without TS's board prefix");
    assert.doesNotMatch(row(w, "hlgg/555").textContent, /undefined|NaN/, "before the reply count is known");
    await wait(60);
    assert.equal(row(w, "hlgg/555").querySelector(".st-watch-new-count").textContent, "4 new");
    assert.ok(row(w, "hlgg/555").classList.contains("st-watch-you"));
    assert.equal(row(w, "hlgg/100").querySelector(".st-watch-new-count"), null, "read in TS, so nothing new");
    assert.match(row(w, "hlgg/100").querySelector(".st-watch-meta").textContent, /^1 reply · 5m ago$/);
    assert.equal(row(w, "vt/77").querySelector(".st-watch-link").getAttribute("href"), "https://archive.holotower.org/vt/thread/77#p88");
});

test("TS 3.0 watcher: the button follows TS's changes in this tab and in others", async () => {
    const w = await load({ setup: tsSetup(TS_WATCH) });
    await wait(30);
    w.localStorage.setItem("Thread Settings", tsWatch({ "hlgg/100": TS_WATCH["hlgg/100"] }));
    w.document.dispatchEvent(new w.Event("ts-watch-change"));
    assert.equal(count(w), "1");
    w.localStorage.setItem("Thread Settings", tsWatch({}));
    w.dispatchEvent(new w.StorageEvent("storage", { key: "Thread Settings" }));
    assert.equal(count(w), "");
});

test("TS 3.0 watcher: removing a thread and Purge 404s edit TS's list under its lock", async () => {
    for (const withLocks of [true, false]) {
        const w = await load({ setup: w => {
            tsSetup(TS_WATCH, { lastPosts: { hlgg: { "1": 2 } } })(w);
            if (!withLocks) Object.defineProperty(w.navigator, "locks", { configurable: true, value: undefined });
            threadApi({ "hlgg/100": { posts: [{ no: 100, time: 1 }] }, "hlgg/555": { posts: [{ no: 555, time: 1 }] } })(w);
        } });
        await wait(30);
        tsPanel(w);
        const d = w.document;
        d.getElementById("st-watch-btn").click();
        await wait(40);
        assert.equal(tsKeys(w).length, 4, "Auto-Purge off: nothing goes by itself");
        const before = w.__renders;
        const purge = d.querySelector("#st-watch-panel .st-watch-purge");
        assert.equal(purge.textContent, "Purge 404s (2)");
        purge.click();
        await wait(30);
        assert.deepEqual(tsKeys(w), ["hlgg/100", "hlgg/555"]);
        assert.equal(w.__renders, before + 1, "TS re-renders once");
        assert.deepEqual(notices(w), [], "no notice for a click");
        assert.equal(d.querySelector("#st-watch-panel .st-watch-purge"), null);
        d.querySelector("#st-watch-panel .st-watch-remove[data-id='555']").click();
        await wait(30);
        assert.deepEqual(tsKeys(w), ["hlgg/100"]);
        assert.equal(d.querySelectorAll("#st-watch-panel .st-watch-row").length, 1);
        assert.equal(count(w), "1");
        const s = JSON.parse(w.localStorage.getItem("Thread Settings"));
        assert.deepEqual(s.lastPosts, { hlgg: { "1": 2 } }, "TS's other settings untouched");
        assert.deepEqual(w.__locks, withLocks ? ["ts-watcher-state", "ts-watcher-state"] : []);
    }
});

test("TS 3.0 watcher: the current thread goes from both lists through TS's link", async () => {
    const w = await load({ setup: w => {
        tsSetup({ "hlgg/100": TS_WATCH["hlgg/100"] })(w);
        w.localStorage.setItem("watch_js", JSON.stringify({ hlgg: { threads: { "100": 1 }, slugs: {} } }));
    } });
    await wait(30);
    const d = w.document, box = d.createElement("div");
    box.id = "watch-thread";
    box.innerHTML = '<a href="javascript:void(0)" data-ts-watch="true">Stop watching this thread</a>';
    box.firstChild.addEventListener("click", e => {
        e.preventDefault();
        w.localStorage.setItem("Thread Settings", tsWatch({}));
    });
    d.body.prepend(box);
    assert.equal(count(w), "1", "listed once");
    w.__ST.$SS.unwatchThread("hlgg", "100");
    assert.equal(w.__ST.$SS.watchedThreads().length, 0);
});

test("TS 3.0 watcher: a list TS left behind goes back to the site", async () => {
    for (const present of [false, true]) {
        const entries = { "hlgg/555": Object.assign({ updatedAt: 9000 }, TS_WATCH["hlgg/555"]) };
        const w = await load({ setup: tsSetup(entries) });
        await wait(30);
        const { $SS } = w.__ST;
        if (present) tsPanel(w);
        $SS.TS_GONE_CHECK = 10;
        Object.defineProperty(w.document, "hidden", { configurable: true, value: true });
        $SS.initTSReclaim();
        await wait(60);
        assert.equal(tsKeys(w).length, 1, "not judged from a hidden tab");
        Object.defineProperty(w.document, "hidden", { configurable: true, value: false });
        await wait(80);
        assert.equal(tsKeys(w).length, present ? 1 : 0);
        const site = JSON.parse(w.localStorage.getItem("watch_js"));
        if (present) assert.deepEqual(site.hlgg, {});
        else assert.deepEqual(site.hlgg, { threads: { "555": 9000 }, slugs: { "555": "/hlgg/res/555.html" } }, "counting on from TS's last check");
        assert.equal(count(w), "1");
    }
});

test("TS 3.0 watcher: Auto-Purge removes what TS finds gone, with one notice and no requests", async () => {
    for (const mode of [2, 3]) {
        const w = await load({ storage: { "Auto-Purge 404 Threads": mode }, setup: tsSetup(TS_WATCH) });
        await wait(30);
        tsPanel(w);
        await wait(40);
        assert.deepEqual(tsKeys(w), ["hlgg/100", "hlgg/555"]);
        assert.equal(notices(w).length, 1);
        assert.match(notices(w)[0], /Removed 2 404'd threads/);
        assert.equal(w.__ST.$SS.watchBackgroundTick(), false);
        assert.deepEqual(w.__fetched, [], "TS does the checking");
    }
});

test("TS 3.0 watcher: Auto-Purge keeps this page's thread and waits for a visible tab", async () => {
    const dead = { "hlgg/100": Object.assign({}, TS_WATCH["hlgg/100"], { dead: true }), "vt/77": TS_WATCH["vt/77"] };
    const w = await load({ storage: { "Auto-Purge 404 Threads": 2 }, setup: tsSetup(dead) });
    await wait(30);
    const d = w.document;
    Object.defineProperty(d, "hidden", { configurable: true, value: true });
    tsPanel(w);
    await wait(30);
    assert.equal(tsKeys(w).length, 2, "hidden: left alone");
    Object.defineProperty(d, "hidden", { configurable: true, value: false });
    d.dispatchEvent(new w.Event("visibilitychange"));
    await wait(30);
    assert.deepEqual(tsKeys(w), ["hlgg/100"]);
    w.__ST.$SS.purgeDeadWatched(false);
    await wait(30);
    assert.deepEqual(tsKeys(w), [], "the button takes it too");
});

test("TS 3.0 watcher: a full storage does not purge in a loop", async () => {
    const w = await load({ storage: { "Auto-Purge 404 Threads": 2 }, setup: tsSetup(TS_WATCH) });
    await wait(30);
    const set = w.Storage.prototype.setItem;
    w.Storage.prototype.setItem = function (k, v) { if (k === "Thread Settings") throw new Error("quota"); return set.call(this, k, v); };
    tsPanel(w);
    await wait(60);
    assert.equal(w.__renders, 1);
    assert.deepEqual(notices(w), []);
});

test("TS 3.0 watcher: malformed entries and settings are ignored", async () => {
    const w = await load({ setup: tsSetup({ "hlgg/1": null, "hlgg/2": { board: "vt", id: "2", dead: true }, "x\"/3": { board: "x\"", id: "3", dead: true }, "hlgg/x": { board: "hlgg", id: "x", dead: true } }) });
    await wait(30);
    const { $SS } = w.__ST;
    assert.equal($SS.watchedThreads().length, 0);
    w.localStorage.setItem("Thread Settings", "{broken");
    assert.equal(Object.keys($SS.tsWatched()).length, 0);
});

test("TS 3.0 watcher: Watch Thread on Reply uses TS's link, once", async () => {
    const w = await load({ storage: { "Watch Thread on Reply": true }, setup: tsSetup({}) });
    await wait(30);
    const d = w.document, { $SS } = w.__ST;
    const box = d.createElement("div");
    box.id = "watch-thread";
    box.innerHTML = '<a href="javascript:void(0)" data-ts-watch="true">Watch this thread</a>';
    let clicks = 0;
    box.firstChild.addEventListener("click", e => {
        e.preventDefault();
        clicks++;
        box.firstChild.textContent = "Stop watching this thread";
    });
    d.body.prepend(box);
    $SS.watchThread();
    $SS.watchThread();
    assert.equal(clicks, 1, "a second reply does not unwatch");
    assert.deepEqual(JSON.parse(w.localStorage.getItem("watch_js")), { hlgg: {}, vt: {} });
});

test("TS 3.0 watcher: exports still carry the watch list, in the site's format", async () => {
    const w = await load({ setup: tsSetup(TS_WATCH) });
    const out = JSON.parse(w.__ST.$SS.siteSetting("watch_js"));
    assert.deepEqual(out.hlgg.threads, { "100": 1000, "555": 3000 });
    assert.equal(out.hlgg.slugs["555"], "/hlgg/res/555.html");
    assert.deepEqual(out.vt.threads, { "77": 2000, "78": 2000 });
    const plain = await load({ setup: watchSetup(WATCH) });
    assert.equal(plain.__ST.$SS.siteSetting("watch_js"), WATCH, "without TS's list, the raw string");
});

test("TS 3.0 watcher: refresh has TS check too, without closing the panel", async () => {
    const w = await load({ setup: tsSetup(TS_WATCH) });
    await wait(30);
    tsPanel(w);
    const d = w.document;
    d.getElementById("st-watch-btn").click();
    d.querySelector("#st-watch-panel .st-watch-refresh").click();
    assert.equal(w.__tsRefreshed, 1);
    assert.ok(d.getElementById("st-watch-panel"));
});
