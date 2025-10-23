import { db } from "./Service/db.js";

export function ImportExport(){
  const el = document.createElement("section");
  el.className = "card";
  el.innerHTML = `
    <h3>Import / Export</h3>
    <div class="row">
      <button class="btn" data-export>Export JSON</button>
      <input type="file" accept="application/json" data-file aria-label="Import JSON"/>
      <button class="btn acc" data-import>Importar</button>
    </div>
    <div class="small" data-msg></div>
  `;
  const msg = el.querySelector("[data-msg]");

  el.querySelector("[data-export]").addEventListener("click", async ()=>{
    const decks = await db.getDecks();
    const allCards = [];
    for(const d of decks){ (await db.getCardsByDeck(d.id)).forEach(c=>allCards.push(c)); }
    const data = {decks, cards: allCards, exportedAt: Date.now()};
    const blob = new Blob([JSON.stringify(data,null,2)], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "flashcards_export.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  el.querySelector("[data-import]").addEventListener("click", async ()=>{
    const f = el.querySelector("[data-file]").files[0];
    if(!f) return show("Selecciona un archivo JSON");
    const text = await f.text();
    let data;
    try{ data = JSON.parse(text); }catch{ return show("JSON invalido"); }
    if(!Array.isArray(data.decks)||!Array.isArray(data.cards)) return show("Estructura invalida");
    for(const d of data.decks){ await db.putDeck(d); }
    for(const c of data.cards){ await db.putCard(c); }
    show("Importacion exitosa");
  });

  function show(t){ msg.textContent=t; setTimeout(()=>msg.textContent="",2000); }

  return el;
}
