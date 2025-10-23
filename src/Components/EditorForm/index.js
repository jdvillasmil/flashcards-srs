// EditorForm: crear/editar carta con validaciones accesibles.
// Mensajes sin tildes. Comentarios sin tildes.

import { db } from "../Service/db.js";

function clampStars(v){
  if(v==="" || v===undefined || v===null) return undefined;
  const n = Number(v);
  if(!Number.isInteger(n)) return NaN;
  return Math.min(5, Math.max(1, n));
}

function setError(inputEl, msg, errEl, live){
  const id = errEl.id;
  if(msg){
    inputEl.setAttribute("aria-invalid","true");
    inputEl.setAttribute("aria-describedby", id);
    errEl.textContent = msg;
    if(live){ live.textContent = msg; setTimeout(()=>live.textContent="", 1000); }
  }else{
    inputEl.removeAttribute("aria-invalid");
    inputEl.removeAttribute("aria-describedby");
    errEl.textContent = "";
  }
}

export function EditorForm({deckId, card=null, onSaved, onCancel}){
  const isEdit = !!card;
  const el = document.createElement("section");
  el.className = "card";
  el.innerHTML = `
    <h3>${isEdit? "Editar carta" : "Nueva carta"}</h3>
    <form novalidate data-form>
      <div class="form-row">
        <div class="field">
          <label for="base">Base (front) 1-100</label>
          <input id="base" name="base" maxlength="100" value="${card?.front??""}" />
          <div id="err-base" class="err"></div>
        </div>
        <div class="field">
          <label for="target">Target (back) 1-50</label>
          <input id="target" name="target" maxlength="50" value="${card?.back??""}" />
          <div id="err-target" class="err"></div>
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="example">Example <=200</label>
          <textarea id="example" name="example" maxlength="200" rows="3">${card?.example??""}</textarea>
          <div id="err-example" class="err"></div>
        </div>
        <div class="field">
          <label for="notes">Notes <=150</label>
          <textarea id="notes" name="notes" maxlength="150" rows="3">${card?.notes??""}</textarea>
          <div id="err-notes" class="err"></div>
        </div>
        <div class="field" style="max-width:160px">
          <label for="stars">Stars 1-5 (opcional)</label>
          <input id="stars" name="stars" type="number" min="1" max="5" inputmode="numeric" value="${card?.stars??""}"/>
          <div id="err-stars" class="err"></div>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn acc" type="submit">${isEdit? "Guardar" : "Crear"}</button>
        <button class="btn" type="button" data-cancel>Cancelar</button>
        <span class="small" aria-live="polite" data-live></span>
      </div>
    </form>
  `;

  const form = el.querySelector("[data-form]");
  const live = el.querySelector("[data-live]");

  const $ = sel => form.querySelector(sel);
  const inputs = {
    base: $("#base"),
    target: $("#target"),
    example: $("#example"),
    notes: $("#notes"),
    stars: $("#stars")
  };
  const errs = {
    base: $("#err-base"),
    target: $("#err-target"),
    example: $("#err-example"),
    notes: $("#err-notes"),
    stars: $("#err-stars")
  };

  function validate(){
    let ok = true;

    const baseVal = String(inputs.base.value||"").trim();
    if(baseVal.length < 1) { setError(inputs.base, "Base es requerido", errs.base, live); ok = false; }
    else if(baseVal.length > 100){ setError(inputs.base, "Base max 100 chars", errs.base, live); ok = false; }
    else setError(inputs.base, "", errs.base, live);

    const targetVal = String(inputs.target.value||"").trim();
    if(targetVal.length < 1) { setError(inputs.target, "Target es requerido", errs.target, live); ok = false; }
    else if(targetVal.length > 50){ setError(inputs.target, "Target max 50 chars", errs.target, live); ok = false; }
    else setError(inputs.target, "", errs.target, live);

    const exVal = String(inputs.example.value||"").trim();
    if(exVal.length > 200){ setError(inputs.example, "Example max 200 chars", errs.example, live); ok = false; }
    else setError(inputs.example, "", errs.example, live);

    const notesVal = String(inputs.notes.value||"").trim();
    if(notesVal.length > 150){ setError(inputs.notes, "Notes max 150 chars", errs.notes, live); ok = false; }
    else setError(inputs.notes, "", errs.notes, live);

    const starsRaw = String(inputs.stars.value||"").trim();
    if(starsRaw !== ""){
      const st = clampStars(starsRaw);
      if(Number.isNaN(st)){ setError(inputs.stars, "Stars debe ser entero 1-5", errs.stars, live); ok = false; }
      else if(st < 1 || st > 5){ setError(inputs.stars, "Stars fuera de rango 1-5", errs.stars, live); ok = false; }
      else setError(inputs.stars, "", errs.stars, live);
    }else{
      setError(inputs.stars, "", errs.stars, live);
    }

    return ok;
  }

  // Validacion on-blur para feedback temprano
  Object.values(inputs).forEach(inp=>{
    inp.addEventListener("blur", validate);
    inp.addEventListener("input", (e)=>{
      // limpiar error en tiempo real si vuelve al rango
      validate();
    });
  });

  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    if(!validate()){
      // enfoca el primer campo invalido
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      firstInvalid?.focus();
      return;
    }
    try{
      const payload = {
        id: card?.id,
        deckId,
        front: String(inputs.base.value).trim(),
        back: String(inputs.target.value).trim(),
        example: String(inputs.example.value||"").trim(),
        notes: String(inputs.notes.value||"").trim(),
        stars: (String(inputs.stars.value||"").trim()==="") ? undefined : Number(inputs.stars.value)
      };
      await db.putCard(payload);
      live.textContent = isEdit? "Guardado" : "Creado";
      onSaved?.();
    }catch(err){
      const msg = String(err?.message||err||"Error");
      // Mapeo a mensajes claros
      if(msg.includes("front")) setError(inputs.base, "Base 1-100 requerido", errs.base, live);
      else if(msg.includes("back")) setError(inputs.target, "Target 1-50 requerido", errs.target, live);
      else if(msg.includes("example")) setError(inputs.example, "Example max 200 chars", errs.example, live);
      else if(msg.includes("notes")) setError(inputs.notes, "Notes max 150 chars", errs.notes, live);
      else if(msg.includes("stars")) setError(inputs.stars, "Stars entero 1-5", errs.stars, live);
      else { live.textContent = msg; }
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      firstInvalid?.focus();
    }
  });

  el.querySelector("[data-cancel]").addEventListener("click", ()=>{
    onCancel?.();
  });

  // Foco inicial accesible
  setTimeout(()=>inputs.base.focus(), 0);

  return el;
}
