import { db } from "./Service/db.js";
import { DeckList } from "./DeckList.js";
import { EditorForm } from "./EditorForm.js";
import { StudyPanel } from "./StudyPanel.js";
import { ImportExport } from "./ImportExport.js";

export async function Dashboard(){
  const main = document.getElementById("content");
  main.innerHTML = "";
  const row = document.createElement("div");
  row.className = "grid";
  main.appendChild(row);

  const decks = await DeckList({
    onOpen: async (deckId)=> openDeck(deckId)
  });
  row.appendChild(decks);

  const ie = ImportExport();
  row.appendChild(ie);

  async function openDeck(deckId){
    const panel = document.createElement("div");
    panel.className = "grid";
    panel.appendChild( await StudyPanel({deckId}) );

    // listado y editor simple
    const list = document.createElement("section");
    list.className = "card";
    list.innerHTML = `
      <div class="toolbar">
        <input type="search" placeholder="Buscar cartas..." />
        <button class="btn acc" data-new>Nueva carta</button>
      </div>
      <div class="grid" data-list></div>
    `;
    panel.appendChild(list);

    async function draw(){
      const q = list.querySelector("input").value||"";
      const cards = await db.searchCards(deckId, q);
      const zone = list.querySelector("[data-list]");
      zone.innerHTML = "";
      cards.forEach(c=>{
        const row = document.createElement("div");
        row.className = "card";
        row.innerHTML = `
          <div class="row" style="justify-content:space-between;align-items:center">
            <div>
              <strong>${c.front}</strong> → ${c.back}
              <div class="small">Ease ${c.ease.toFixed(2)} | iv ${c.interval} | reps ${c.reps} | next ${new Date(c.nextReview).toLocaleDateString()}</div>
            </div>
            <div class="row">
              <button class="btn" data-edit="${c.id}">Editar</button>
              <button class="btn bad" data-del="${c.id}">Eliminar</button>
            </div>
          </div>
        `;
        zone.appendChild(row);
      });
    }
    await draw();

    list.addEventListener("input", draw);
    list.addEventListener("click", async e=>{
      const b = e.target.closest("button"); if(!b) return;
      if(b.dataset.new){
        const form = EditorForm({deckId, onSaved:()=>{ draw(); form.remove(); }});
        panel.insertBefore(form, list);
      }
      if(b.dataset.edit){
        const cards = await db.getCardsByDeck(deckId);
        const card = cards.find(x=>x.id===b.dataset.edit);
        const form = EditorForm({deckId, card, onSaved:()=>{ draw(); form.remove(); }});
        panel.insertBefore(form, list);
      }
      if(b.dataset.del){
        if(confirm("Eliminar carta?")){ await db.deleteCard(b.dataset.del); await draw(); }
      }
    });

    main.innerHTML = "";
    main.appendChild(panel);
    main.focus();
  }
}
