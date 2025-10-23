// Busqueda y normalizacion
export function normalize(s){ return (s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,""); }
export function match(items, q, keys){
  const n = normalize(q.trim());
  if(!n) return items;
  return items.filter(it=>keys.some(k=>normalize(String(it[k]||"")).includes(n)));
}
