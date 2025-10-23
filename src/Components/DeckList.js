import { db } from "./Service/db.js";

export async function DeckList({onOpen, onCreate}){
  const decks = await db.getDecks();
  const el = document.createElement("section");
  el.className = "card";
  el.innerHTML = `
    <div class="toolbar">
      <input type="search" placeholder="Buscar mazos..." aria-label="Buscar mazos" />
      <button class="btn acc" data-act="create">Nuevo mazo</button>
    </div>
    <div class="grid-cards" data-grid></div>
  `;
  const grid = el.querySelector("[data-grid]");
  const draw = (list)=> {
    grid.innerHTML = "";
    list.forEach(d=>{
      const item = document.createElement("div");
      item.className = "card";
      item.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <strong>${d.name}</strong>
            <div class="small">Base: ${d.baseLang} → Objetivo: ${d.targetLang}</div>
            <div class="row small">
              ${(d.tags||[]).map(t=>`<span class="tag">${t}</span>`).join("")}
            </div>
          </div>
          <div class="row">
            <button class="btn" data-open="${d.id}">Abrir</button>
            <button class="btn bad" data-del="${d.id}" aria-label="Eliminar mazo">Eliminar</button>
          </div>
        </div>
      `;
      grid.appendChild(item);
    });
  };
  draw(decks);

  el.querySelector("input[type=search]").addEventListener("input", async e=>{
    const q = e.target.value.toLowerCase();
    const all = await db.getDecks();
    const filt = all.filter(d=>(d.name+" "+(d.tags||[]).join(" ")).toLowerCase().includes(q));
    draw(filt);
  });

  el.addEventListener("click", async e=>{
    const tgt = e.target.closest("button");
    if(!tgt) return;
    if(tgt.dataset.act==="create"){
      const name = prompt("Nombre del mazo:");
      if(!name) return;
      const now=Date.now();
      await db.putDeck({id:crypto.randomUUID(), name, baseLang:"es", targetLang:"en", tags:[], createdAt:now, updatedAt:now});
      return DeckList({onOpen, onCreate}).then(n=>el.replaceWith(n));
    }
    if(tgt.dataset.open){ onOpen?.(tgt.dataset.open); }
    if(tgt.dataset.del){
      if(confirm("Eliminar mazo y sus cartas?")){ await db.deleteDeck(tgt.dataset.del); DeckList({onOpen}).then(n=>el.replaceWith(n)); }
    }
  });

  return el;
}
