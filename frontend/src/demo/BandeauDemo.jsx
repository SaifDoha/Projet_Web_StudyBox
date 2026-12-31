import { useState } from "react";

const CLE = "studybox-demo-bandeau";

const style = {
  position: "fixed", right: 16, bottom: 16, zIndex: 40, width: "min(300px, calc(100vw - 32px))", padding: "12px 14px",
  borderRadius: 12, font: "400 13px/1.45 system-ui, sans-serif", color: "#e2e8f0", background: "#1e293b",
};

export default function BandeauDemo() {
  const [visible, setVisible] = useState(() => localStorage.getItem(CLE) !== "ferme");
  if (!visible) return null;

  const fermer = () => {
    localStorage.setItem(CLE, "ferme");
    setVisible(false);
  };

  return (
    <div role="note" style={style}>
      Version de démonstration : les données sont fictives et restent dans votre navigateur. Tout e-mail, mot de passe ou code est accepté, donc n’utilisez pas vos vrais identifiants.
      <div style={{ display: "flex", gap: 16, marginTop: 8, alignItems: "center" }}>
        <a href="https://github.com/SaifDoha/Projet_Web_StudyBox" style={{ color: "#93c5fd" }}>Voir le code</a>
        <button type="button" onClick={fermer}
          style={{ marginLeft: "auto", border: 0, background: "none", color: "inherit", cursor: "pointer", font: "inherit" }}>
          Fermer
        </button>
      </div>
    </div>
  );
}
