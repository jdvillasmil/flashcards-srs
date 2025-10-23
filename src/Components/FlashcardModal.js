import { schedule } from "./Service/srs.js";
import { db } from "./Service/db.js";
import { FlashcardItem } from "./FlashcardItem.js";

export function FlashcardModal({cards, index=0, onClose}){
  let i = index;
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.setAttribute("role","dialog");
  backdrop.setAttribute("aria-modal","true");

  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
    <header>
      <div>Estudio <span class="small">(${i+1}/${cards.length})</span></div>
      <button class="btn" data-close aria-label="Cerrar (Esc)">Cerrar</button>
    </header>
    <section class="grid" data-host></section>
    <div class="footer-row">
      <button class="btn bad" data-grade="0" title="Again (A)">Again</button>
      <button class="btn warn" data-grade="1" title="Hard (H)">Hard</button>
      <button class="btn ok" data-grade="2" title="Good (G)">Good</button>
      <button class="btn" data-prev title="Prev (←)">←</button>
      <button class="btn" data-next title="Next (→)">→</button>
    </div>
  `;
  backdrop.appendChild(modal);

  const host = modal.querySelector("[data-host]");

  function draw(){
    host.innerHTML = "";
    modal.querySelector("header .small").textContent = `(${i+1}/${cards.length})`;
    const view = FlashcardItem({card:cards[i]});
    host.appendChild(view);
    view.focus();
  }
  draw();

  function nav(dir){
    i = (i + dir + cards.length) % cards.length;
    draw();
  }

  modal.addEventListener("click", async (e)=>{
    const b = e.target.closest("button"); if(!b) return;
    if(b.hasAttribute("data-close")){ close(); }
    if(b.dataset.prev){ nav(-1); }
    if(b.dataset.next){ nav(+1); }
    if(b.dataset.grade){
      const g = Number(b.dataset.grade);
      const updated = schedule(cards[i], g);
      await db.putCard(updated);
      nav(+1);
    }
  });

  function onKey(e){
    if(e.code==="Escape"){ e.preventDefault(); close(); }
    if(e.code==="ArrowLeft"){ e.preventDefault(); nav(-1); }
    if(e.code==="ArrowRight"){ e.preventDefault(); nav(+1); }
    if(e.code==="KeyA"){ e.preventDefault(); modal.querySelector('[data-grade="0"]').click(); }
    if(e.code==="KeyH"){ e.preventDefault(); modal.querySelector('[data-grade="1"]').click(); }
    if(e.code==="KeyG"){ e.preventDefault(); modal.querySelector('[data-grade="2"]').click(); }
  }
  setTimeout(()=>document.addEventListener("keydown", onKey), 0);

  function close(){
    document.removeEventListener("keydown", onKey);
    backdrop.remove();
    onClose?.();
  }

  return backdrop;
}
