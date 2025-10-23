// Dashboard con EditorForm accesible para crear/editar cartas.
// Comentarios sin tildes.

import { db } from "../Service/db.js";
import { EditorForm } from "../EditorForm/index.js";

function debounce(fn, ms=250){
  let t; return (...args)=>{ clearTimeout(t); t = setTimeout(()=>fn(...args), ms); };
}

export async function Dashboard(){
  const main = document.getElementById("content");
  main.innerHTML = "";

  const shell = document.createElement("div");
  shell.className = "card";
  shell.innerHTML = `
    <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">
      <input type="search" placeholder="Buscar mazos..." aria-label="Buscar mazos" data-q>
      <button class="btn" data-new-deck>Nuevo mazo</button>
    </div>
    <div data-decks></div>
    <div style="margin-top:16px" data-deck-panel></div>
  `;
  main.appendChild(shell);

  const q = shell.querySelector("[data-q]");
  const decksZone = shell.querySelector("[data-decks]");
  const panel = shell.querySelector("[data-deck-panel]");

  async function drawDecks(){
    const decks = await db.getDecks();
    const term = (q.value||"").toLowerCase().trim();
    const list = !term? decks : decks.filter(d=>(d.name+" "+(d.tags||[]).join(" ")).toLowerCase().includes(term));
    decksZone.innerHTML = list.length ? list.map(d=>`
      <div class="card" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
        <div>
          <strong>${d.name}</strong>
          <div class="small">Base: ${d.baseLang} → Obj: ${d.targetLang}</div>
        </div>
        <div class="nav">
          <button class="btn" data-open="${d.id}">Abrir</button>
          <button class="btn" data-rename="${d.id}">Renombrar</button>
          <button class="btn" data-del="${d.id}">Eliminar</button>
        </div>
      </div>
    </div>
    `).join("") : `<div class="small">Sin mazos</div>`;
  }

  async function openDeck(deckId){
    const cards = await db.getCardsByDeck(deckId);
    panel.innerHTML = `
      <div class="card" data-deck-wrap>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">
          <input type="search" placeholder="Buscar cartas..." data-cq aria-label="Buscar cartas">
          <button class="btn acc" data-new-card>Nueva carta</button>
        </div>
        <div class="small">Cartas: ${cards.length}</div>
        <div data-form-zone></div>
        <div data-cards></div>
      </div>
    `;

    const cardsZone = panel.querySelector("[data-cards]");
    const cq = panel.querySelector("[data-cq]");
    const formZone = panel.querySelector("[data-form-zone]");

    async function drawCards(){
      const term = (cq.value||"").trim();
      const list = await db.searchCards(deckId, term);
      if(list.length === 0){
        cardsZone.innerHTML = `<div class="small">Sin resultados</div>`;
        return;
      }
      cardsZone.innerHTML = list.map(c=>`
        <div class="card" style="margin:8px 0;display:flex;justify-content:space-between;align-items:center">
          <div>
            <strong>${c.front}</strong> → ${c.back}
            <div class="small">ex:${c.example||"-"} | notes:${c.notes||"-"} | stars:${c.stars??"-"}</div>
          </div>
          <div class="nav">
            <button class="btn" data-edit="${c.id}">Editar</button>
            <button class="btn bad" data-del="${c.id}">Eliminar</button>
          </div>
        </div>
      `).join("");
    }
    await drawCards();

    function closeForm(){ formZone.innerHTML = ""; }

    panel.onclick = async (e)=>{
      const b = e.target.closest("button"); if(!b) return;

      if(b.dataset.newCard){
        formZone.innerHTML = "";
        const form = EditorForm({
          deckId,
          onSaved: async ()=>{ closeForm(); await drawCards(); },
          onCancel: ()=> closeForm()
        });
        formZone.appendChild(form);
        return;
      }

      if(b.dataset.edit){
        const id = b.dataset.edit;
        const list = await db.getCardsByDeck(deckId);
        const card = list.find(x=>x.id===id); if(!card) return;
        formZone.innerHTML = "";
        const form = EditorForm({
          deckId,
          card,
          onSaved: async ()=>{ closeForm(); await drawCards(); },
          onCancel: ()=> closeForm()
        });
        formZone.appendChild(form);
        return;
      }

      if(b.dataset.del){
        if(confirm("Eliminar carta?")){ await db.deleteCard(b.dataset.del); await drawCards(); }
      }
    };

    cq?.addEventListener("input", debounce(drawCards, 250));
  }

  shell.onclick = async (e)=>{
    const b = e.target.closest("button"); if(!b) return;

    if(b.dataset.newDeck){
      const name = prompt("Nombre del mazo:")?.trim(); if(!name) return;
      await db.putDeck({ name });
      await drawDecks();
    }
    if(b.dataset.open){ await openDeck(b.dataset.open); }
    if(b.dataset.rename){
      const id = b.dataset.rename;
      const decks = await db.getDecks();
      const dk = decks.find(d=>d.id===id); if(!dk) return;
      const name = prompt("Nuevo nombre:", dk.name)?.trim(); if(!name) return;
      await db.putDeck({ ...dk, name });
      await drawDecks();
    }
    if(b.dataset.del){
      if(confirm("Eliminar mazo y sus cartas?")){ await db.deleteDeck(b.dataset.del); panel.innerHTML=""; await drawDecks(); }
    }
  };

  q.addEventListener("input", debounce(drawDecks, 250));
  await db.seedIfEmpty();
  await drawDecks();
}
