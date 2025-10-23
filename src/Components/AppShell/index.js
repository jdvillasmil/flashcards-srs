// AppShell: layout basico con header y contenedor de vistas.
// Comentarios sin tildes.

import { routes, goto, currentRoute } from "../../routes.js";

export function AppShell(){
  const root = document.querySelector("[data-app-root]");
  root.innerHTML = `
    <a href="#content" class="skip-link">Saltar al contenido</a>
    <div class="app-shell" role="application" aria-label="Flashcards SRS App">
      <header class="app-header">
        <h1 class="app-title">Flashcards SRS</h1>
        <div class="header-actions">
          <input class="search" type="search" placeholder="Buscar (placeholder)" aria-label="Buscar" />
          <nav class="nav" aria-label="Main">
            <button class="btn nav-btn" data-route="${routes.dashboard}">Dashboard</button>
            <button class="btn nav-btn" data-route="${routes.study}">Estudio</button>
            <button class="btn nav-btn" data-route="${routes.settings}">Ajustes</button>
          </nav>
        </div>
      </header>
      <main id="content" class="content" tabindex="-1"></main>
    </div>
  `;

  function focusMain(){ setTimeout(()=>document.getElementById("content")?.focus(), 0); }

  function updateAriaCurrent(){
    const r = currentRoute();
    root.querySelectorAll(".nav-btn").forEach(btn=>{
      const is = btn.getAttribute("data-route") === r;
      if(is) btn.setAttribute("aria-current","page"); else btn.removeAttribute("aria-current");
    });
  }

  // nav clicks
  root.querySelectorAll("[data-route]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      goto(btn.getAttribute("data-route"));
      focusMain();
    });
  });

  // hotkeys globales basicos: Alt+1/2/3
  window.addEventListener("keydown",(e)=>{
    if(e.altKey && !e.shiftKey && !e.ctrlKey){
      if(e.code==="Digit1"){ goto(routes.dashboard); focusMain(); }
      if(e.code==="Digit2"){ goto(routes.study); focusMain(); }
      if(e.code==="Digit3"){ goto(routes.settings); focusMain(); }
    }
  });

  updateAriaCurrent();
  // en cambios de ruta: actualizar aria-current y foco
  window.addEventListener("hashchange", ()=>{
    updateAriaCurrent();
    focusMain();
  }, { passive:true });
}
