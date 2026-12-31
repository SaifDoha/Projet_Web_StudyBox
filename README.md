# StudyBox

StudyBox réunit dans une seule application web tout ce dont un étudiant a besoin pour travailler : ses cours, ses notes, son planning, ses révisions et un chronomètre.

**[Essayer la démo en ligne](https://saifdoha.github.io/Projet_Web_StudyBox/)** : aucun compte à créer, les données sont fictives.

![Tableau de bord de StudyBox](docs/captures/dashboard.jpg)

## Fonctionnalités

| Module | Ce qu'on peut faire |
| --- | --- |
| Modules | Classer ses matières, suivre sa progression, déposer des PDF et des DOCX |
| Notes | Écrire avec un éditeur de texte enrichi (Tiptap) |
| Planner | Voir le mois et la journée, ajouter des tâches et leur priorité |
| Révision | Réviser avec des flashcards et des quiz, en mode Pomodoro |
| Génération par IA | Créer des questions à partir des documents du module (OpenRouter) |
| Chronomètre | Mesurer ses sessions et les rattacher à un module |
| Compte | S'inscrire, se connecter, réinitialiser son mot de passe par code e-mail |

| Révision | Notes |
| --- | --- |
| ![Flashcard](docs/captures/revision.jpg) | ![Éditeur de notes](docs/captures/notes.jpg) |

## Technologies

- **Frontend :** React 19, Vite, React Router, Tiptap
- **Backend :** NestJS, TypeScript, TypeORM
- **Base de données :** MySQL
- **Autres :** bcrypt pour les mots de passe, Nodemailer, Multer, pdf-parse et Mammoth pour lire les documents

## Lancer le projet

Il faut Node.js 20 ou plus et MySQL.

```bash
git clone https://github.com/SaifDoha/Projet_Web_StudyBox.git
cd Projet_Web_StudyBox

# API, sur http://localhost:3000
cd backend
cp .env.example .env      # puis renseigner MySQL, l'e-mail et la clé OpenRouter
npm install
npm run start:dev

# Interface, sur http://localhost:5173 (dans un second terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Lancer seulement la démo

La démo remplace l'API par une version simulée dans le navigateur (`frontend/src/demo`). Elle ne demande ni serveur ni base de données.

```bash
cd frontend
npm install
VITE_DEMO=1 npm run dev
```

## Organisation du code

```
backend/src/
  auth/        inscription, connexion, codes de vérification
  modules/     matières
  documents/   dépôt et lecture des fichiers
  notes/  tasks/  timer/  progress/
  revision/    flashcards, quiz, appel à l'IA
frontend/src/
  api/         appels à l'API
  components/  une page par dossier
  demo/        API simulée de la démo en ligne
```

## Équipe

Projet réalisé en équipe à la FST Mohammedia (filière ILISI) par **Doha Saif** et **[Alae Lechheb](https://github.com/alae05)**.

Contact : saifdoha71@gmail.com
