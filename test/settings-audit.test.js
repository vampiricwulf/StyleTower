"use strict";
// Migrations, export and import paths found by the 2026-12 settings audit
const test = require("node:test");
const assert = require("node:assert/strict");
const { load, sleep, NAMESPACE } = require("./harness");

const raw = (w, k) => w.localStorage.getItem(NAMESPACE + k);

test("mascot Scale migration never stores the options panel's unsaved working copy", async () => {
    const list = [{ url: "https://x.test/a.png", width: "auto" }, { url: "https://x.test/b.png", width: "auto" }];
    const w = await load({ storage: { "Mascots": JSON.stringify(list) } });
    const { $SS } = w.__ST;
    $SS.options.show();
    const work = $SS.options._mascotWork;
    // A stale Scale left on an exact size in the working copy, and a deletion
    work[0].width = "200px";
    work[0].scale = 50;
    work.splice(1, 1);
    $SS.options.touched();
    await sleep(20);
    assert.equal(JSON.parse(JSON.parse(raw(w, "Mascots"))).length, 2, "storage untouched before Save");
    assert.equal($SS.options.close(), true);
    assert.equal(JSON.parse($SS.conf["Mascots"]).length, 2, "Discard brings both back");
});

test("mascot Scale migration still converts the stored list on a normal load", async () => {
    const w = await load({ storage: { "Mascots": JSON.stringify([{ url: "https://x.test/a.png", width: "200px", scale: 50 }]) } });
    const { $SS } = w.__ST;
    const stored = JSON.parse(JSON.parse(raw(w, "Mascots")));
    assert.equal(stored[0].scale, undefined, "stale Scale dropped");
    assert.equal(JSON.parse($SS.conf["Mascots"])[0].scale, undefined);
    assert.equal(JSON.parse($SS.exportOptions["Mascots"])[0].scale, undefined);
});

test("an update that changes the default theme count moves every stored custom-theme index", async () => {
    const w = await load({ storage: { "VERSION": "0.0.1", "Total Themes": 26, "Selected Theme": 27, "NSFW Theme": 27, "Dark Theme": 28, "Light Theme": 5 } });
    const { $SS } = w.__ST;
    const d = $SS.Themes.defaults.length - 26;
    assert.equal($SS.Config.get("Selected Theme"), 27 + d);
    assert.equal($SS.Config.get("NSFW Theme"), 27 + d);
    assert.equal($SS.Config.get("Dark Theme"), 28 + d, "System Theming's dark slot follows its custom theme");
    assert.equal($SS.Config.get("Light Theme"), 5, "a default theme's index stays");
});

test("Animated GIF Thumbnails migration reaches the export snapshot and retires the key", async () => {
    const w = await load({ storage: { "Animated GIF Thumbnails": true } });
    const { $SS } = w.__ST;
    assert.equal($SS.exportOptions["Replace Thumbnails"], true);
    assert.equal($SS.exportOptions["Replace JPG"], false);
    assert.equal($SS.exportOptions["Replace PNG"], false);
    assert.equal(raw(w, "Animated GIF Thumbnails"), null);
    assert.equal($SS.Config.get("Replace Thumbnails"), true);
});

test("importing a v1.0.0-1.0.7 export maps Animated GIF Thumbnails", async () => {
    for (const [on, want] of [[true, { "Replace Thumbnails": true, "Replace JPG": false, "Replace PNG": false }], [false, { "Replace Thumbnails": false }]]) {
        const w = await load({ storage: { "Replace Thumbnails": !on } });
        const { $SS } = w.__ST;
        $SS.options.importSettings({ "Animated GIF Thumbnails": on });
        for (const k in want) assert.equal($SS.Config.get(k), want[k], on + " " + k);
        assert.equal(raw(w, "Animated GIF Thumbnails"), null);
    }
});

test("Scroll Markers migration keeps the old keys when the new one cannot be stored", async () => {
    const w = await load({
        storage: { "Scroll Markers on Sidebar": true },
        setup(w) {
            const orig = w.Storage.prototype.setItem;
            w.Storage.prototype.setItem = function (k, v) {
                if (k === NAMESPACE + "Scroll Markers") throw new Error("QuotaExceededError");
                return orig.call(this, k, v);
            };
        }
    });
    assert.equal(w.__ST.$SS.conf["Scroll Markers"], 3, "this load still uses the old choice");
    assert.equal(raw(w, "Scroll Markers on Sidebar"), "true", "kept for the next try");
});

test("Export rebuilds its snapshot, so a value the nav editor stored is in the file", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    $SS.options.show();
    const nav = JSON.stringify({ scale: 120, x: 40, y: 60, gap: 4, reverse: false, anchor: "center" });
    $SS.Config.set("Nav Buttons", nav);
    w.document.querySelector("#oneechan-options a[name=Export]").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    const a = w.document.querySelector("#oneechan-options a[download]");
    assert.ok(a, "download link offered");
    const json = JSON.parse(Buffer.from(a.getAttribute("href").split(",")[1], "base64").toString("utf8"));
    assert.equal(json["Nav Buttons"], nav);
});

test("saved site values export as the site's raw strings and import back unchanged", async () => {
    const w = await load({ site: { name: "007", password: "true", own_posts: '{"hlgg":[1]}' } });
    const { $SS } = w.__ST;
    assert.equal($SS.exportOptions["SavedSite.name"], "007");
    assert.equal($SS.exportOptions["SavedSite.password"], "true");
    assert.equal($SS.exportOptions["SavedSite.own_posts"], '{"hlgg":[1]}');
    const w2 = await load();
    w2.__ST.$SS.options.importSettings({ "SavedSite.name": "007", "SavedSite.own_posts": { hlgg: [1] } });
    assert.equal(w2.__ST.$SS.Config.get("SavedSiteSettings.name"), "007");
    assert.equal(w2.__ST.$SS.Config.get("SavedSiteSettings.own_posts"), '{"hlgg":[1]}', "older exports' objects still import");
});

test("StyleChan v1.10 per-mascot layer and catalog flags map to the global options", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    $SS.options.importSettings({ "Mascots": JSON.stringify([
        { img: "https://x.test/a.png", layer: 1, hideInCatalog: false },
        { img: "https://x.test/b.png", layer: -1, hideInCatalog: true }
    ]) });
    assert.equal($SS.Config.get("Mascots Overlap Posts"), true, "one above the posts puts them above");
    assert.equal($SS.Config.get("Hide Mascots in Catalog"), false, "one shown in the catalog shows them");
    const m = JSON.parse($SS.Config.get("Mascots"));
    assert.equal(m.length, 2);

    const w2 = await load();
    w2.__ST.$SS.options.importSettings({ "Mascots": JSON.stringify([{ img: "https://x.test/a.png" }]) });
    assert.equal(raw(w2, "Mascots Overlap Posts"), null, "older exports leave the options alone");
    assert.equal(raw(w2, "Hide Mascots in Catalog"), null);

    const w3 = await load();
    w3.__ST.$SS.options.importSettings({ "Mascots Overlap Posts": false, "Mascots": JSON.stringify([{ img: "https://x.test/a.png", layer: 1 }]) });
    assert.equal(w3.__ST.$SS.Config.get("Mascots Overlap Posts"), false, "a StyleTower export's own value wins");
});
