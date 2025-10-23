// IndexedDB CRUD completo + seed + settings
// Comentarios sin tildes.

export const DB = {
  NAME: "flashcards_db",
  VER: 2,
  STORES: {
    DECKS: "decks",
    CARDS: "cards",
    AUDIO: "audio",
    SETTINGS: "settings" // keyPath: id (unico: "app")
  }
};

function openDB(){
  return new Promise((resolve,reject)=>{
    const req = indexedDB.open(DB.NAME, DB.VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      // v1 stores
      if(!db.objectStoreNames.contains(DB.STORES.DECKS)){
        const os = db.createObjectStore(DB.STORES.DECKS, { keyPath: "id" });
        os.createIndex("by_updatedAt","updatedAt");
      }
      if(!db.objectStoreNames.contains(DB.STORES.CARDS)){
        const os = db.createObjectStore(DB.STORES.CARDS, { keyPath: "id" });
        os.createIndex("by_deckId","deckId");
        os.createIndex("by_nextReview","nextReview");
      }
      if(!db.objectStoreNames.contains(DB.STORES.AUDIO)){
        db.createObjectStore(DB.STORES.AUDIO, { keyPath: "id" });
      }
      // v2 store
      if(!db.objectStoreNames.contains(DB.STORES.SETTINGS)){
        db.createObjectStore(DB.STORES.SETTINGS, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx(store, mode, fn){
  const db = await openDB();
  return new Promise((resolve,reject)=>{
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = ()=>resolve(out);
    t.onerror = ()=>reject(t.error);
  });
}

// helpers
const now = () => Date.now();
const uid = () => crypto.randomUUID();

// VALIDATIONS
function assertCardFields(payload){
  const front = (payload.front||"").trim();
  const back = (payload.back||"").trim();
  const example = (payload.example||"").trim();
  const notes = (payload.notes||"").trim();
  const stars = payload.stars;

  if(front.length < 1 || front.length > 100) throw new Error("front debe tener 1-100 chars");
  if(back.length < 1 || back.length > 50) throw new Error("back debe tener 1-50 chars");
  if(example.length > 200) throw new Error("example debe ser <=200 chars");
  if(notes.length > 150) throw new Error("notes debe ser <=150 chars");
  if(stars !== undefined){
    if(!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error("stars debe ser entero 1-5");
  }
}

export const db = {
  // SETTINGS
  async getSettings(){
    return tx(DB.STORES.SETTINGS,"readonly",s=>new Promise(res=>{
      const r = s.get("app"); r.onsuccess=()=>res(r.result||null);
    }));
  },
  async saveSettings(partial){
    const cur = await this.getSettings();
    const data = {
      id:"app",
      baseLang: cur?.baseLang || "es",
      targetLang: cur?.targetLang || "en",
      dailyGoal: cur?.dailyGoal || 20,
      theme: cur?.theme || "dark",
      ...partial,
      updatedAt: now()
    };
    return tx(DB.STORES.SETTINGS,"readwrite",s=>s.put(data));
  },

  // DECKS
  async getDecks(){
    return tx(DB.STORES.DECKS,"readonly",s=>new Promise(res=>{
      const out=[]; s.openCursor().onsuccess=e=>{
        const c=e.target.result; if(c){ out.push(c.value); c.continue(); } else res(out);
      };
    }));
  },
  async putDeck(deck){
    const payload = {
      id: deck.id || uid(),
      name: String(deck.name||"").trim() || "Nuevo mazo",
      baseLang: deck.baseLang || "es",
      targetLang: deck.targetLang || "en",
      tags: Array.isArray(deck.tags)? deck.tags : [],
      createdAt: deck.createdAt || now(),
      updatedAt: now()
    };
    return tx(DB.STORES.DECKS,"readwrite",s=>s.put(payload));
  },
  async deleteDeck(id){
    // borra tambien cartas del mazo
    const cards = await this.getCardsByDeck(id);
    await tx(DB.STORES.CARDS,"readwrite",s=>cards.forEach(c=>s.delete(c.id)));
    return tx(DB.STORES.DECKS,"readwrite",s=>s.delete(id));
  },

  // CARDS
  async getCardsByDeck(deckId){
    return tx(DB.STORES.CARDS,"readonly",s=>new Promise(res=>{
      const idx = s.index("by_deckId"); const out=[];
      idx.openCursor(IDBKeyRange.only(deckId)).onsuccess=e=>{
        const c=e.target.result; if(c){ out.push(c.value); c.continue(); } else res(out);
      };
    }));
  },
  async searchCards(deckId, query){
    const all = await this.getCardsByDeck(deckId);
    const q = (query||"").toLowerCase().trim();
    if(!q) return all;
    return all.filter(c=>
      (c.front||"").toLowerCase().includes(q) ||
      (c.back||"").toLowerCase().includes(q) ||
      (c.example||"").toLowerCase().includes(q) ||
      (c.notes||"").toLowerCase().includes(q)
    );
  },
  async putCard(card){
    // aplica validaciones
    assertCardFields(card);
    const payload = {
      id: card.id || uid(),
      deckId: card.deckId,
      front: card.front.trim(),
      back: card.back.trim(),
      example: (card.example||"").trim(),
      notes: (card.notes||"").trim(),
      stars: Number.isInteger(card.stars)? card.stars : undefined,
      ease: card.ease ?? 2.5,
      interval: card.interval ?? 0,
      reps: card.reps ?? 0,
      lapses: card.lapses ?? 0,
      nextReview: card.nextReview ?? now(),
      createdAt: card.createdAt || now(),
      updatedAt: now()
    };
    if(!payload.deckId) throw new Error("deckId requerido");
    return tx(DB.STORES.CARDS,"readwrite",s=>s.put(payload));
  },
  async deleteCard(id){
    return tx(DB.STORES.CARDS,"readwrite",s=>s.delete(id));
  },

  // AUDIO (stubs basicos)
  async putAudio({id, blob}){ return tx(DB.STORES.AUDIO,"readwrite",s=>s.put({id, blob})); },
  async getAudio(id){ return tx(DB.STORES.AUDIO,"readonly",s=>new Promise(res=>{ const r=s.get(id); r.onsuccess=()=>res(r.result?.blob||null);})); },

  // SEED
  async seedIfEmpty(){
    const decks = await this.getDecks();
    if(decks.length) return;
    const d1 = { name:"Basico - saludos", baseLang:"es", targetLang:"en", tags:["inicio"] };
    const d2 = { name:"Viajes", baseLang:"es", targetLang:"en", tags:["viaje"] };
    await this.putDeck(d1); await this.putDeck(d2);
    const all = await this.getDecks();
    const deckMap = Object.fromEntries(all.map(d=>[d.name,d]));
    await this.putCard({ deckId:deckMap["Basico - saludos"].id, front:"Hola", back:"Hello", example:"Hola, como estas?", notes:"", stars:3 });
    await this.putCard({ deckId:deckMap["Basico - saludos"].id, front:"Gracias", back:"Thank you", example:"Muchas gracias", notes:"", stars:4 });
    await this.saveSettings({}); // inicial
  }
};
