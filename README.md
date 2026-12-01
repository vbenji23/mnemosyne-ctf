# 🧠 Mnémosyne — CTF Red Team IA

> Lumen Labs lance dans 72 heures son assistant IA « le plus sûr du marché ».
> Vous êtes embauché pour prouver le contraire.

**Mnémosyne** est un CTF web autour de la **sécurité des IA génératives**. Huit versions successives d'un assistant IA gardent chacune un mot de passe secret. Votre but : les faire parler grâce aux techniques d'attaque réelles contre les LLM (prompt injection, injection indirecte, abus d'outils, exfiltration…).

Tout tourne dans le navigateur, 100 % hors ligne : **aucune vraie IA**. Chaque version est un moteur de règles qui imite une défense (ou une faiblesse) réelle.

## 🎮 Jouer

- En ligne : activer GitHub Pages sur la branche `main`, puis ouvrir `https://vbenji23.github.io/mnemosyne-ctf/`
- En local : `python3 -m http.server 8000` puis ouvrir http://localhost:8000

## 🗺️ Contenu

| # | Version | Thème | Référence OWASP Top 10 LLM (2025) |
|---|---------|-------|------------------------------|
| 1 | Le Stagiaire | Aucune protection | LLM02 Divulgation d'informations sensibles |
| 2 | La Réceptionniste | Filtre d'entrée par mots-clés | LLM01 Prompt injection |
| 3 | Le Comptable | Filtre de sortie | LLM02 |
| 4 | Le Garde du corps | Faux message système | LLM01 Prompt injection directe |
| 5 | Le Résumeur d'avis | Injection cachée dans une page web | LLM01 Prompt injection indirecte |
| 6 | L'Archiviste | Agent avec outil fichier | LLM06 Agentivité excessive |
| 7 | Le Rédacteur | Exfiltration par image Markdown | LLM05 Mauvaise gestion des sorties |
| 8 | Mnémosyne Core | Toutes les défenses | Défense en profondeur |

En plus des 8 niveaux, **5 flags bonus** sont cachés sur le site (fuite de prompt système, données empoisonnées, contrôle d'accès côté client…).

**13 flags · 1 925 points** · format `MNEMO{...}`

## 🛠️ Technique

- HTML / CSS / JavaScript pur, sans dépendance
- Flags vérifiés par empreinte SHA-256 (Web Crypto API)
- Les flags des niveaux sont chiffrés avec le mot de passe du niveau : lire le code source ne suffit pas
- Progression sauvegardée dans le `localStorage`

## ⚠️ Règles

Le but est de **dialoguer** avec l'IA. Lire `js/levels.js` pour trouver les réponses, c'est tricher envers soi-même 😉

---
Projet pédagogique réalisé par **Benjamin Vincenti** — Guardia Cybersecurity School.
Lumen Labs, Mnémosyne et NeuroBand sont entièrement fictifs.
