# READ ME DU PROJET HARMONY

## OBJECTIF

Le but est de faire une application de chat (potentiellement vidéo et audio) multi-plateforme en utilisant electron, dans 
notre cas, avec react et vite en supplément.

## CHOIX TECHNIQUES
- Electron
- React
- Vite
- JAVASCRIPT
- NodeJS
- HTML/CSS
- bootstrap
- pusher-js
- laravel-echo
- axios

## PRÉREQUIS
- NodeJS
- npm ou yarn
- Un éditeur de texte (Visual Studio Code, WebStorm, etc.)
- Un terminal (Git Bash, PowerShell, cmd, wsl, etc.)
- Un accès a l'application backend (Laravel)
- Une connexion internet

## INSTALLATION ET LANCEMENT DU PROJET
1. Cloner le dépôt GitHub du projet avec la commande `git clone <https://github.com/Poro007/projet-multiplateforme-harmony.git>`.
2. Ouvrir le terminal et naviguer jusqu'au répertoire du projet.
3. Installer les dépendances du projet en utilisant la commande `npm install`.
4. Configurer l'application backend (Laravel) en suivant les instructions dans son README.
5. Démarrer l'application en utilisant la commande `npm run dev`.

## BUILD
Sera effectué pour le prochain contrôle. (ou a un moment donné avant la fin du cours)

## TEST
Pour les tests, nous utilisons surtout des tests manuels. Par exemple, pour le test de la détection réseaux, 
on doit passer par le dev tool pour simuler une perte de connexion. Dans d'autres cas, on crée des réponses automatiques.
Changer de compte permet de voir qu'il y a bien une persistance des données.

## LIMITATIONS ET AMÉLIORATIONS FUTURES
- L'application contient des bugs, elle est aussi très limité en termes de fonctionnalité.
- Restera a faire la partie des salons fonctionnele par l'api. les réponse api sont aussi très lente.
- Il n'y a pas de build pour le moment. 

### Améliorations Futures
- Le code doit être plus clean. Les scripts pour les salons et les messages privés ont beaucoup de lignes. Il y aura 
du découpage à faire pour les rendre plus facilement lisibles.
- l'interface est très basique, il y a moyen de faire beaucoup mieux. plus de css, d'animation, etc.
- Les builds doivent être faits pour le prochain contrôle. 

#### Auteurs
- Eddi Rousseau
- Alex Heroux
- Maxime Nobert
- Tommy Desjardins