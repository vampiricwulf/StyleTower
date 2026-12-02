"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load, sleep } = require("./harness");

const b64 = s => Buffer.from(s, "utf8").toString("base64");
const b64url = s => b64(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Puts the given HTML into the second reply's body before StyleTower runs
function withBody(html) {
    return {
        setup(w) {
            const body = w.document.querySelectorAll(".post .body")[2];
            body.innerHTML = html;
        }
    };
}
const body = w => w.document.querySelectorAll(".post .body")[2];
const runs = w => [...body(w).querySelectorAll(".st-b64")];
const shown = span => span.querySelector(".st-b64-dec").textContent;

test("Decode Base64: an added integration, on by default", async () => {
    const w = await load();
    const { $SS } = w.__ST;
    assert.equal($SS.conf["Decode Base64"], true);
    $SS.options.show();
    const input = w.document.querySelector("#oneechan-options input[name='Decode Base64']");
    assert.ok(input);
    assert.equal(input.closest(".option").getAttribute("data-tower-status"), "added");
});

test("Decode Base64: a run is decoded in place, with its original kept beside it", async () => {
    const w = await load(withBody("look: " + b64("hello there, anon") + " ok"));
    const [span] = runs(w);
    assert.ok(span, "decoded");
    assert.equal(shown(span), "hello there, anon");
    assert.equal(span.getAttribute("data-orig"), b64("hello there, anon"));
    assert.equal(body(w).textContent, "look: hello there, anon ok", "only what is shown is in the text (Copy text, notifications)");
    assert.equal(span.getAttribute("role"), "button");
});

test("Decode Base64: click toggles between decoded and original", async () => {
    const w = await load(withBody(b64("toggle me please")));
    const [span] = runs(w);
    span.querySelector(".st-b64-dec").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    assert.ok(span.classList.contains("st-b64-original"));
    assert.match(span.title, /Click to decode/);
    assert.equal(span.textContent, b64("toggle me please"), "the original replaces the decoded text");
    span.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    assert.ok(!span.classList.contains("st-b64-original"), "Enter toggles back");
});

test("Decode Base64: URL-safe, unpadded and non-ASCII text decode", async () => {
    const w = await load(withBody(b64url("a?b>c~~~ url safe!") + "<br>" + b64("こんにちは、世界のみなさん")));
    assert.deepEqual(runs(w).map(shown), ["a?b>c~~~ url safe!", "こんにちは、世界のみなさん"]);
});

test("Decode Base64: layered encodings unwrap and say how many layers", async () => {
    const w = await load(withBody(b64(b64(b64("three layers deep")))));
    const [span] = runs(w);
    assert.equal(shown(span), "three layers deep");
    assert.equal(span.getAttribute("data-layers"), "3");
    assert.match(span.title, /3 layers/);
});

test("Decode Base64: links in the result are clickable, markup stays text", async () => {
    const w = await load(withBody(b64("see https://example.com/x?y=1. bye") + " " + b64("<img src=x onerror=alert(1)>")));
    const [a, b] = runs(w);
    const link = a.querySelector("a.st-b64-link");
    assert.equal(link.getAttribute("href"), "https://example.com/x?y=1");
    assert.equal(link.rel, "noopener noreferrer nofollow");
    assert.equal(shown(a), "see https://example.com/x?y=1. bye");
    assert.equal(b.querySelector("img"), null, "decoded HTML is never parsed");
    assert.equal(shown(b), "<img src=x onerror=alert(1)>");
});

test("Decode Base64: ordinary words, IDs and links are left alone", async () => {
    const words = "Hololive something absolutely Incredible internationalization Kronii0123 " +
        "abcdefghijkl ABCDEFGHIJKL 12345678 2026-12-02 password1234 deadbeefcafe " +
        "youtu.be/dQw4w9WgXcQ https://x.com/user/status/1234567890123456789 www.example.com/AbCdEfGh1234 " +
        "me@example.com Q2hlY2s+L3Rlc3Q_bWl4ZWQ";
    const w = await load(withBody(words + ' <a href="https://example.com/' + b64("in a link ok") + '">' + b64("in a link ok") + "</a>"));
    assert.deepEqual(runs(w).map(shown), []);
});

test("Decode Base64: posts that arrive later are decoded", async () => {
    const w = await load();
    const d = w.document;
    const post = d.querySelector(".post.reply").cloneNode(true);
    post.id = "reply_999";
    const b = post.querySelector(".body");
    b.removeAttribute("data-st-b64");
    b.textContent = b64("a brand new post");
    d.querySelector(".thread").appendChild(post);
    await sleep(40);
    assert.equal(shown(b.querySelector(".st-b64")), "a brand new post");
});

test("Decode Base64: turning it off puts the original text back, on decodes again", async () => {
    const text = "before " + b64("decoded words here") + " after";
    const w = await load(withBody(text));
    const { $SS } = w.__ST;
    assert.equal(runs(w).length, 1);
    $SS.conf["Decode Base64"] = false;
    $SS.integrations.init();
    assert.equal(runs(w).length, 0);
    assert.equal(body(w).textContent, text);
    assert.equal(body(w).childNodes.length, 1, "text nodes merged back");
    $SS.conf["Decode Base64"] = true;
    $SS.integrations.init();
    assert.equal(runs(w).length, 1);
});

test("Decode Base64: off from the start decodes nothing", async () => {
    const w = await load(Object.assign(withBody(b64("should stay encoded")), { storage: { "Decode Base64": false } }));
    assert.equal(runs(w).length, 0);
});

test("Decode Base64: decoder rejects bad padding, mixed alphabets and binary", async () => {
    const w = await load();
    const B = w.__ST.$SS.integrations.b64;
    assert.equal(B.decodeToken(b64("good text here")), "good text here");
    assert.equal(B.decodeToken("aGVsbG8gd29ybGQ"), "hello world", "padding may be stripped");
    assert.equal(B.decodeToken("aGVsbG8gd29ybGQ="), "hello world");
    assert.equal(B.decodeToken("aGVsbG8gd29ybGQ=="), null, "padding that does not fit");
    assert.equal(B.decodeToken("aGVsbG8+d29y_GQ"), null, "both alphabets");
    assert.equal(B.decodeToken(Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8]).toString("base64")), null, "control bytes");
    assert.equal(B.decodeToken(Buffer.from([0xff, 0xfe, 0x80, 0x81, 0x90, 0x91]).toString("base64")), null, "invalid UTF-8");
    assert.equal(B.decodeToken(b64("#$%&*()!@#$%")), null, "mostly punctuation");
});

