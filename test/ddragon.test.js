"use strict";

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const CDN = "https://ddragon.leagueoflegends.com/cdn";
const VERSIONS = "https://ddragon.leagueoflegends.com/api/versions.json";
const realFetch = globalThis.fetch;
let calls;

// Extrait de champion.json (fr_FR) avec les cas où le nom diffère de l'identifiant
const CHAMPIONS = {
  data: {
    Ahri: { id: "Ahri", key: "103", name: "Ahri" },
    Kaisa: { id: "Kaisa", key: "145", name: "Kai'Sa" },
    MasterYi: { id: "MasterYi", key: "11", name: "Maître Yi" },
    MonkeyKing: { id: "MonkeyKing", key: "62", name: "Wukong" },
    Nunu: { id: "Nunu", key: "20", name: "Nunu et Willump" },
  },
};

// Recharge le module pour repartir d'un cache vierge à chaque test
function load() {
  delete require.cache[require.resolve("..")];
  return require("..");
}

// Simule fetch : routes = { url: corps JSON | numéro de statut HTTP }
function mockFetch(routes) {
  globalThis.fetch = async (url) => {
    calls.push(url);
    const route = routes[url];
    if (route === undefined || typeof route === "number") {
      return { ok: false, status: route || 404, json: async () => ({}) };
    }
    return { ok: true, status: 200, json: async () => route };
  };
}

