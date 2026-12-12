// SPDX-License-Identifier: GPL-3.0-or-later
const SKIP = /```|`|https?:\/\/|<[@#:a][^>]*>|@everyone|@here|\|\||^\s*[!/>]|^[\d\s.,!?-]*$/i;

function rng(seed: string) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    h >>>= 0;
    return () => {
        h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
        return h / 4294967296;
    };
}
type R = () => number;
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length)];
const chance = (r: R, p: number) => r() < p;

const KAOMOJI = ["uwu", "owo", ">w<", ":3", "nya~", "rawr x3", "(´｡• ᵕ •｡`)", "(⁄ ⁄•⁄ω⁄•⁄ ⁄)", "✧(≖ ◡ ≖✿)", "haiii", "^w^", "(*^▽^*)"];
const LEAD = ["hehe ", "omg ", "eep ", "ahh ", ""];
const INTERJECT = ["hehe~", "eeep!", "nya!", "oh noes", "um", "uhh", "wah"];
const ENDER = ["!", "!!", "~", "!!~", "!", " >w<", " :3"];

const MAP: [RegExp, string[]][] = [
    [/\bthe\b/gi, ["da", "teh", "the"]],
    [/\byou\b/gi, ["u", "yu", "yoo"]],
    [/\byour\b/gi, ["ur", "yur"]],
    [/\bplease\b/gi, ["pwease", "pweese"]],
    [/\bwith\b/gi, ["wif", "wiff"]],
    [/\bthis\b/gi, ["dis", "this"]],
    [/\bthat\b/gi, ["dat", "that"]],
    [/\bwhat\b/gi, ["wut", "wat"]],
    [/\bwhy\b/gi, ["wai", "why"]],
    [/\bhow\b/gi, ["howw", "how"]],
    [/\bgood\b/gi, ["gud", "good"]],
    [/\blove\b/gi, ["wuv", "wuvs"]],
    [/\bjust\b/gi, ["jus", "just"]],
    [/\bvery\b/gi, ["vewy", "weally"]],
    [/\breally\b/gi, ["weally", "weawwy"]],
    [/\bwant\b/gi, ["wan", "want"]],
    [/\bknow\b/gi, ["kno", "knows"]],
    [/\bmake\b/gi, ["mewk", "make"]],
    [/\bgoodbye\b/gi, ["bai bai", "bye bye"]],
    [/\bhello\b/gi, ["hewwo", "hii", "hewwoo"]],
    [/\bno\b/gi, ["nuu", "noo"]],
    [/\boh\b/gi, ["ohh", "o"]]
];

const TSUN_OPEN = [
    "Tch. ", "Honestly? ", "Look. ", "S-sigh... ",
    "Hmph. ", "Ugh, fine. ", "Don't get the wrong idea, ", "S-shut up, ", "Whatever. ", "B-baka, ",
    "I-it's not like I care, but ", "Honestly... ", "Tch. ", "*sighs* ", "For the last time, ", "H-hey, "
];
const TSUN_CLOSE = [
    "... not that I care.", "... hmph!", "... whatever.", " I-it's not like I wanted to say that!",
    " Don't make me repeat myself.", "... baka.", " ...idiot.", " Hmph. Don't misunderstand.",
    " There. Happy now?", " ...it's not for you, got it?", " (￣^￣)", " ...don't look at me like that."
];
const TSUN_MID = [" Look, ", " Honestly, ", " and I mean it, ", " — baka — ", " okay? ", " ...fine. "];
const TSUN_EXTRA = [" Idiot.", " Dummy.", " Honestly, why do I even bother.", " (｡•́︿•̀｡)"];

