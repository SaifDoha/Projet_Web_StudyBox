import { useEffect, useState } from "react";
import { X, Download, ExternalLink, FileText, Maximize2, Minimize2 } from "lucide-react";
import { getModuleDocumentText } from "../../api/api";
import { useDocumentUrl } from "./useDocumentUrl";
import "./DocumentViewer.css";

const IMAGES = ["png", "jpg", "jpeg", "gif", "webp"];
const TEXTES = ["txt", "md", "csv", "docx"];

export default function DocumentViewer({ doc, moduleId, onClose }) {
  const [fullscreen, setFullscreen] = useState(false);
  const [charge, setCharge] = useState(false);
  const [texte, setTexte] = useState(null);
  const [echec, setEchec] = useState(false);
  const { url, error } = useDocumentUrl(moduleId, doc.id);

  const nom = doc.name || doc.nomOriginal || "Document";
  const ext = nom.split(".").pop().toLowerCase();
  const isPdf = ext === "pdf";
  const isImage = IMAGES.includes(ext);
  const isTexte = TEXTES.includes(ext);
  const enErreur = error || echec;
  const enAttente = !enErreur && ((isPdf || isImage) ? !charge : isTexte && texte === null);

  useEffect(() => {
    if (!isTexte) return;
    getModuleDocumentText(moduleId, doc.id)
      .then((data) => setTexte(data.text || ""))
      .catch(() => setEchec(true));
  }, [isTexte, moduleId, doc.id]);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className={"doc-viewer-overlay" + (fullscreen ? " fullscreen" : "")} role="dialog" aria-label="Visionneuse de document">

      <div className="doc-viewer-header">
        <div className="doc-viewer-title">
          <FileText size={16} />
          <span>{nom}</span>
          <span className="doc-viewer-ext">{ext.toUpperCase()}</span>
        </div>
        <div className="doc-viewer-actions">
          <button className="doc-viewer-btn" onClick={() => setFullscreen((f) => !f)} title="Plein écran">
            {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          {url && (
            <>
              <a className="doc-viewer-btn" href={url} download={nom} title="Télécharger">
                <Download size={16} />
              </a>
              <a className="doc-viewer-btn" href={url} target="_blank" rel="noreferrer" title="Ouvrir dans un onglet">
                <ExternalLink size={16} />
              </a>
            </>
          )}
          <button className="doc-viewer-btn danger" onClick={onClose} title="Fermer (Échap)">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="doc-viewer-body">
        {enAttente && <div className="doc-viewer-loading">Chargement du document...</div>}

        {enErreur && (
          <div className="doc-viewer-error">
            Ce fichier n'est plus disponible. Supprimez-le puis ajoutez-le de nouveau.
          </div>
        )}

        {url && !enErreur && isPdf && (
          <iframe src={url} className="doc-viewer-iframe" title={nom} onLoad={() => setCharge(true)} />
        )}

        {url && !enErreur && isImage && (
          <div className="doc-viewer-image-wrap">
            <img src={url} alt={nom} className="doc-viewer-image"
              onLoad={() => setCharge(true)} onError={() => setEchec(true)} />
          </div>
        )}

        {isTexte && texte !== null && (
          <pre className="doc-viewer-texte">{texte || "Ce document ne contient pas de texte lisible."}</pre>
        )}

        {url && !isPdf && !isImage && !isTexte && (
          <div className="doc-viewer-unsupported">
            <FileText size={48} style={{ color: "#94a3b8" }} />
            <p>Ce format ({ext.toUpperCase()}) ne peut pas être prévisualisé directement.</p>
            <a href={url} download={nom} className="doc-viewer-download-btn">
              <Download size={16} /> Télécharger le fichier
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