beforeEach(() => {
  calls = [];
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

// ---------- Version et langue ----------

test("championSquare utilise la version de secours avant tout appel réseau", () => {
  const dd = load();
  assert.match(dd.championSquare("Ahri"), /^https:\/\/ddragon\.leagueoflegends\.com\/cdn\/\d+\.\d+\.\d+\/img\/champion\/Ahri\.png$/);
});

test("fetchChampionData utilise la dernière version et met les données en cache", async () => {
  mockFetch({
    [VERSIONS]: ["99.1.1", "98.1.1"],
    [`${CDN}/99.1.1/data/fr_FR/champion.json`]: CHAMPIONS,
  });
  const dd = load();

  const champions = await dd.fetchChampionData();
  assert.equal(champions.length, 5);
  assert.equal(dd.getVersion(), "99.1.1");
  assert.equal(dd.championSquare("Ahri"), `${CDN}/99.1.1/img/champion/Ahri.png`);

  champions.pop(); // modifier le tableau renvoyé ne doit pas toucher au cache
  assert.equal((await dd.fetchChampionData()).length, 5);
  assert.equal(calls.length, 2); // versions.json + champion.json, une seule fois chacun
});

test("configure fixe la version et la langue, puis revient à latest", async () => {
  mockFetch({
    [VERSIONS]: ["99.1.1"],
    [`${CDN}/14.18.1/data/en_US/champion.json`]: { data: { Ahri: { id: "Ahri" } } },
    [`${CDN}/99.1.1/data/en_US/champion.json`]: { data: {} },
  });
  const dd = load();

  dd.configure({ version: "14.18.1", locale: "en_US" });
  assert.equal(dd.getVersion(), "14.18.1");
  assert.equal((await dd.fetchChampionData()).length, 1);
  assert.equal(calls.includes(VERSIONS), false);

  dd.configure({ version: "latest" });
  assert.equal((await dd.fetchChampionData()).length, 0);
  assert.equal(dd.getVersion(), "99.1.1");
});

test("si versions.json échoue, la version de secours est utilisée", async () => {
  const dd = load();
  const fallback = dd.getVersion();
  mockFetch({
    [VERSIONS]: 503,
    [`${CDN}/${fallback}/data/fr_FR/champion.json`]: CHAMPIONS,
  });

  assert.equal((await dd.fetchChampionData()).length, 5);
  await assert.rejects(dd.getLatestVersion(), /HTTP 503/);
});

test("une erreur de chargement n'est pas gardée en cache", async () => {
  mockFetch({ [VERSIONS]: ["99.1.1"], [`${CDN}/99.1.1/data/fr_FR/champion.json`]: 500 });
  const dd = load();
  await assert.rejects(dd.fetchChampionData(), /HTTP 500/);

  mockFetch({ [VERSIONS]: ["99.1.1"], [`${CDN}/99.1.1/data/fr_FR/champion.json`]: CHAMPIONS });
  assert.equal((await dd.fetchChampionData()).length, 5);
});

// ---------- Recherche de champions ----------

test("findChampion accepte les noms, identifiants et clés, sans tenir compte de la casse ni des accents", async () => {
  mockFetch({ [VERSIONS]: ["99.1.1"], [`${CDN}/99.1.1/data/fr_FR/champion.json`]: CHAMPIONS });
  const dd = load();

  const cases = {
    Ahri: "Ahri",
    ahri: "Ahri",
    "  AHRI ": "Ahri",
    wukong: "MonkeyKing",
    MonkeyKing: "MonkeyKing",
    "kai'sa": "Kaisa",
    KAISA: "Kaisa",
    "maitre yi": "MasterYi",
    "Maître Yi": "MasterYi",
    "master yi": "MasterYi",
    nunu: "Nunu",
    "Nunu et Willump": "Nunu",
    "Nunu & Willump": "Nunu",
    103: "Ahri",
    "62": "MonkeyKing",
  };
  for (const [query, id] of Object.entries(cases)) {
    assert.equal((await dd.findChampion(query))?.id, id, `findChampion(${JSON.stringify(query)})`);
  }
  assert.equal((await dd.findChampion(103))?.id, "Ahri");
  assert.equal(await dd.findChampion("Teemo"), undefined);
  assert.equal(await dd.findChampion(""), undefined);
  assert.equal(await dd.findChampion(), undefined);
});

test("findChampion fonctionne avec les alphabets non latins sans confondre les champions", async () => {
  mockFetch({
    [VERSIONS]: ["99.1.1"],
    [`${CDN}/99.1.1/data/ja_JP/champion.json`]: {
      data: { Sett: { id: "Sett", key: "875", name: "セト" }, Zed: { id: "Zed", key: "238", name: "ゼド" } },
    },
  });
  const dd = load();
  dd.configure({ locale: "ja_JP" });
  assert.equal((await dd.findChampion("ゼド"))?.id, "Zed");
  assert.equal((await dd.findChampion("セト"))?.id, "Sett");
});

test("getChampionData accepte un nom approximatif ou un objet champion", async () => {
  mockFetch({
    [VERSIONS]: ["99.1.1"],
    [`${CDN}/99.1.1/data/fr_FR/champion.json`]: CHAMPIONS,
    [`${CDN}/99.1.1/data/fr_FR/champion/MonkeyKing.json`]: { data: { MonkeyKing: { id: "MonkeyKing", name: "Wukong" } } },
  });
  const dd = load();

  assert.deepEqual(await dd.getChampionData("wukong"), { id: "MonkeyKing", name: "Wukong" });
  assert.equal((await dd.getChampionData({ id: "MonkeyKing" })).name, "Wukong");
  assert.equal(calls.filter((u) => u.endsWith("MonkeyKing.json")).length, 1);
});

test("getChampionData rejette un champion introuvable", async () => {
  mockFetch({ [VERSIONS]: ["99.1.1"], [`${CDN}/99.1.1/data/fr_FR/champion.json`]: CHAMPIONS });
  const dd = load();
  await assert.rejects(dd.getChampionData("Teemo"), /Champion introuvable : Teemo/);
});

// ---------- Objets et sorts d'invocateur ----------

test("fetchItems renvoie les objets avec leur identifiant", async () => {
  mockFetch({
    [VERSIONS]: ["99.1.1"],
    [`${CDN}/99.1.1/data/fr_FR/item.json`]: {
      data: { 1001: { name: "Bottes" }, 3031: { name: "Lame d'infini" } },
    },
  });
  const dd = load();
  assert.deepEqual(await dd.fetchItems(), [
    { id: "1001", name: "Bottes" },
    { id: "3031", name: "Lame d'infini" },
  ]);
});

test("fetchSummonerSpells renvoie la liste des sorts", async () => {
  mockFetch({
    [VERSIONS]: ["99.1.1"],
    [`${CDN}/99.1.1/data/fr_FR/summoner.json`]: {
      data: { SummonerFlash: { id: "SummonerFlash", name: "Saut éclair" } },
    },
  });
  const dd = load();
  assert.deepEqual(await dd.fetchSummonerSpells(), [{ id: "SummonerFlash", name: "Saut éclair" }]);
});

// ---------- URLs d'images ----------

test("les URLs d'images acceptent un identifiant ou un objet", () => {
  const dd = load();
  dd.configure({ version: "99.1.1" });
  const ahri = { id: "Ahri" };

  assert.equal(dd.championSquare(ahri), `${CDN}/99.1.1/img/champion/Ahri.png`);
  assert.equal(dd.championSplash("Ahri"), `${CDN}/img/champion/splash/Ahri_0.jpg`);
  assert.equal(dd.championSplash(ahri, { num: 3 }), `${CDN}/img/champion/splash/Ahri_3.jpg`);
  assert.equal(dd.championLoading(ahri, 2), `${CDN}/img/champion/loading/Ahri_2.jpg`);
  assert.equal(dd.spellIcon("AhriQ.png"), `${CDN}/99.1.1/img/spell/AhriQ.png`);
  assert.equal(dd.spellIcon({ image: { full: "SummonerFlash.png" } }), `${CDN}/99.1.1/img/spell/SummonerFlash.png`);
  assert.equal(dd.passiveIcon({ image: { full: "Ahri_SoulEater2.png" } }), `${CDN}/99.1.1/img/passive/Ahri_SoulEater2.png`);
  assert.equal(dd.itemIcon(1001), `${CDN}/99.1.1/img/item/1001.png`);
  assert.equal(dd.itemIcon({ id: "3031" }), `${CDN}/99.1.1/img/item/3031.png`);
  assert.equal(dd.profileIcon(29), `${CDN}/99.1.1/img/profileicon/29.png`);
});
