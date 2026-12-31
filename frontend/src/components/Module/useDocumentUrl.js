import { useEffect, useState } from "react";
import { getDocumentUrl } from "../../api/api";

export function useDocumentUrl(moduleId, docId) {
  const [etat, setEtat] = useState({ url: null, error: false });

  useEffect(() => {
    let actif = true;
    setEtat({ url: null, error: false });
    if (docId == null) return;

    getDocumentUrl(moduleId, docId)
      .then((url) => actif && setEtat({ url, error: !url }))
      .catch(() => actif && setEtat({ url: null, error: true }));

    return () => { actif = false; };
  }, [moduleId, docId]);

  return etat;
}
