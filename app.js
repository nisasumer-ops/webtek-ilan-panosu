import { ilanlariGetir } from "./veri.js";

const ADRES = "./ilanlar.json";
const DEPO_ANAHTARI = "basvuracaklarim";

const durumKutusu = document.querySelector("#durum");
const listeKutusu = document.querySelector("#ilanlar");
const alanSecici = document.querySelector("#alan");
const aramaKutusu = document.querySelector("#arama");
const sayacKutusu = document.querySelector("#liste-sayisi");

let ilanlar = [];

function durum(durumAdi, metin) {
  if (!durumKutusu) return;
  durumKutusu.dataset.durum = durumAdi;
  durumKutusu.textContent = metin;
}

function listeyiOku() {
  try {
    const kayit = localStorage.getItem(DEPO_ANAHTARI);
    if (!kayit) return [];
    const dizi = JSON.parse(kayit);
    return Array.isArray(dizi) ? dizi.map((id) => Number(id)) : [];
  } catch {
    return [];
  }
}

function listeyiYaz(dizi) {
  localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(dizi));
}

function sayaciGuncelle() {
  if (!sayacKutusu) return;
  sayacKutusu.textContent = `Başvuracaklarım: ${listeyiOku().length}`;
}

function ciz(kayitlar) {
  if (!listeKutusu) return;
  listeKutusu.innerHTML = "";
  const seciliIdler = listeyiOku();

  if (!kayitlar.length) {
    durum("bos", "Gösterilecek ilan bulunamadı.");
    return;
  }

  durum("veri", `${kayitlar.length} ilan gösteriliyor.`);

  for (const ilan of kayitlar) {
    const idSayi = Number(ilan.id);
    const listedeVar = seciliIdler.includes(idSayi);

    const li = document.createElement("li");
    li.innerHTML = `
      <h3>${ilan.pozisyon ?? ilan.baslik ?? "İlan"}</h3>
      <p><strong>Firma:</strong> ${ilan.firma ?? ""}</p>
      <p><strong>Alan:</strong> ${ilan.alan ?? ""}</p>
      <button type="button" class="basvur" data-id="${idSayi}">${listedeVar ? "Listemden çıkar" : "Listeme ekle"}</button>
    `;
    listeKutusu.appendChild(li);
  }
}

function filtreleVeCiz() {
  const secilenAlan = alanSecici ? alanSecici.value : "";
  const aranan = aramaKutusu ? aramaKutusu.value.trim().toLowerCase() : "";

  const sonuc = ilanlar.filter((ilan) => {
    const alanUygun = !secilenAlan || ilan.alan === secilenAlan;
    const pozisyon = String(ilan.pozisyon ?? ilan.baslik ?? "").toLowerCase();
    const firma = String(ilan.firma ?? "").toLowerCase();
    const aramaUygun = !aranan || pozisyon.includes(aranan) || firma.includes(aranan);
    return alanUygun && aramaUygun;
  });

  ciz(sonuc);
}

if (listeKutusu) {
  listeKutusu.addEventListener("click", (olay) => {
    const dugme = olay.target.closest(".basvur");
    if (!dugme) return;

    const id = Number(dugme.dataset.id);
    let liste = listeyiOku();

    if (liste.includes(id)) {
      liste = liste.filter((item) => item !== id);
      dugme.textContent = "Listeme ekle";
    } else {
      liste.push(id);
      dugme.textContent = "Listemden çıkar";
    }

    listeyiYaz(liste);
    sayaciGuncelle();
  });
}

if (alanSecici) {
  alanSecici.addEventListener("change", filtreleVeCiz);
}

if (aramaKutusu) {
  aramaKutusu.addEventListener("input", filtreleVeCiz);
}

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor...");
  sayaciGuncelle();

  try {
    ilanlar = await ilanlariGetir(ADRES);
    filtreleVeCiz();
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

baslat();
