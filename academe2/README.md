# Académe UICI — Système de Gestion Académique

Application web complète avec **authentification par rôles** pour la gestion académique de l'UICI.

## Stack

- **Next.js 14** (App Router, SSR)
- **TypeScript** strict
- **Tailwind CSS** + **shadcn/ui**
- **Prisma ORM** + **PostgreSQL**
- **NextAuth.js** (JWT, Credentials Provider)
- **bcryptjs** (hachage des mots de passe)

---

## Rôles & Permissions

| Rôle | Accès |
|------|-------|
| `ADMIN` | Accès complet — collèges, départements, enseignants, étudiants, matières, notes |
| `CHEF_DEPARTEMENT` | Départements (du sien), enseignants, étudiants, matières, notes |
| `ENSEIGNANT` | Profil propre, liste étudiants (lecture), saisie de notes, matières |
| `ETUDIANT` | Dossier propre, notes personnelles et matières non notées |

---

## Installation

### 1. Cloner et installer

```bash
cd academe2
npm install
```

### 2. Configuration

Créer `.env` :
```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/academe?schema=public"
NEXTAUTH_SECRET="votre-secret-jwt-tres-long"
NEXTAUTH_URL="http://localhost:3000"
```

> Générer un secret: `openssl rand -base64 32`

### 3. Base de données

```bash
npm run db:generate   # Génère le client Prisma
npm run db:push       # Crée les tables
npm run db:seed       # Insère les données de démonstration
```

### 4. Lancer

```bash
npm run dev
```
→ [http://localhost:3000](http://localhost:3000)

---

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Administrateur | `admin@uici.ac.ma` | `admin123` |
| Chef de Département | `a.benali@uici.ac.ma` | `prof123` |
| Enseignant | `f.karim@uici.ac.ma` | `prof123` |
| Étudiant | `y.alami@etud.uici.ac.ma` | `etud123` |

> Les boutons de démonstration sur la page de connexion pré-remplissent le formulaire.

---

## Architecture

```
academe2/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth
│   │   ├── colleges/              # CRUD collèges
│   │   ├── departements/          # CRUD départements
│   │   ├── enseignants/           # CRUD enseignants
│   │   ├── etudiants/             # CRUD étudiants
│   │   ├── matieres/              # CRUD matières
│   │   ├── notes/                 # CRUD notes
│   │   └── salles/                # CRUD salles
│   ├── login/                     # Page de connexion
│   ├── dashboard/
│   │   ├── colleges/              # ADMIN uniquement
│   │   ├── departements/          # ADMIN + CHEF
│   │   ├── enseignants/           # Tous (vue filtrée par rôle)
│   │   ├── etudiants/             # Tous (vue filtrée)
│   │   ├── matieres/              # ADMIN + CHEF + ENS
│   │   └── notes/                 # Tous (saisie interdite ETUDIANT)
│   └── page.tsx                   # Redirect selon auth
├── components/
│   ├── DashboardShell.tsx         # Sidebar + topbar
│   ├── Providers.tsx              # SessionProvider
│   ├── pages/                     # Pages client
│   └── ui/                        # Components shadcn
├── lib/
│   ├── auth.ts                    # Config NextAuth
│   ├── prisma.ts                  # Client Prisma
│   └── utils.ts                   # Helpers
└── prisma/
    ├── schema.prisma               # Modèle de données
    └── seed.ts                     # Données de démo
```

---

## Diagrammes textuels implémentés (selon le document)

1. **Gestion des Collèges** — CRUD complet, validation URL site internet, protection contre suppression si départements liés
2. **Gestion des Départements** — Code unique, nomination responsable parmi les enseignants du département
3. **Gestion des Enseignants** — Fiche signalétique imprimable, accès filtré par département pour le chef
4. **Gestion des Étudiants** — Inscription complète, dossier avec notes + matières non notées
5. **Gestion des Matières & Salles** — Affectation salle fixe, coefficient, enseignants associés
6. **Calcul automatique des moyennes** — Pondération par coefficient, affichage en temps réel, recalcul automatique

---

## Commandes

```bash
npm run dev           # Développement
npm run build         # Build production
npm run db:studio     # Prisma Studio (UI base de données)
npm run db:seed       # Réinitialiser les données de démo
```
