// Fichiers déposés dans la démo : gardés dans IndexedDB, sur l'appareil du visiteur.
import pdfExemple from "./resume-arbres.pdf?no-inline";

const MAGASIN = "fichiers";
const adresses = new Map();

function ouvrir() {
  return new Promise((resolve, reject) => {
    const demande = indexedDB.open("studybox-demo", 1);
    demande.onupgradeneeded = () => demande.result.createObjectStore(MAGASIN);
    demande.onsuccess = () => resolve(demande.result);
    demande.onerror = () => reject(demande.error);
  });
}

async function executer(mode, action) {
  const base = await ouvrir();
  try {
    return await new Promise((resolve, reject) => {
      const demande = action(base.transaction(MAGASIN, mode).objectStore(MAGASIN));
      demande.onsuccess = () => resolve(demande.result);
      demande.onerror = () => reject(demande.error);
    });
  } finally {
    base.close();
  }
}

export const garderFichier = (id, fichier) => executer("readwrite", (m) => m.put(fichier, id));

export async function supprimerFichier(id) {
  URL.revokeObjectURL(adresses.get(id));
  adresses.delete(id);
  await executer("readwrite", (m) => m.delete(id));
}

export async function urlFichier(id) {
  if (id === 32) return pdfExemple;
  if (!adresses.has(id)) {
    const fichier = await executer("readonly", (m) => m.get(id));
    if (!fichier) return null;
    adresses.set(id, URL.createObjectURL(fichier));
  }
  return adresses.get(id);
}
