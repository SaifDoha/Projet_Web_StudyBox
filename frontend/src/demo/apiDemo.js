// Mode démo : remplace l'API NestJS par une API simulée dans le navigateur.
// Activé uniquement avec VITE_DEMO=1. Les données restent dans localStorage.
import { BASE_URL, definirUrlDocument } from "../api/api";
import { donneesInitiales, REVISION_EXEMPLE, UTILISATEUR_DEMO } from "./donnees";
import { garderFichier, supprimerFichier, urlFichier } from "./fichiers";

const CLE = "studybox-demo";
const PALETTE = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b"];

function charger() {
  try {
    return JSON.parse(localStorage.getItem(CLE)) ?? donneesInitiales();
  } catch {
    return donneesInitiales();
  }
}

let db = charger();
const enregistrer = () => {
  try { localStorage.setItem(CLE, JSON.stringify(db)); } catch { /* stockage indisponible */ }
};
const dateCourte = (d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
const nouvelId = () => ++db.prochainId;
const publique = ({ id, name, size, type, date }) => ({ id, name, size, type, date });
const trouver = (liste, id) => liste.find((x) => x.id === Number(id));
const retirer = (cle, id) => { db[cle] = db[cle].filter((x) => x.id !== Number(id)); };
// Même forme que toReact() côté NestJS : « nom » devient « name », « couleur » devient « color ».
const avecDocs = ({ nom, couleur, ...m }) => ({
  ...m, name: nom, color: couleur,
  createdAt: new Date(m.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
  docs: db.documents.filter((d) => d.moduleId === m.id).map(publique),
});

function modifier(liste, id, corps) {
  const element = trouver(liste, id);
  if (!element) return null;
  Object.assign(element, corps, { id: element.id });
  return element;
}

// Réduit la photo à 256 px pour qu'elle tienne dans localStorage.
async function enDataUrl(image) {
  const source = await createImageBitmap(image);
  const cote = Math.min(source.width, source.height);
  const toile = document.createElement("canvas");
  toile.width = toile.height = 256;
  toile.getContext("2d").drawImage(
    source, (source.width - cote) / 2, (source.height - cote) / 2, cote, cote, 0, 0, 256, 256);
  return toile.toDataURL("image/jpeg", 0.85);
}

function duree(minutes) {
  const h = Math.floor(minutes / 60);
  return h ? `${h}h ${minutes % 60}min` : `${minutes}min`;
}

function profil() {
  const totalMinutes = db.modules.reduce((s, m) => s + Number(m.totalHours ?? 0), 0);
  const moyenne = db.modules.length
    ? Math.round(db.modules.reduce((s, m) => s + Number(m.progress ?? 0), 0) / db.modules.length) : 0;
  return {
    id: 1, ...db.profil,
    initials: db.profil.name.split(" ").map((n) => n[0]).join("").toUpperCase(),
    joinDate: "septembre 2026", streak: 5,
    stats: { modules: db.modules.length, documents: db.documents.length, heures: duree(totalMinutes), progression: moyenne },
    modulesProgress: db.modules.map((m, i) => ({
      name: m.nom, progress: Number(m.progress ?? 0), color: m.couleur || PALETTE[i % PALETTE.length],
      docs: db.documents.filter((d) => d.moduleId === m.id).length, totalMinutes: Number(m.totalHours ?? 0),
    })),
    recentActivity: db.documents.slice(-5).map((d) => ({
      text: `Document ajouté dans ${trouver(db.modules, d.moduleId)?.nom ?? "un module"} — ${d.name}`, time: d.date,
    })),
    badges: [{ label: "Série de 5j", color: "#f97316" }, { label: `${db.modules.length} Modules`, color: "#8b5cf6" }],
    heatmap: Array.from({ length: 28 }, (_, i) => (i * 37) % 90),
  };
}

const routes = [
  ["POST", /^\/auth\/login$/, ({ corps }) => {
    if (corps.email) db.profil.email = corps.email;
    const { name, email, level, school } = db.profil;
    return { success: true, message: "Connexion réussie", user: { id: 1, nomComplet: name, email, niveau: level, ecole: school } };
  }],
  // Comme l'API NestJS, ces routes répondent par le texte brut « ok ».
  // Le mot de passe saisi n'est jamais enregistré.
  ["POST", /^\/auth\/register$/, ({ corps }) => {
    if (!corps.nomComplet || !corps.email) return "Nom et e-mail obligatoires";
    Object.assign(db.profil, { name: corps.nomComplet, email: corps.email });
    return "ok";
  }],
  ["POST", /^\/auth\/(envoyer-code|renvoyer-code|verify-code|changer-password)$/, () => "ok"],

  ["GET", /^\/modules$/, () => db.modules.map(avecDocs)],
  ["POST", /^\/modules$/, ({ corps }) => {
    const { name, color, ...reste } = corps;
    const maintenant = new Date().toISOString();
    const m = { progress: 0, totalHours: 0, createdAt: maintenant, lastActivity: maintenant, ...reste, nom: name ?? reste.nom, couleur: color ?? reste.couleur ?? PALETTE[0], id: nouvelId() };
    db.modules.push(m); return avecDocs(m);
  }],
  ["GET", /^\/modules\/(\d+)$/, ({ p }) => avecDocs(trouver(db.modules, p[1]))],
  ["PUT", /^\/modules\/(\d+)$/, ({ p, corps }) => {
    const { name, color, ...reste } = corps;
    delete reste.docs;
    delete reste.createdAt;
    return avecDocs(modifier(db.modules, p[1], { ...reste, ...(name && { nom: name }), ...(color && { couleur: color }) }));
  }],
  ["DELETE", /^\/modules\/(\d+)$/, ({ p }) => { retirer("modules", p[1]); return { success: true }; }],

  ["GET", /^\/modules\/(\d+)\/documents$/, ({ p }) => db.documents.filter((d) => d.moduleId === Number(p[1])).map(publique)],
  ["GET", /^\/modules\/\d+\/documents\/(\d+)\/text$/, ({ p }) => ({ text: trouver(db.documents, p[1])?.texte ?? "" })],
  ["DELETE", /^\/modules\/\d+\/documents\/(\d+)$/, async ({ p }) => {
    retirer("documents", p[1]);
    await supprimerFichier(Number(p[1]));
    return { message: "Document supprimé" };
  }],
  ["POST", /^\/modules\/(\d+)\/documents$/, async ({ p, formulaire }) => {
    const fichier = formulaire.get("file");
    const extension = fichier.name.split(".").pop().toLowerCase();
    const texte = ["txt", "md", "csv"].includes(extension)
      ? (await fichier.text()).slice(0, 4000)
      : `La démo n'extrait pas le texte des fichiers ${extension.toUpperCase()}. Dans l'application complète, le serveur lit les PDF et les DOCX.`;
    const doc = {
      id: nouvelId(), moduleId: Number(p[1]), name: fichier.name, size: fichier.size,
      type: extension.toUpperCase(), date: dateCourte(new Date()), texte,
    };
    await garderFichier(doc.id, fichier);
    db.documents.push(doc);
    return publique(doc);
  }],

  ["GET", /^\/tasks$/, ({ query }) => db.tasks.filter((t) => !query.get("day") || t.dayKey === query.get("day"))],
  ["POST", /^\/tasks$/, ({ corps }) => { const t = { done: false, ...corps, id: nouvelId() }; db.tasks.push(t); return t; }],
  ["PATCH", /^\/tasks\/(\d+)\/toggle$/, ({ p }) => { const t = trouver(db.tasks, p[1]); t.done = !t.done; return t; }],
  ["PUT", /^\/tasks\/(\d+)$/, ({ p, corps }) => modifier(db.tasks, p[1], corps)],
  ["DELETE", /^\/tasks\/(\d+)$/, ({ p }) => { retirer("tasks", p[1]); return { success: true }; }],

  ["GET", /^\/notes$/, ({ query }) => db.notes.filter((n) => !query.get("moduleId") || n.moduleId === Number(query.get("moduleId")))],
  ["POST", /^\/notes$/, ({ corps }) => {
    const n = { titre: "Sans titre", contenu: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...corps, id: nouvelId() };
    db.notes.unshift(n); return n;
  }],
  ["PUT", /^\/notes\/(\d+)$/, ({ p, corps }) => modifier(db.notes, p[1], { ...corps, updatedAt: new Date().toISOString() })],
  ["DELETE", /^\/notes\/(\d+)$/, ({ p }) => { retirer("notes", p[1]); return { success: true }; }],

  ["POST", /^\/revision\/ai\/generate$/, () => ({ content: [{ text: JSON.stringify(REVISION_EXEMPLE) }] })],
  ["GET", /^\/revision\/flashcards\/module\/(\d+)$/, ({ p }) => db.flashcards.filter((f) => f.moduleId === Number(p[1]))],
  ["POST", /^\/revision\/flashcards$/, ({ corps }) => { const f = { ...corps, id: nouvelId() }; db.flashcards.push(f); return f; }],
  ["GET", /^\/revision\/quiz\/module\/(\d+)$/, ({ p }) => db.quiz.filter((q) => q.moduleId === Number(p[1]))],
  ["POST", /^\/revision\/quiz\/bulk$/, ({ corps }) => {
    const questions = corps.questions.map((q) => ({ ...q, id: nouvelId(), options: q.options.map((o) => ({ ...o, id: nouvelId() })) }));
    db.quiz.push(...questions); return questions;
  }],

  ["POST", /^\/timer-sessions$/, ({ corps }) => {
    db.sessions.push({ dureeMinutes: corps.dureeMinutes, date: new Date().toISOString() });
    const m = trouver(db.modules, corps.moduleId);
    if (m) m.totalHours = Number(m.totalHours ?? 0) + corps.dureeMinutes;
    return { success: true };
  }],

  ["GET", /^\/users\/\d+\/profile$/, profil],
  ["PUT", /^\/users\/\d+$/, ({ corps }) => { Object.assign(db.profil, corps); return profil(); }],
  ["POST", /^\/users\/\d+\/avatar$/, async ({ formulaire }) => {
    db.profil.avatarUrl = await enDataUrl(formulaire.get("avatar"));
    return { avatarUrl: db.profil.avatarUrl };
  }],
  ["DELETE", /^\/users\/\d+$/, () => { db = donneesInitiales(); return { success: true }; }],
  ["GET", /^\/progress\/user\/\d+$/, () => ({
    moduleProgress: db.modules.map((m) => ({
      id: m.id, name: m.nom, color: m.couleur, semester: m.semester, progress: m.progress,
      hours: Math.round(m.totalHours / 6) / 10, quizzes: db.quiz.filter((q) => q.moduleId === m.id).length, score: 0,
    })),
    weeklyData: db.sessions.slice(-7).map((s) => Math.round(s.dureeMinutes / 60)), goals: [], streak: 5,
  })],
];

// NestJS envoie une chaîne en texte brut et le reste en JSON.
const reponse = (corps, status = 200) =>
  typeof corps === "string"
    ? new Response(corps, { status, headers: { "Content-Type": "text/html" } })
    : new Response(JSON.stringify(corps ?? null), { status, headers: { "Content-Type": "application/json" } });

export function installerApiDemo() {
  const fetchReel = window.fetch.bind(window);
  definirUrlDocument((_moduleId, docId) => urlFichier(Number(docId)));

  window.fetch = async (cible, options = {}) => {
    const url = typeof cible === "string" ? cible : cible.url;
    if (!url.startsWith(BASE_URL)) return fetchReel(cible, options);

    const { pathname, searchParams } = new URL(url);
    const methode = (options.method ?? "GET").toUpperCase();
    for (const [m, motif, action] of routes) {
      const p = m === methode && pathname.match(motif);
      if (!p) continue;
      const formulaire = options.body instanceof FormData ? options.body : null;
      const corps = !formulaire && options.body ? JSON.parse(options.body) : {};
      try {
        const resultat = await action({ p, corps, formulaire, query: searchParams });
        enregistrer();
        return reponse(resultat);
      } catch (err) {
        return reponse({ message: err.message }, 500);
      }
    }
    return reponse({ message: "Fonction non disponible dans la démo" }, 404);
  };

  // Le visiteur arrive déjà connecté avec le compte de démonstration.
  if (!localStorage.getItem("user")) {
    localStorage.setItem("user", JSON.stringify(UTILISATEUR_DEMO));
    localStorage.setItem("userId", String(UTILISATEUR_DEMO.id));
  }
}
