import { db } from "../Service/db.js";

export async function Settings(){
  const main = document.getElementById("content");
  main.innerHTML = "";

  const cur = await db.getSettings() || { baseLang:"es", targetLang:"en", dailyGoal:20, theme:"dark" };

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h3>Ajustes</h3>
    <div style="display:grid;gap:10px;max-width:520px">
      <label>Base language
        <input type="text" data-base value="${cur.baseLang||""}" maxlength="10">
      </label>
      <label>Target language
        <input type="text" data-target value="${cur.targetLang||""}" maxlength="10">
      </label>
      <label>Daily goal (cards)
        <input type="number" data-goal value="${cur.dailyGoal||20}" min="1" max="200">
      </label>
      <label>Theme
        <select data-theme>
          <option ${cur.theme==="dark"?"selected":""}>dark</option>
          <option ${cur.theme==="light"?"selected":""}>light</option>
        </select>
      </label>
      <div>
        <button class="btn" data-save>Guardar</button>
        <span class="small" data-msg></span>
      </div>
    </div>
  `;
  main.appendChild(card);

  card.querySelector("[data-save]").addEventListener("click", async ()=>{
    const baseLang = card.querySelector("[data-base]").value.trim() || "es";
    const targetLang = card.querySelector("[data-target]").value.trim() || "en";
    const dailyGoal = Math.max(1, Math.min(200, Number(card.querySelector("[data-goal]").value)||20));
    const theme = card.querySelector("[data-theme]").value;
    await db.saveSettings({ baseLang, targetLang, dailyGoal, theme });
    const msg = card.querySelector("[data-msg]");
    msg.textContent = "Guardado";
    setTimeout(()=>msg.textContent="",1500);
  });
}
