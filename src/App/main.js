// Bootstrap + rutas. Slice minimal.

const subscribers = new Set();
export const store = {
  state: { ready: true },
  set(p){ store.state = { ...store.state, ...p }; subscribers.forEach(fn=>fn(store.state)); },
  subscribe(fn){ subscribers.add(fn); return ()=>subscribers.delete(fn); }
};

import { AppShell } from "../Components/AppShell/index.js";
import { routes, currentRoute, onRouteChange } from "../routes.js";
import { Dashboard } from "../Components/Dashboard/index.js";
import { Settings } from "../Components/Settings/index.js";

function render(){
  const r = currentRoute();
  const main = document.getElementById("content");
  if(!main) return;
  if(r === routes.dashboard){ Dashboard(); return; }
  if(r === routes.study){ main.innerHTML = `<div class="card"><strong>Study (WIP)</strong></div>`; return; }
  if(r === routes.settings){ Settings(); return; }
  location.hash = routes.dashboard;
}

(function bootstrap(){
  AppShell();
  render();
  onRouteChange(render);
})();