const click = (w, el, opts) => el.dispatchEvent(new w.MouseEvent("click", Object.assign({ bubbles: true }, opts)));

test("Decode Base64: a mouse click waits out a double-click; selecting or modifiers do not toggle", async () => {
    const w = await load(withBody(b64("click carefully now")));
    const [span] = runs(w);
    click(w, span, { detail: 1 });
    assert.ok(!span.classList.contains("st-b64-original"), "not yet");
    await sleep(350);
    assert.ok(span.classList.contains("st-b64-original"), "a single click toggles after the double-click window");
    click(w, span, { detail: 1 });
    click(w, span, { detail: 2 });
    await sleep(350);
    assert.ok(span.classList.contains("st-b64-original"), "a double-click (word select) does not toggle");
    click(w, span, { shiftKey: true });
    click(w, span, { ctrlKey: true });
    assert.ok(span.classList.contains("st-b64-original"), "modifier clicks are left alone");
});

test("Decode Base64: keysmash, hashes, digit runs and stretched words stay as typed", async () => {
    const noise = "dgladkgg akglakgj SDFSKDFS JHJGLDJJ cuuuuuuuuuuute VVVVVVVVVVVV 666666666666 " +
        "THRGRFVZ ZWZFUGFF SCBMPTJL e1890703a255 d055c115 cda2b2d30a53 0406055866642642";
    const w = await load(withBody(noise));
    assert.deepEqual(runs(w).map(shown), []);
    assert.equal(body(w).textContent, noise);
});

test("Decode Base64: one-case tokens that are real text still decode", async () => {
    const w = await load();
    const B = w.__ST.$SS.integrations.b64;
    assert.equal(B.decodeToken("SEVMTE8gV09STEQ="), "HELLO WORLD");
    assert.equal(B.decodeToken("V0FLRSBVUA"), "WAKE UP");
    assert.equal(B.decodeToken("44G644GT44KJ"), "ぺこら");
    assert.equal(B.decodeToken("44G644GT"), "ぺこ", "short tokens: pure kana");
    assert.equal(B.decodeToken("6I2J6I2J"), "草草", "short tokens: pure kanji");
});

test("Decode Base64: emoji sequences, joiners and combining marks are text", async () => {
    const w = await load();
    const B = w.__ST.$SS.integrations.b64;
    for (const s of ["👨‍👩‍👧 family photo", "😂😂😂", "「草」！！", "🇯🇵 日本", "नमस्ते दुनिया", "می‌خواهم بروم"])
        assert.equal(B.decodeToken(b64(s)), s, s);
});

test("Decode Base64: decoded links end at CJK punctuation and keep balanced parentheses", async () => {
    const w = await load();
    const B = w.__ST.$SS.integrations.b64;
    const hrefs = t => [...B.render(t).querySelectorAll("a")].map(a => a.getAttribute("href"));
    assert.deepEqual(hrefs("見て https://example.com/x、それ"), ["https://example.com/x"]);
    assert.deepEqual(hrefs("「https://x.com/a」"), ["https://x.com/a"]);
    assert.deepEqual(hrefs("(https://en.wikipedia.org/wiki/Fate_(series))"), ["https://en.wikipedia.org/wiki/Fate_(series)"]);
    assert.deepEqual(hrefs("(see https://example.com/a)."), ["https://example.com/a"]);
    assert.deepEqual(hrefs("javascript:alert(1) data:text/html,x"), []);
});

test("Decode Base64: a post body refilled in place is decoded", async () => {
    const w = await load();
    const d = w.document;
    const post = d.querySelectorAll(".post")[1];
    const fresh = d.createElement("div");
    fresh.className = "body";
    fresh.textContent = b64("refilled body text");
    post.querySelector(".body").replaceWith(fresh);
    await sleep(40);
    assert.equal(shown(fresh.querySelector(".st-b64")), "refilled body text");
});

test("Decode Base64: a long run of words stays fast (linear scan)", async () => {
    const w = await load();
    const B = w.__ST.$SS.integrations.b64;
    const long = Array.from({ length: 4000 }, (_, i) => "abcdefgh" + (i % 10)).join("x");
    const t0 = Date.now();
    B.split(long + " " + long, 1);
    assert.ok(Date.now() - t0 < 1500, "took " + (Date.now() - t0) + "ms");
});
