// Router por hash para hosting estatico.
// Rutas previstas: #/dashboard (default), #/settings, #/study
export const routes = {
  dashboard: "#/dashboard",
  settings: "#/settings",
  study: "#/study"
};

export function currentRoute(){
  return location.hash || routes.dashboard;
}

export function goto(route){
  if(location.hash !== route) location.hash = route;
}

export function onRouteChange(handler){
  window.addEventListener("hashchange", handler);
}