const TOKENS = /<[^>]+>|`[^`]*`/g;
function protect(text: string): [string, string[]] {
    const toks: string[] = [];
    return [text.replace(TOKENS, m => { toks.push(m); return `\u0001${toks.length - 1}\u0002`; }), toks];
}
function restore(text: string, toks: string[]) {
    return text.replace(/\u0001(\d+)\u0002/g, (_m, i) => toks[+i] ?? _m);
}
const stutter = (w: string) => (/^[a-z]{3,}/i.test(w) ? `${w[0]}-${w.toLowerCase()}` : w);
// Emoji, pings and code spans pass through untouched; the words around them still get rewritten.
function withTokens(raw: string, seed: string, fn: (t: string, seed: string) => string) {
    if (!raw) return raw;
    const [masked, toks] = protect(raw);
    if (!/[A-Za-z0-9]/.test(masked.replace(/[\u0001\u0002\d]/g, ""))) return raw;
    return restore(fn(masked, seed), toks);
}


function uwuifyInner(raw: string, seed = raw, opts: { stutter?: boolean; } = {}) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("u" + seed);

    let out = raw;
    for (const [re, repl] of MAP) if (chance(r, 0.85)) out = out.replace(re, () => pick(r, repl));
    out = out
        .replace(/([rl])/g, m => (m === "R" ? "W" : "w"))
        .replace(/n([aeiou])/g, (_m, v) => (chance(r, 0.7) ? "ny" + v : "n" + v))
        .replace(/N([aeiou])/g, (_m, v) => "Ny" + v)
        .replace(/ing\b/g, () => pick(r, ["in", "ing"]))
        .replace(/!+/g, () => pick(r, ENDER))
        .replace(/\.$/g, () => pick(r, [".", "~", "...", " >w<", ". owo"]));

    if (opts.stutter !== false && chance(r, 0.4)) {
        const w = out.split(" ");
        if (w.length > 3) { w[0] = stutter(w[0]); out = w.join(" "); }
    }
    if (chance(r, 0.12)) {
        const w = out.split(" ");
        const at = Math.floor(r() * Math.max(1, w.length - 1)) + 1;
        w.splice(at, 0, pick(r, INTERJECT));
        out = w.join(" ");
    }
    const greeting = /^(hi|hii|hey|hello|yo|hiya)\b/i.test(raw);
    if (greeting ? chance(r, 0.6) : chance(r, 0.06)) {
        const lead = greeting ? pick(r, ["hiii ", "hii ", "heyyy ", ""]) : pick(r, LEAD);
        if (lead) out = lead + out;
    }
    return `${out} ${pick(r, KAOMOJI)}`.slice(0, 2000);
}

function tsunderifyInner(raw: string, intensity = "normal", seed = raw, opts: { stutter?: boolean; close?: boolean; } = {}) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("t" + seed);

    const sentences = raw.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean);
    const body = (sentences.join(" ") || raw).replace(/[.!]+$/, "");
    const words = body.split(" ");

    // Stutter lives on the first word only, like a real person fumbling the opener.
    if (opts.stutter !== false && chance(r, 0.5) && words.length > 2)
        words[0] = stutter(words[0]);

    let first = words.join(" ");
    if (chance(r, 0.3)) first = first.replace(/\byou\b/i, m => `${m} of all people`);
    if (/^[a-z]/.test(first) && chance(r, 0.7)) first = first[0].toUpperCase() + first.slice(1);

    const rest = sentences.slice(1).join(" ");

    if (intensity === "soft")
        return `${first}${rest ? " " + rest : ""}${pick(r, ["... I guess.", "... maybe.", "... hmph.", "... if you want."])}`;

    const soft = first[0].toLowerCase() + first.slice(1);
    const patterns: (() => string)[] = [
        () => `${pick(r, TSUN_OPEN)}${soft}${opts.close === false ? "" : pick(r, TSUN_CLOSE)}`,
        () => `It's not like ${soft} or anything!`,
        () => `${first} — not that I care.`,
        () => `Hmph. ${first}... baka.`,
        () => `D-don't misunderstand... ${soft}`,
        () => `${first}. There. Happy now?`,
        () => `${pick(r, TSUN_OPEN)}${soft}`,
        () => `${first}${pick(r, ["... hmph!", " Whatever, honestly.", " (...don't tell anyone.)"])}`
    ];
    let out = pick(r, patterns)();
    if (rest) out += " " + rest;
    if (intensity === "extra" && opts.close !== false) out += pick(r, TSUN_EXTRA);
    return out.slice(0, 2000);
}

const VERBS = /\b(is|are|was|were|do|does|did|have|has|had|will|would|can|could|must|should|want|wants|need|needs|love|loves|like|likes|hate|hates|think|thinks|know|knows|feel|feels|am|be|been|being|go|goes|come|comes|see|sees|get|gets|make|makes|take|takes|give|gives|tell|tells|say|says|look|looks|work|works|try|tries|call|calls|use|uses|find|finds|let|lets)\b/i;

function yodaifyInner(raw: string, seed = raw) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("y" + seed);
    let out = raw.replace(/[.!]+$/, "");
    const words = out.split(" ");
    const vi = words.findIndex((w, i) => i > 0 && VERBS.test(w));
    if (vi > 0 && vi <= 5) {
        const subject = words.slice(0, vi).join(" ");
        const rest = words.slice(vi).join(" ");
        out = `${rest}, ${subject}`.replace(/^([a-z])/, c => c.toUpperCase());
    } else if (words.length >= 4 && chance(r, 0.7)) {
        const cut = Math.floor(words.length / 2);
        out = `${words.slice(cut).join(" ")}, ${words.slice(0, cut).join(" ")}`;
        out = out[0].toUpperCase() + out.slice(1);
    }
    return `${chance(r, 0.3) ? "Hmm. " : ""}${out}${chance(r, 0.45) ? pick(r, [", hmm.", " ... yes.", ". Meditate on this, you will."]) : "."}`.slice(0, 2000);
}

