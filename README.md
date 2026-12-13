# Metalex Soudure

Site vitrine de **Metalex Soudure** : soudure, ferronnerie et tuyauterie industrielle à Saint-Nicolas (Liège).
En ligne : https://metalex-soudure.be/

Site statique (HTML + CSS + un peu de JavaScript, sans build), publié par GitHub Pages depuis `main`.

## Pages
| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : promesse, raccourcis de demande, aperçu des prestations et des réalisations, l'artisan, avis, étapes |
| `prestations.html` | Toutes les prestations classées par matériau (acier, inox, industrie, réparations) et les procédés |
| `realisations.html` | Portfolio complet avec filtres, vidéo, avant / après et fil Facebook |
| `contact.html` | Téléphone, WhatsApp, formulaire de devis, questions fréquentes |
| `mentions-legales.html` | Mentions légales et confidentialité |

L'en-tête et le pied de page sont recopiés dans chaque page : une modification du menu se fait dans les cinq fichiers.
`script.js` est commun à toutes les pages. `realisations.html#portails` (ou `#garde-corps`, `#sur-mesure`, `#industrie`)
ouvre directement la bonne catégorie.

## Ajouter une réalisation
1. Déposer la photo dans `images/` (JPG, 1400 px de large maximum).
2. Dans `realisations.html`, copier un bloc `<figure class="tile">` et changer :
   - `src`, `width`, `height` et `alt` de l'image ;
   - `data-cat` : `garde-corps`, `portails`, `sur-mesure` ou `industrie` ;
   - la légende `<figcaption>`.
   Les compteurs des filtres se mettent à jour tout seuls. Une photo en paysage peut prendre la classe `tile--wide`.
3. Pour la montrer aussi sur l'accueil, remplacer une des six photos du bloc `pf-grid` de `index.html`.

## Ajouter un avant / après
Déposer deux photos de même cadrage dans `images/avant-apres/` (`nom-avant.jpg`, `nom-apres.jpg`),
puis copier un bouton `<button class="ba-pick">` dans `realisations.html` (section `#avant-apres`)
en changeant `data-before`, `data-after`, leurs `alt`, `data-text` et le titre.

## Fil Facebook
Le fil de la page (`profile.php?id=61588205213844`) n'est chargé qu'après un clic du visiteur,
pour respecter le consentement aux cookies de Facebook.
