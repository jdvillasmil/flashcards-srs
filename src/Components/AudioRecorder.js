import { recordOnce } from "./Service/audio.js";
import { db } from "./Service/db.js";

export function AudioRecorder({cardId}){
  const el = document.createElement("div");
  el.className = "row";
  el.innerHTML = `
    <button class="btn" data-rec>Grabar 2s</button>
    <audio controls data-audio hidden></audio>
  `;
  const audio = el.querySelector("[data-audio]");
  el.querySelector("[data-rec]").addEventListener("click", async ()=>{
    try{
      const blob = await recordOnce(2000);
      const id = cardId || crypto.randomUUID();
      await db.putAudio({id, blob});
      audio.src = URL.createObjectURL(blob);
      audio.hidden = false;
    }catch(e){ alert("No se pudo grabar audio"); }
  });
  return el;
}