const PIRATE: [RegExp, string[]][] = [
    [/\bmy\b/gi, ["me", "me"]], [/\byou\b/gi, ["ye", "ye"]], [/\byour\b/gi, ["yer", "yer"]],
    [/\bare\b/gi, ["be", "be"]], [/\bis\b/gi, ["be", "be"]], [/\bhello\b/gi, ["ahoy", "ahoy matey"]],
    [/\bfriend\b/gi, ["matey", "me hearty"]], [/\byes\b/gi, ["aye", "aye aye"]],
    [/\bmoney\b/gi, ["gold", "doubloons"]], [/\bgoodbye\b/gi, ["fair winds", "avast"]],
    [/\bthe\b/gi, ["th'", "th'"]]
];
function pirateifyInner(raw: string, seed = raw) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("p" + seed);
    let out = raw;
    for (const [re, repl] of PIRATE) if (chance(r, 0.85)) out = out.replace(re, () => pick(r, repl));
    out = out.replace(/!+/g, () => pick(r, ["!", "arr!", "yo-ho-ho!"]));
    return `${chance(r, 0.2) ? "Avast! " : ""}${out}${chance(r, 0.55) ? pick(r, [" Arr!", " Yo-ho-ho.", " Savvy?"]) : ""}`.slice(0, 2000);
}

const SHAKESPEARE: [RegExp, string[]][] = [
    [/\byou\b/gi, ["thou", "thee"]], [/\byour\b/gi, ["thy", "thy"]], [/\byours\b/gi, ["thine"]],
    [/\bare\b/gi, ["art", "art"]], [/\bhas\b/gi, ["hath"]], [/\bdoes\b/gi, ["doth"]],
    [/\bwhy\b/gi, ["wherefore", "wherefore"]], [/\bhello\b/gi, ["good morrow"]],
    [/\bfriend\b/gi, ["good sir", "fair friend"]], [/\bdo not\b/gi, ["do not"]],
    [/\bwill\b/gi, ["shall", "wilt"]], [/\bhave\b/gi, ["hath"]], [/\bis\b/gi, ["is", "'tis"]]
];
function shakespeareifyInner(raw: string, seed = raw) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("s" + seed);
    const OPEN = ["Hark! ", "Lo, ", "O! ", "Good morrow! ", "Prithee, ", "Verily, ", "Forsooth, ", "Attend me! ", ""];
    const CLOSE = [" — forsooth!", " Verily.", ", I pray thee.", " ...perchance.", " — prithee, attend me!", " Mark me well.", " To thine own self be true.", " A pox upon thee!", " That is the question.", " Mine honor is at stake!", ""];
    const MID = ["good friend", "O noble heart", "mark me well", "I beseech thee"];
    const map: [RegExp, string][] = [
        [/\byou\b/gi, "thou"], [/\byour\b/gi, "thy"], [/\byours\b/gi, "thine"], [/\byourself\b/gi, "thyself"],
        [/\bare\b/gi, "art"], [/\bhas\b/gi, "hath"], [/\bhave\b/gi, "hath"], [/\bdoes\b/gi, "doth"],
        [/\bdo\b/gi, "dost"], [/\bdid\b/gi, "didst"], [/\bwill\b/gi, "wilt"], [/\bwould\b/gi, "wouldst"],
        [/\bcan\b/gi, "canst"], [/\bcould\b/gi, "couldst"], [/\bwhy\b/gi, "wherefore"],
        [/\byes\b/gi, "ay"], [/\bno\b/gi, "nay"], [/\bhello\b/gi, "good morrow"],
        [/\bfriend\b/gi, "good friend"], [/\bplease\b/gi, "prithee"], [/\bnow\b/gi, "anon"],
        [/\bgoes\b/gi, "goeth"], [/\bcomes\b/gi, "cometh"], [/\bsays\b/gi, "saith"],
        [/\bspeaks\b/gi, "speaketh"], [/\bknows\b/gi, "knoweth"], [/\bthinks\b/gi, "thinketh"]
    ];
    let out = raw;
    for (const [re, repl] of map) if (chance(r, 0.9)) out = out.replace(re, repl);
    out = out.replace(/!+/g, () => pick(r, ["!", "!!", "! Hark!"]));
    const words = out.split(" ");
    if (words.length > 4 && chance(r, 0.4)) {
        const at = 1 + Math.floor(r() * (words.length - 2));
        words.splice(at, 0, chance(r, 0.5) ? pick(r, MID) + "," : pick(r, MID));
        out = words.join(" ");
    }
    return `${pick(r, OPEN)}${out}${chance(r, 0.55) ? pick(r, CLOSE) : ""}`.slice(0, 2000);
}

