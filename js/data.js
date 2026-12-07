// ===== Bostan: sabitler ve oyun verisi =====
const W = 960, H = 600, SAVE_KEY = 'bostan-save';
const SEASON_LEN = 240, MAX_OFFLINE = 8 * 3600, START_PLOTS = 6, MAX_PLOTS = 24, COLS = 6;
const GRID = {x:226, y:118, size:76, gap:6};
const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

// fav: mevsim ürünü (0 ilkbahar, 1 yaz, 2 sonbahar, 3 kış) → x1.5 hız
// shape: art.js'de bitkinin nasıl çizileceği
const CROPS = {
  maydanoz: {n:'Maydanoz',   e:'🌿', seed:2,  grow:20,  sell:4,   fav:3, shape:'bush',  col:'#52b788', col2:'#2d6a4f'},
  domates:  {n:'Domates',    e:'🍅', seed:5,  grow:45,  sell:12,  fav:1, shape:'vine',  col:'#e63946', col2:'#9d0208'},
  biber:    {n:'Biber',      e:'🫑', seed:8,  grow:60,  sell:18,  fav:0, shape:'hang',  col:'#57cc99', col2:'#2b9348'},
  salatalik:{n:'Salatalık',  e:'🥒', seed:10, grow:75,  sell:22,  fav:0, shape:'long',  col:'#40916c', col2:'#1b4332'},
  patlican: {n:'Patlıcan',   e:'🍆', seed:15, grow:100, sell:35,  fav:1, shape:'hang',  col:'#7b2cbf', col2:'#3c096c'},
  misir:    {n:'Mısır',      e:'🌽', seed:20, grow:120, sell:45,  fav:2, shape:'stalk', col:'#ffd166', col2:'#e9a400'},
  kabak:    {n:'Bal kabağı', e:'🎃', seed:30, grow:180, sell:80,  fav:2, shape:'big',   col:'#f77f00', col2:'#c85a00'},
  karpuz:   {n:'Karpuz',     e:'🍉', seed:40, grow:240, sell:110, fav:1, shape:'melon', col:'#2d6a4f', col2:'#95d5b2'}};
const CROP_KEYS = Object.keys(CROPS);

const SEASONS = [
  {n:'İlkbahar', e:'🌸', grow:1.2, drain:1.0, sky:['#a2d2ff', '#e0f4ff'], grass:'#7cb518', tree:'#ffafcc'},
  {n:'Yaz',      e:'☀️', grow:1.5, drain:1.6, sky:['#48cae4', '#caf0f8'], grass:'#9ac436', tree:'#2d6a4f'},
  {n:'Sonbahar', e:'🍂', grow:1.0, drain:0.9, sky:['#f4a261', '#ffe8d6'], grass:'#b5a33a', tree:'#e76f51'},
  {n:'Kış',      e:'❄️', grow:0.5, drain:0.5, sky:['#8d99ae', '#edf2f4'], grass:'#dfe7ec', tree:null}];

// Mutasyonlar (anahtarlar eski kayıtlarla aynı kalmalı)
const MUTS = {
  altın:{e:'✨', n:'Altın', mult:10, chance:.02},
  ıslak:{e:'💧', n:'Islak', mult:2,  chance:.15},
  dev:  {e:'💪', n:'Dev',   mult:3,  chance:.04}};

const NPCS = [
  {n:'Ayşe Teyze', e:'👵'}, {n:'Muhtar', e:'👨‍💼'}, {n:'Bakkal Hüsnü', e:'🧔'},
  {n:'Fırıncı Nuri', e:'👨‍🍳'}, {n:'Komşu Cemile', e:'👩'}, {n:'Emekli Öğretmen Rıza', e:'👴'}];

const UPGS = [
  {id:'tarh',     n:'Yeni tarh (+3)',     e:'🟫', base:40,  max:(MAX_PLOTS - START_PLOTS) / 3, desc:'Bostanı büyüt'},
  {id:'hortum',   n:'Damla sulama',       e:'🚿', base:150, max:3, desc:'Tarhlar kendi kendine sulanır'},
  {id:'korkuluk', n:'Korkuluk',           e:'🧑‍🌾', base:80,  max:3, desc:'Kargalar daha seyrek gelir, yavaş yer'},
  {id:'gubre',    n:'Solucan gübresi',    e:'🪱', base:120, max:4, desc:'Her şey %20 hızlı büyür'},
  {id:'kup',      n:'Turşu küpü',         e:'🏺', base:100, max:3, desc:`4 ürün → 1 kavanoz (x1.6 değer)`},
  {id:'kovan',    n:'Arı kovanı',         e:'🐝', base:200, max:3, desc:'+%10 büyüme, altın şansı artar'},
  {id:'tezgah',   n:'Pazar tezgahı',      e:'🧺', base:150, max:4, desc:'Satış fiyatı +%20'},
  {id:'sera',     n:'Sera',               e:'🏡', base:400, max:1, desc:'Kışın da tam hızla büyür'}];

// Zamanlamalar ve oranlar
const WEED_RATE = 1 / 300, WEED_SLOW = .5, DRY_SLOW = .25;
const CROW_EAT = 6, CROW_EAT_PER_LV = 3, CROW_SPEED = 170;
const JAR_IN = 4, JAR_TIME = 90, JAR_MULT = 1.6;
const ORDER_LIFE = 180, ORDER_EVERY = 40, MAX_ORDERS = 3;
const HOT_LEN = 120, HOT_MULT = 2, RAIN_LEN = 30;
