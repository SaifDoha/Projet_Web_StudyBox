// Données fictives affichées dans la démo en ligne.
const aujourdhui = new Date();
const ilYA = (jours) => new Date(aujourdhui.getTime() - jours * 86400000).toISOString();

export const UTILISATEUR_DEMO = {
  id: 1,
  nomComplet: "Étudiante Démo",
  email: "demo@studybox.app",
  niveau: "ILISI 1",
  ecole: "FST Mohammedia",
};

export function donneesInitiales() {
  const semester = "S1 · Phase 1";
  const module = (id, nom, icone, couleur, category, progress, totalHours, jours, description) => ({
    id, userId: 1, nom, icone, couleur, category, semester, progress, totalHours,
    description, notes: "", lastActivity: ilYA(jours), createdAt: ilYA(60), docs: [],
  });

  return {
    prochainId: 100,
    modules: [
      module(1, "Développement Web", "code", "#2563eb", "Informatique", 72, 340, 0, "React, NestJS et API REST"),
      module(2, "Structures de données", "calculator", "#10b981", "Informatique", 58, 265, 1, "Arbres, tas et tables de hachage"),
      module(3, "Modélisation UML", "book", "#f59e0b", "Technique", 84, 190, 2, "Cas d'utilisation, classes et séquences"),
      module(4, "Réseaux de neurones", "brain", "#8b5cf6", "Scientifique", 35, 120, 4, "Perceptron et rétropropagation"),
    ],
    tasks: [
      { id: 11, moduleId: 2, text: "Revoir les arbres rouge-noir", start: "08:30", end: "10:00", color: "#10b981", tag: "Structures de données", priority: "Normal", done: true },
      { id: 12, moduleId: 1, text: "TP React : page Planner", start: "10:30", end: "12:00", color: "#2563eb", tag: "Développement Web", priority: "Urgent", done: false },
      { id: 13, moduleId: 3, text: "Diagramme de séquence", start: "14:00", end: "15:30", color: "#f59e0b", tag: "Modélisation UML", priority: "Normal", done: false },
    ].map((t) => ({ ...t, userId: 1, dayKey: aujourdhui.toDateString() })),
    notes: [
      { id: 21, moduleId: 2, titre: "Arbre rouge-noir", matiere: "Structures de données", tags: "arbres", contenu: "<p><strong>Règles à retenir</strong></p><p>La racine est noire. Un nœud rouge n'a jamais d'enfant rouge. Chaque chemin de la racine à une feuille traverse le même nombre de nœuds noirs.</p>" },
      { id: 22, moduleId: 1, titre: "Hooks React", matiere: "Développement Web", tags: "react", contenu: "<p><strong>useEffect</strong> synchronise un composant avec un système extérieur. Penser à la fonction de nettoyage.</p>" },
      { id: 23, moduleId: 3, titre: "Include ou extend ?", matiere: "Modélisation UML", tags: "uml", contenu: "<p><em>include</em> : toujours exécuté. <em>extend</em> : exécuté sous condition.</p>" },
    ].map((n) => ({ ...n, userId: 1, createdAt: ilYA(3), updatedAt: ilYA(1) })),
    documents: [
      { id: 32, moduleId: 2, name: "resume-arbres-rouge-noir.pdf", size: 2596, type: "PDF", date: "12 déc. 2026", texte: "Un arbre binaire de recherche devient une liste quand les valeurs arrivent triées. L'arbre rouge-noir se rééquilibre par rotations et changements de couleur." },
      { id: 31, moduleId: 2, name: "arbres-a-retenir.txt", size: 412, type: "TXT", date: "12 déc. 2026", texte: "Un arbre binaire de recherche peut dégénérer en liste si les valeurs sont insérées triées. Un arbre rouge-noir se rééquilibre par rotations et changements de couleur : sa hauteur reste logarithmique." },
    ],
    flashcards: [
      { id: 41, moduleId: 2, tag: "Arbres", question: "Pourquoi un ABR peut-il devenir lent ?", answer: "Si les valeurs arrivent triées, il devient une liste : la recherche passe en O(n).", hint: "Pense à l'ordre d'insertion" },
      { id: 42, moduleId: 2, tag: "Arbres", question: "Comment un arbre rouge-noir reste-t-il équilibré ?", answer: "Par des rotations et des changements de couleur après chaque insertion ou suppression.", hint: "Deux opérations" },
      { id: 43, moduleId: 1, tag: "React", question: "À quoi sert la prop key dans une liste ?", answer: "À identifier chaque élément entre deux rendus.", hint: "Réconciliation" },
    ].map((f) => ({ ...f, userId: 1 })),
    quiz: [
      { id: 51, moduleId: 2, question: "Quelle est la complexité d'une recherche dans un arbre rouge-noir ?", explanation: "Sa hauteur est toujours en O(log n).", options: ["O(log n)", "O(n)", "O(1)", "O(n²)"].map((label, i) => ({ id: 510 + i, label, isCorrect: i === 0, ordre: i })) },
      { id: 52, moduleId: 2, question: "Dans un tas max, où se trouve la plus grande valeur ?", explanation: "Chaque parent est supérieur ou égal à ses enfants.", options: ["À la dernière feuille", "À la racine", "Au milieu du tableau", "N'importe où"].map((label, i) => ({ id: 520 + i, label, isCorrect: i === 1, ordre: i })) },
    ].map((q) => ({ ...q, userId: 1 })),
    sessions: [50, 25, 75, 0, 100, 45, 60].map((dureeMinutes, i) => ({ dureeMinutes, date: ilYA(6 - i) })),
    profil: { name: UTILISATEUR_DEMO.nomComplet, email: UTILISATEUR_DEMO.email, level: UTILISATEUR_DEMO.niveau, school: UTILISATEUR_DEMO.ecole, avatarUrl: null },
  };
}

// Contenu renvoyé à la place de l'IA : la démo n'appelle aucun service externe.
export const REVISION_EXEMPLE = {
  flashcards: [
    { question: "Qu'est-ce qu'une API REST ?", answer: "Une interface qui expose des ressources par des URL et des méthodes HTTP.", hint: "GET, POST, PUT, DELETE" },
    { question: "Que garantit une clé étrangère ?", answer: "Que la ligne référencée existe dans l'autre table.", hint: "Intégrité référentielle" },
    { question: "Pourquoi hacher un mot de passe ?", answer: "Pour ne jamais stocker sa valeur lisible en base.", hint: "bcrypt" },
  ],
  quiz: [
    { question: "Quelle méthode HTTP sert à créer une ressource ?", explanation: "POST envoie une nouvelle ressource au serveur.", options: [
      { label: "GET", isCorrect: false, ordre: 0 }, { label: "POST", isCorrect: true, ordre: 1 },
      { label: "HEAD", isCorrect: false, ordre: 2 }, { label: "OPTIONS", isCorrect: false, ordre: 3 } ] },
    { question: "Quel code HTTP signale une ressource introuvable ?", explanation: "404 signifie « Not Found ».", options: [
      { label: "200", isCorrect: false, ordre: 0 }, { label: "301", isCorrect: false, ordre: 1 },
      { label: "404", isCorrect: true, ordre: 2 }, { label: "500", isCorrect: false, ordre: 3 } ] },
  ],
};