const CAT_END = ["nya~", "meow!", "nya!", "mew~", "nyaa~", "rawr~"];
function catboyifyInner(raw: string, seed = raw) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("c" + seed);
    const OPEN = ["meow! ", "*purrs* ", "nya! ", "*mrp* ", "mrrp! ", ""];
    const MID = ["*purrs*", "*meow*", "*kneads your arm*", "*headbutts you*", "*mrp*", "*purrs loudly*", "*stretches*", "*nuzzles you*", "*slow blinks*", "*chooses violence (playfully)*", "*belly rub trap*", "*steals your chair*"];
    const END = ["nya~", "meow!", "nya!", "mew~", "nyaa~", "rawr~", "*purrs*", "nya!!", "~"];
    let out = raw
        .replace(/\bI\b/g, () => chance(r, 0.18) ? "this cat" : "I")
        .replace(/na/g, () => pick(r, ["nya", "na"]))
        .replace(/n([aeiou])/g, (_m, v) => "ny" + v)
        .replace(/!/g, () => pick(r, ["!", "!!", "nya!", " meow!", "~!"]));
    const words = out.split(" ");
    if (words.length > 3 && chance(r, 0.45)) {
        const at = 1 + Math.floor(r() * (words.length - 1));
        words.splice(at, 0, pick(r, MID));
        out = words.join(" ");
    }
    return `${chance(r, 0.3) ? pick(r, OPEN) : ""}${out}${chance(r, 0.75) ? " " + pick(r, END) : ""}`.slice(0, 2000);
}

const PUPPY_END = ["woof woof!", "*tail wags*", "ruff ruff!", "*happy bark*", "woof!"];
function puppyboyifyInner(raw: string, seed = raw) {
    if (!raw || raw.length > 1900 || SKIP.test(raw)) return raw;
    const r = rng("d" + seed);
    const OPEN = ["woof! ", "*tail wagging* ", "ruff! ", "WOOF WOOF! ", "*happy spin* ", ""];
    const MID = ["*head tilt*", "*sniff sniff*", "*happy spin*", "*paw at you*", "*tail wags*", "*bounce bounce*"];
    const END = ["woof woof!", "*tail wags furiously*", "ruff ruff!", "*happy barking*", "woof!!", "*zoomies*", "!!"];
    let out = raw
        .replace(/\breally\b/gi, () => pick(r, ["SO", "really really"]))
        .replace(/\bvery\b/gi, () => pick(r, ["SUPER", "very very"]))
        .replace(/!+/g, () => pick(r, ["!", "!!", "!!!", "! woof!"]));
    // Puppybrain: sometimes words just fall out of the head.
    let words = out.split(" ").filter(w => chance(r, 0.88) || !/^(the|a|an)$/i.test(w));
    if (words.length > 4 && chance(r, 0.5)) {
        const at = 1 + Math.floor(r() * (words.length - 1));
        words.splice(at, 0, pick(r, MID));
        out = words.join(" ");
    } else out = words.join(" ");
    return `${chance(r, 0.35) ? pick(r, OPEN) : ""}${out}${chance(r, 0.75) ? " " + pick(r, END) : ""}`.slice(0, 2000);
}

export function uwuify(raw: string, seed = raw, opts: { stutter?: boolean; } = {}) { return withTokens(raw, seed, (t, sd) => uwuifyInner(t, sd, opts)); }
export function tsunderify(raw: string, intensity = "normal", seed = raw, opts: { stutter?: boolean; close?: boolean; } = {}) { return withTokens(raw, seed, (t, sd) => tsunderifyInner(t, intensity, sd, opts)); }
export function yodaify(raw: string, seed = raw) { return withTokens(raw, seed, (t, sd) => yodaifyInner(t, sd)); }
export function pirateify(raw: string, seed = raw) { return withTokens(raw, seed, (t, sd) => pirateifyInner(t, sd)); }
export function shakespeareify(raw: string, seed = raw) { return withTokens(raw, seed, (t, sd) => shakespeareifyInner(t, sd)); }
export function catboyify(raw: string, seed = raw) { return withTokens(raw, seed, (t, sd) => catboyifyInner(t, sd)); }
export function puppyboyify(raw: string, seed = raw) { return withTokens(raw, seed, (t, sd) => puppyboyifyInner(t, sd)); }
