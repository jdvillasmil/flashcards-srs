import { db } from "./Service/db.js";

export function EditorForm({deckId, card=null, onSaved}){
  const el = document.createElement("div");
  el.className = "card";
  const isEdit = !!card;
  el.innerHTML = `
    <h3>${isEdit?"Editar":"Nueva"} carta</h3>
    <div class="row">
      <div class="field">
        <label>Front</label>
        <input required name="front" value="${card?.front||""}" />
      </div>
      <div class="field">
        <label>Back</label>
        <input required name="back" value="${card?.back||""}" />
      </div>
      <div class="field">
        <label>Pista</label>
        <input name="hint" value="${card?.hint||""}" />
      </div>
    </div>
    <div class="footer-row">
      <button class="btn acc" data-save>Guardar</button>
    </div>
    <div class="small" role="alert" aria-live="polite" data-msg></div>
  `;
  el.querySelector("[data-save]").addEventListener("click", async ()=>{
    const front = el.querySelector('[name="front"]').value.trim();
    const back  = el.querySelector('[name="back"]').value.trim();
    if(!front || !back){
      return show("Front y Back son obligatorios");
    }
    const now = Date.now();
    const payload = {
      id: card?.id || crypto.randomUUID(),
      deckId, front, back, hint: el.querySelector('[name="hint"]').value.trim(),
      ease: card?.ease||2.5, interval: card?.interval||0, reps: card?.reps||0, lapses: card?.lapses||0,
      nextReview: card?.nextReview||now, createdAt: card?.createdAt||now, updatedAt: now
    };
    await db.putCard(payload);
    show("Guardado");
    onSaved?.(payload);
  });
  function show(t){ const m=el.querySelector("[data-msg]"); m.textContent=t; setTimeout(()=>m.textContent="",1500); }
  return el;
}
