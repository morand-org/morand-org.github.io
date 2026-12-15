/* Morand, Capitales : réglages Firebase, communs au duel et aux comptes facultatifs. Rien ici n'est secret : ces valeurs
   identifient le projet ; ce sont les règles de la base (regles.json, dans ce dossier) qui protègent les données.
   DUEL_BASE : Console Firebase → Realtime Database → l'adresse en haut des données, par exemple
     https://mon-projet-default-rtdb.firebaseio.com ou https://mon-projet-default-rtdb.europe-west1.firebasedatabase.app
     Vide : la page du duel dit qu'il n'est pas encore relié.
   CAPITALES_CLE : Paramètres du projet → Général → « Clé API Web ».
   CAPITALES_GOOGLE : Authentication → Méthode de connexion → Google → « ID client Web ».
     Les deux vides : les comptes restent fermés (rien ne s'affiche, les jeux marchent sans compte). */
window.DUEL_BASE = "https://morand-capitales-default-rtdb.firebaseio.com";
window.CAPITALES_CLE = "AIzaSyCVRDl2_RrajxQv2V_HmRXbxQcVswT_XD4";
window.CAPITALES_GOOGLE = "933492366635-7jhv7egoldajmh3210tiiud3vf12bei7.apps.googleusercontent.com";
