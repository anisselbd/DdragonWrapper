"use strict";

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const CDN = "https://ddragon.leagueoflegends.com/cdn";
const realFetch = globalThis.fetch;
let calls;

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

test("championSplash ne dépend pas de la version", () => {
  const dd = load();
  assert.equal(dd.championSplash("Ahri"), `${CDN}/img/champion/splash/Ahri_0.jpg`);
  assert.equal(dd.championSplash("Ahri", 3), `${CDN}/img/champion/splash/Ahri_3.jpg`);
});

test("championSquare utilise la version de secours avant tout appel réseau", () => {
  const dd = load();
  assert.match(dd.championSquare("Ahri"), /^https:\/\/ddragon\.leagueoflegends\.com\/cdn\/\d+\.\d+\.\d+\/img\/champion\/Ahri\.png$/);
});

test("fetchChampionData utilise la dernière version et la met en cache", async () => {
  mockFetch({
    "https://ddragon.leagueoflegends.com/api/versions.json": ["99.1.1", "98.1.1"],
    [`${CDN}/99.1.1/data/fr_FR/champion.json`]: { data: { Ahri: { id: "Ahri" }, Mel: { id: "Mel" } } },
  });
  const dd = load();

  const champions = await dd.fetchChampionData();
  assert.deepEqual(champions.map((c) => c.id), ["Ahri", "Mel"]);
  assert.equal(dd.getVersion(), "99.1.1");
  assert.equal(dd.championSquare("Mel"), `${CDN}/99.1.1/img/champion/Mel.png`);

  await dd.fetchChampionData();
  assert.equal(calls.filter((u) => u.endsWith("versions.json")).length, 1);
});

test("getChampionData renvoie le champion demandé", async () => {
  mockFetch({
    "https://ddragon.leagueoflegends.com/api/versions.json": ["99.1.1"],
    [`${CDN}/99.1.1/data/fr_FR/champion/Ahri.json`]: { data: { Ahri: { id: "Ahri", name: "Ahri" } } },
  });
  const dd = load();
  assert.deepEqual(await dd.getChampionData("Ahri"), { id: "Ahri", name: "Ahri" });
});

test("configure fixe la version et la langue, puis revient à latest", async () => {
  mockFetch({
    "https://ddragon.leagueoflegends.com/api/versions.json": ["99.1.1"],
    [`${CDN}/14.18.1/data/en_US/champion.json`]: { data: { Ahri: { id: "Ahri" } } },
    [`${CDN}/99.1.1/data/en_US/champion.json`]: { data: {} },
  });
  const dd = load();

  dd.configure({ version: "14.18.1", locale: "en_US" });
  assert.equal(dd.getVersion(), "14.18.1");
  assert.equal((await dd.fetchChampionData()).length, 1);
  assert.equal(calls.some((u) => u.endsWith("versions.json")), false);

  dd.configure({ version: "latest" });
  assert.equal((await dd.fetchChampionData()).length, 0);
  assert.equal(dd.getVersion(), "99.1.1");
});

test("si versions.json échoue, la version de secours est utilisée", async () => {
  const dd = load();
  const fallback = dd.getVersion();
  mockFetch({
    "https://ddragon.leagueoflegends.com/api/versions.json": 503,
    [`${CDN}/${fallback}/data/fr_FR/champion.json`]: { data: { Ahri: { id: "Ahri" } } },
  });

  assert.equal((await dd.fetchChampionData()).length, 1);
  await assert.rejects(dd.getLatestVersion(), /HTTP 503/);
});

test("une erreur HTTP sur un champion est remontée avec son nom", async () => {
  mockFetch({ "https://ddragon.leagueoflegends.com/api/versions.json": ["99.1.1"] });
  const dd = load();
  await assert.rejects(dd.getChampionData("ahri"), /pour ahri \(HTTP 404\)/);
});
