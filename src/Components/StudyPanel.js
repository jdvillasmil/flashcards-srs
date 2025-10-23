import { db } from "./Service/db.js";
import { FlashcardModal } from "./FlashcardModal.js";

export function StudyPanel({deckId}){
  const el = document.createElement("section");
  el.className = "card";
  el.innerHTML = `
    <div class="toolbar">
      <select data-deck aria-label="Seleccionar mazo"></select>
      <select data-mode aria-label="Modo de estudio">
        <option value="due">Pendientes (SRS)</option>
        <option value="all">Todos</option>
      </select>
      <button class="btn acc" data-study>Estudiar</button>
    </div>
    <div class="small" data-info></div>
  `;
  const deckSel = el.querySelector("[data-deck]");
  const info = el.querySelector("[data-info]");

  (async ()=>{
    const decks = await db.getDecks();
    deckSel.innerHTML = decks.map(d=>`<option value="${d.id}" ${deckId===d.id?"selected":""}>${d.name}</option>`).join("");
    await updateInfo();
  })();

  async function updateInfo(){
    const id = deckSel.value;
    const cards = await db.getCardsByDeck(id);
    const due = cards.filter(c=>c.nextReview<=Date.now());
    info.textContent = `Cartas: ${cards.length} | Pendientes: ${due.length}`;
  }

  el.addEventListener("change", updateInfo);

  el.querySelector("[data-study]").addEventListener("click", async ()=>{
    const id = deckSel.value;
    let cards = await db.getCardsByDeck(id);
    const mode = el.querySelector("[data-mode]").value;
    if(mode==="due"){ cards = cards.filter(c=>c.nextReview<=Date.now()); }
    if(cards.length===0){ alert("No hay cartas para estudiar"); return; }
    document.body.appendChild(FlashcardModal({cards, onClose: updateInfo}));
  });

  return el;
}
