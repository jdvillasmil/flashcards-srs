export function FlashcardItem({card, onFlip}){
  const wrap = document.createElement("div");
  wrap.className = "flashcard card";
  wrap.setAttribute("role","group");
  wrap.setAttribute("aria-label","Flashcard");
  wrap.innerHTML = `
    <div class="flashcard-inner">
      <div class="flash-face flash-front">
        <div><strong>${card.front}</strong></div>
        <div class="small">${card.hint||""}</div>
      </div>
      <div class="flash-face flash-back">
        <div><strong>${card.back}</strong></div>
      </div>
    </div>
  `;
  wrap.addEventListener("click", ()=>{ wrap.classList.toggle("is-flipped"); onFlip?.(); });
  wrap.addEventListener("keydown", (e)=>{
    if(e.code==="Space"||e.code==="Enter"){ e.preventDefault(); wrap.click(); }
  });
  wrap.tabIndex = 0;
  return wrap;
}
