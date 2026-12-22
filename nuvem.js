/* Banco e login da loja.
   Com o Firebase ligado (firebase-applet-config.json na raiz), usa Firestore e login com Google.
   Sem ele, funciona em modo de demonstração e guarda tudo só neste navegador. */
import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, connectAuthEmulator, getAuth, onAuthStateChanged, signInWithCredential, signInWithPopup, signOut } from 'firebase/auth';
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, initializeFirestore, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';

const cfg = Object.values(import.meta.glob('/firebase-applet-config.json', { eager: true, import: 'default' }))[0];
export const temFirebase = !!(cfg && cfg.apiKey && cfg.projectId);

function comFirebase() {
  const app = initializeApp(cfg), auth = getAuth(app);
  const fs = initializeFirestore(app, { ignoreUndefinedProperties: true }, cfg.firestoreDatabaseId || '(default)');
  if (import.meta.env.VITE_EMULADOR) { // só para testes na própria máquina
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(fs, '127.0.0.1', 8080);
    window.__entra = email => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true })));
  }
  const um = s => ({ exists: s.exists(), data: () => s.data(), metadata: s.metadata });
  const varios = s => ({ docs: s.docs.map(um), metadata: s.metadata });
  return {
    doc: p => ({
      get: () => getDoc(doc(fs, p)).then(um),
      set: d => setDoc(doc(fs, p), d),
      delete: () => deleteDoc(doc(fs, p)),
      onSnapshot: (ok, erro) => onSnapshot(doc(fs, p), s => ok(um(s)), erro)
    }),
    collection: p => ({
      get: () => getDocs(collection(fs, p)).then(varios),
      onSnapshot: (ok, erro) => onSnapshot(collection(fs, p), s => ok(varios(s)), erro)
    }),
    async grava(lista) { // [[caminho, dados]], tudo ou nada, em grupos de até 400
      for (let i = 0; i < lista.length; i += 400) {
        const b = writeBatch(fs);
        lista.slice(i, i + 400).forEach(([p, d]) => b.set(doc(fs, p), d));
        await b.commit();
      }
    },
    entrar: () => signInWithPopup(auth, new GoogleAuthProvider()),
    sair: () => signOut(auth),
    // chama ok(true) quando a conta tem acesso ao painel; quem decide são as regras do banco
    aoMudar: ok => onAuthStateChanged(auth, async u => {
      if (!u) return ok(false, '');
      try { await getDoc(doc(fs, 'config/main')); ok(true, ''); }
      catch (e) {
        const negado = e.code === 'permission-denied';
        if (negado) await signOut(auth);
        ok(false, negado ? 'Esta conta não tem acesso ao painel.' : 'Não consegui falar com o banco. Tente de novo.');
      }
    })
  };
}

function demonstracao() {
  const K = 'lotus-demo-banco', copia = x => JSON.parse(JSON.stringify(x)), avisa = new Set();
  let B = {};
  try { B = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { /* começa vazio */ }
  const salva = () => { try { localStorage.setItem(K, JSON.stringify(B)); } catch (e) { /* sem espaço ou sem permissão */ } avisa.forEach(f => f()); };
  const um = d => ({ exists: d !== undefined, data: () => d && copia(d), metadata: { fromCache: false } });
  const parte = p => { const [c, id] = p.split('/'); return [B[c] ??= {}, id]; };
  const ouve = (le, ok) => { const f = () => ok(le()); avisa.add(f); queueMicrotask(f); return () => avisa.delete(f); };
  const le = p => { const [c, id] = parte(p); return um(c[id]); };
  const lista = p => ({ docs: Object.values(B[p] || {}).map(um), metadata: { fromCache: false } });
  let mudou = () => {};
  const S = 'lotus-demo-dentro', dentro = v => { try { v === undefined || sessionStorage.setItem(S, v); return sessionStorage.getItem(S) === '1'; } catch (e) { return v === '1'; } };
  return {
    doc: p => ({
      get: async () => le(p), onSnapshot: ok => ouve(() => le(p), ok),
      set: async d => { const [c, id] = parte(p); c[id] = copia(d); salva(); },
      delete: async () => { const [c, id] = parte(p); delete c[id]; salva(); }
    }),
    collection: p => ({ get: async () => lista(p), onSnapshot: ok => ouve(() => lista(p), ok) }),
    async grava(l) { l.forEach(([p, d]) => { const [c, id] = parte(p); c[id] = copia(d); }); salva(); },
    entrar: async () => { dentro('1'); mudou(true, ''); },
    sair: async () => { dentro(''); mudou(false, ''); },
    aoMudar: ok => { mudou = ok; queueMicrotask(() => ok(dentro(), '')); }
  };
}

export const banco = temFirebase ? comFirebase() : demonstracao();
