export function Settings(){
  const el = document.createElement("section");
  el.className = "card";
  el.innerHTML = `
    <h3>Ajustes</h3>
    <div class="small">MVP de ajustes. Futuro: idiomas por defecto, controles de audio, tema.</div>
  `;
  return el;
}
