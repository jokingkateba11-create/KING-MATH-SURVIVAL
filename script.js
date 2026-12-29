"use strict";

/* ==========================================
   KING MATH SURVIVAL 2.1
   CHRONOMETRE INDIVIDUEL DE 5 SECONDES
========================================== */

const $ = id => document.getElementById(id);
const CLE = "KING_MATH_SURVIVAL_V2";

const TEMPS_REFLEXION = 30;
const TEMPS_REPONSE = 5;

let joueurs = [];
let banque = {};
let questionsUtilisees = [];

let niveau = 1;
let manche = 1;
let cycle = 1;

let questionActuelle = null;
let participantsTour = [];
let indexJoueur = 0;

let tempsRestant = TEMPS_REFLEXION;
let finChrono = null;
let chronometre = null;

let finChronoReponse = null;
let chronometreReponse = null;
let tempsRestantReponse = TEMPS_REPONSE;

let sonActif = true;
let phase = "accueil";
let partieTerminee = false;

let derniereElimination = [];
let correctionFaite = false;
let reponseEnCours = false;


/* ==========================================
   OUTILS
========================================== */

function melanger(tableau) {
    const resultat = [...tableau];

    for (let i = resultat.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [resultat[i], resultat[j]] = [resultat[j], resultat[i]];
    }

    return resultat;
}

function echapperHTML(texte) {
    return String(texte).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

function afficherEcran(id) {
    document.querySelectorAll(".screen").forEach(ecran => {
        ecran.classList.remove("active");
    });

    $(id).classList.add("active");
}

function joueursActifs() {
    return joueurs.filter(j => j.actif);
}

function obtenirParticipants() {
    return participantsTour
        .map(id => joueurs.find(j => j.id === id))
        .filter(j => j && j.actif);
}


/* ==========================================
   BANQUE DE 250 QUESTIONS
========================================== */

function ajouterQuestion(n, type, q, a, explication) {
    banque[n].push({
        id: `${n}-${banque[n].length}`,
        type,
        q,
        a: String(a),
        explication
    });
}

function creerBanqueQuestions() {

    banque = {
        1: [],
        2: [],
        3: [],
        4: [],
        5: []
    };

    for (let i = 0; i < 50; i++) {

        const a = 12 + i * 2;
        const b = 3 + (i % 9);
        const n = i + 3;

        switch (i % 5) {

            case 0:
                ajouterQuestion(
                    1, "Addition",
                    `Combien font ${a} + ${b} ?`,
                    a + b,
                    `${a} + ${b} = ${a + b}.`
                );
                break;

            case 1:
                ajouterQuestion(
                    1, "Soustraction",
                    `Combien font ${a + b} - ${b} ?`,
                    a,
                    `${a + b} - ${b} = ${a}.`
                );
                break;

            case 2:
                ajouterQuestion(
                    1, "Multiplication",
                    `Combien font ${n} × ${b} ?`,
                    n * b,
                    `${n} × ${b} = ${n * b}.`
                );
                break;

            case 3:
                ajouterQuestion(
                    1, "Division",
                    `Combien font ${a * b} ÷ ${b} ?`,
                    a,
                    `${a * b} ÷ ${b} = ${a}.`
                );
                break;

            case 4:
                ajouterQuestion(
                    1, "Logique",
                    `Complète : ${n}, ${n + 2}, ${n + 4}, ${n + 6}, ...`,
                    n + 8,
                    "On ajoute 2 à chaque étape."
                );
                break;
        }

        const x = 10 + i * 3;
        const y = 2 + (i % 8);

        switch (i % 5) {

            case 0:
                ajouterQuestion(
                    2, "Priorités opératoires",
                    `Combien font ${x} + ${y} × 3 ?`,
                    x + y * 3,
                    `On commence par ${y} × 3 = ${y * 3}, puis on ajoute ${x}. Résultat : ${x + y * 3}.`
                );
                break;

            case 1:
                ajouterQuestion(
                    2, "Pourcentage",
                    `Combien représentent 10 % de ${x * 10} ?`,
                    x,
                    `10 % signifie diviser par 10. ${x * 10} ÷ 10 = ${x}.`
                );
                break;

            case 2:
                ajouterQuestion(
                    2, "Fraction",
                    `Combien font 1/4 de ${x * 4} ?`,
                    x,
                    `On divise ${x * 4} par 4 : ${x}.`
                );
                break;

            case 3:
                ajouterQuestion(
                    2, "Logique",
                    `Complète : ${y}, ${y * 2}, ${y * 4}, ${y * 8}, ...`,
                    y * 16,
                    "Chaque nombre est multiplié par 2."
                );
                break;

            case 4:
                ajouterQuestion(
                    2, "Calcul",
                    `Combien font ${x * 2} - ${y * 3} ?`,
                    x * 2 - y * 3,
                    `${x * 2} - ${y * 3} = ${x * 2 - y * 3}.`
                );
                break;
        }

        const z = i + 5;

        switch (i % 5) {

            case 0:
                ajouterQuestion(
                    3, "Puissance",
                    `Combien font ${z}² ?`,
                    z * z,
                    `${z}² = ${z} × ${z} = ${z * z}.`
                );
                break;

            case 1:
                ajouterQuestion(
                    3, "Racine carrée",
                    `Quelle est la racine carrée de ${z * z} ?`,
                    z,
                    `${z} × ${z} = ${z * z}, donc la racine carrée est ${z}.`
                );
                break;

            case 2:
                ajouterQuestion(
                    3, "Équation",
                    `Si 2x + ${z} = ${z + 10}, combien vaut x ?`,
                    5,
                    `On soustrait ${z}, puis on divise 10 par 2. x = 5.`
                );
                break;

            case 3:
                ajouterQuestion(
                    3, "Logique",
                    `Complète : ${z}, ${z + 3}, ${z + 6}, ${z + 9}, ...`,
                    z + 12,
                    "On ajoute 3 à chaque nombre."
                );
                break;

            case 4:
                ajouterQuestion(
                    3, "Calcul",
                    `Combien font ${z + 2}² - ${z}² ?`,
                    4 * z + 4,
                    `(${z + 2})² - ${z}² = ${4 * z + 4}.`
                );
                break;
        }

        const v = i + 5;

        switch (i % 5) {

            case 0:
                ajouterQuestion(
                    4, "Équation",
                    `Résous : 3x + ${v} = ${v + 12}.`,
                    4,
                    `3x = ${v + 12} - ${v} = 12. x = 4.`
                );
                break;

            case 1:
                ajouterQuestion(
                    4, "Géométrie",
                    `Un carré a un côté de ${v} cm. Quelle est son aire ?`,
                    v * v,
                    `Aire = côté × côté = ${v} × ${v} = ${v * v} cm².`
                );
                break;

            case 2:
                ajouterQuestion(
                    4, "Logique",
                    `Complète : ${v}, ${v * 2 + 1}, ${v * 4 + 3}, ${v * 8 + 7}, ...`,
                    v * 16 + 15,
                    "On double le terme précédent et on ajoute successivement 1, 3, 7 puis 15."
                );
                break;

            case 3:
                ajouterQuestion(
                    4, "Pourcentage",
                    `Combien font 25 % de ${v * 4} ?`,
                    v,
                    `25 % représente un quart. ${v * 4} ÷ 4 = ${v}.`
                );
                break;

            case 4:
                ajouterQuestion(
                    4, "Équation",
                    `Résous : 5x - ${v} = ${5 * v}.`,
                    (6 * v) / 5,
                    `5x = ${6 * v}, donc x = ${6 * v} ÷ 5 = ${(6 * v) / 5}.`
                );
                break;
        }

        const w = i + 2;

        switch (i % 5) {

            case 0:
                ajouterQuestion(
                    5, "Expert",
                    `Combien font ${w}³ ?`,
                    w * w * w,
                    `${w}³ = ${w} × ${w} × ${w} = ${w * w * w}.`
                );
                break;

            case 1:
                ajouterQuestion(
                    5, "Équation",
                    `Résous : 7x + ${w} = ${63 + w}.`,
                    9,
                    `On soustrait ${w} des deux côtés : 7x = 63. x = 9.`
                );
                break;

            case 2:
                ajouterQuestion(
                    5, "Calcul",
                    `Combien font ${w * 10}² ÷ 100 ?`,
                    w * w,
                    `(${w * 10})² ÷ 100 = ${w * w}.`
                );
                break;

            case 3:
                ajouterQuestion(
                    5, "Logique",
                    `Complète : ${w}, ${w * 3}, ${w * 9}, ${w * 27}, ...`,
                    w * 81,
                    "Chaque terme est multiplié par 3."
                );
                break;

            case 4:
                ajouterQuestion(
                    5, "Expert",
                    `Combien font ${w + 5}² - ${w + 1}² ?`,
                    8 * (w + 3),
                    `Différence de deux carrés : (4) × (${2 * w + 6}) = ${8 * (w + 3)}.`
                );
                break;
        }
    }
}


/* ==========================================
   SAUVEGARDE ET REPRISE
========================================== */

function sauvegarderPartie() {

    const donnees = {
        joueurs,
        questionsUtilisees,
        niveau,
        manche,
        cycle,
        questionActuelle,
        participantsTour,
        indexJoueur,
        tempsRestant,
        finChrono,
        tempsRestantReponse,
        finChronoReponse,
        sonActif,
        phase,
        partieTerminee,
        derniereElimination,
        correctionFaite
    };

    try {
        localStorage.setItem(CLE, JSON.stringify(donnees));
        actualiserBoutonReprise();
    } catch (erreur) {
        console.error("Sauvegarde impossible :", erreur);
    }
}

function chargerPartie() {

    try {
        const d = JSON.parse(localStorage.getItem(CLE));

        if (!d || !Array.isArray(d.joueurs) || !d.joueurs.length) {
            return null;
        }

        return d;
    } catch {
        return null;
    }
}

function actualiserBoutonReprise() {

    const d = chargerPartie();

    if (d && d.phase !== "accueil") {
        $("btnReprendre").classList.remove("hidden");
    } else {
        $("btnReprendre").classList.add("hidden");
    }
}

function reprendrePartie() {

    const d = chargerPartie();

    if (!d) {
        alert("Aucune partie sauvegardée.");
        return;
    }

    joueurs = d.joueurs;
    questionsUtilisees = d.questionsUtilisees || [];

    niveau = d.niveau;
    manche = d.manche;
    cycle = d.cycle;

    questionActuelle = d.questionActuelle;
    participantsTour = d.participantsTour || [];
    indexJoueur = d.indexJoueur || 0;

    tempsRestant = d.tempsRestant ?? TEMPS_REFLEXION;
    finChrono = d.finChrono;

    tempsRestantReponse =
        d.tempsRestantReponse ?? TEMPS_REPONSE;

    finChronoReponse = d.finChronoReponse || null;

    sonActif = d.sonActif !== false;
    phase = d.phase;
    partieTerminee = d.partieTerminee;

    derniereElimination = d.derniereElimination || [];
    correctionFaite = d.correctionFaite || false;

    actualiserBoutonSon();

    restaurerEcran();
}

function restaurerEcran() {

    switch (phase) {

        case "question":
            afficherEcran("question");
            actualiserQuestion();

            if (finChrono && Date.now() < finChrono) {
                lancerChronometre(
                    Math.ceil((finChrono - Date.now()) / 1000)
                );
            } else {
                commencerPassage();
            }
            break;

        case "passage":
            afficherPassage();
            break;

        case "reponse":
            afficherEcran("reponse");
            afficherInformationsReponse(false);

            if (finChronoReponse && Date.now() < finChronoReponse) {
                lancerChronometreReponse(
                    (finChronoReponse - Date.now()) / 1000
                );
            } else {
                tempsEcouleReponse();
            }
            break;

        case "confirmation":
            afficherEcran("confirmation");
            break;

        case "correction":
            afficherCorrection();
            break;

        case "resultats":
            afficherResultats();
            break;

        case "victoire":
            afficherVictoire();
            break;

        default:
            afficherEcran("accueil");
    }
}


/* ==========================================
   SONS
========================================== */

let contexteAudio = null;

function jouerSon(frequence = 600, duree = 0.15) {

    if (!sonActif) return;

    try {
        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        if (!contexteAudio) {
            contexteAudio = new AudioContext();
        }

        if (contexteAudio.state === "suspended") {
            contexteAudio.resume();
        }

        const oscillateur = contexteAudio.createOscillator();
        const volume = contexteAudio.createGain();

        oscillateur.type = "sine";
        oscillateur.frequency.value = frequence;

        volume.gain.setValueAtTime(0.08, contexteAudio.currentTime);
        volume.gain.exponentialRampToValueAtTime(
            0.001,
            contexteAudio.currentTime + duree
        );

        oscillateur.connect(volume);
        volume.connect(contexteAudio.destination);

        oscillateur.start();
        oscillateur.stop(contexteAudio.currentTime + duree);

    } catch (erreur) {
        console.warn("Son indisponible.");
    }
}

function basculerSon() {
    sonActif = !sonActif;
    actualiserBoutonSon();
    sauvegarderPartie();

    if (sonActif) jouerSon(700);
}

function actualiserBoutonSon() {
    $("btnSon").textContent = sonActif ? "🔊" : "🔇";
}


/* ==========================================
   INSCRIPTION
========================================== */

function afficherConfiguration() {
    afficherEcran("configuration");
}

function genererJoueurs() {

    const nombre = Number($("nombreJoueurs").value);

    if (!Number.isInteger(nombre) || nombre < 2 || nombre > 20) {
        alert("Choisis entre 2 et 20 joueurs.");
        return;
    }

    $("listeNoms").innerHTML = "";

    for (let i = 0; i < nombre; i++) {

        const ligne = document.createElement("div");
        ligne.className = "player-input";

        const numero = document.createElement("span");
        numero.className = "player-number";
        numero.textContent = i + 1;

        const input = document.createElement("input");
        input.className = "nom-joueur";
        input.maxLength = 20;
        input.placeholder = "Nom du joueur " + (i + 1);
        input.autocomplete = "off";

        ligne.append(numero, input);
        $("listeNoms").appendChild(ligne);
    }

    $("btnLancer").classList.remove("hidden");
}


/* ==========================================
   INITIALISATION DE LA PARTIE
========================================== */

function commencerPartie() {

    const noms = [
        ...document.querySelectorAll(".nom-joueur")
    ].map(champ => champ.value.trim());

    if (noms.length < 2 || noms.some(n => !n)) {
        alert("Remplis tous les noms.");
        return;
    }

    const uniques = noms.map(n => n.toLocaleLowerCase());

    if (new Set(uniques).size !== noms.length) {
        alert("Les noms des joueurs doivent être différents.");
        return;
    }

    clearInterval(chronometre);
    clearInterval(chronometreReponse);

    joueurs = noms.map((nom, index) => ({
        id: index + 1,
        nom,
        actif: true,
        scoreCycle: 0,
        scoreTotal: 0,
        bonnes: 0,
        mauvaises: 0,
        reponses: [],
        reponseActuelle: null,
        correcteActuelle: false
    }));

    questionsUtilisees = [];

    niveau = 1;
    manche = 1;
    cycle = 1;

    partieTerminee = false;
    correctionFaite = false;
    finChronoReponse = null;

    preparerNouvelleManche();
}


/* ==========================================
   DIFFICULTE PROGRESSIVE
========================================== */

function calculerNiveau() {
    const elimines = joueurs.filter(j => !j.actif).length;
    return Math.min(5, 1 + elimines);
}


/* ==========================================
   SELECTION ALEATOIRE DES QUESTIONS
========================================== */

function obtenirQuestion() {

    let disponibles = banque[niveau].filter(question =>
        !questionsUtilisees.includes(question.id)
    );

    if (disponibles.length === 0) {

        questionsUtilisees = questionsUtilisees.filter(id =>
            !id.startsWith(niveau + "-")
        );

        disponibles = banque[niveau];
    }

    const question = melanger(disponibles)[0];

    questionsUtilisees.push(question.id);

    return question;
}


/* ==========================================
   PREPARATION D'UNE MANCHE
========================================== */

function preparerNouvelleManche() {

    clearInterval(chronometre);
    clearInterval(chronometreReponse);

    if (joueursActifs().length <= 1) {
        terminerPartie();
        return;
    }

    niveau = calculerNiveau();

    questionActuelle = obtenirQuestion();

    participantsTour = joueursActifs().map(j => j.id);
    indexJoueur = 0;

    correctionFaite = false;
    finChronoReponse = null;
    tempsRestantReponse = TEMPS_REPONSE;

    joueurs.forEach(j => {
        j.reponseActuelle = null;
        j.correcteActuelle = false;
    });

    phase = "question";

    afficherEcran("question");
    actualiserQuestion();

    lancerChronometre(TEMPS_REFLEXION);
    sauvegarderPartie();
}

function actualiserQuestion() {

    $("niveauLabel").textContent = "NIVEAU " + niveau;
    $("mancheLabel").textContent = `MANCHE ${manche} / 5`;

    $("typeQuestion").textContent =
        questionActuelle.type.toUpperCase();

    $("questionTexte").textContent =
        questionActuelle.q;

    $("timer").textContent = tempsRestant;

    afficherStatutJoueurs();
}

function afficherStatutJoueurs() {

    const conteneur = $("statutJoueurs");
    conteneur.innerHTML = "";

    joueursActifs().forEach(joueur => {

        const ligne = document.createElement("div");
        ligne.className = "status-player";

        const nom = document.createElement("span");
        nom.textContent = joueur.nom;

        const statut = document.createElement("span");
        statut.textContent = "EN JEU";

        ligne.append(nom, statut);
        conteneur.appendChild(ligne);
    });
}


/* ==========================================
   CHRONOMETRE COLLECTIF DE 30 SECONDES
========================================== */

function lancerChronometre(duree = TEMPS_REFLEXION) {

    clearInterval(chronometre);

    tempsRestant = duree;
    finChrono = Date.now() + duree * 1000;

    $("timerCircle").classList.remove("warning");
    $("timer").textContent = duree;
    $("timerMessage").textContent = "Réfléchissez à la réponse !";

    chronometre = setInterval(() => {

        tempsRestant = Math.max(
            0,
            Math.ceil((finChrono - Date.now()) / 1000)
        );

        $("timer").textContent = tempsRestant;

        if (tempsRestant <= 10) {

            $("timerCircle").classList.add("warning");

            if (tempsRestant > 0) jouerSon(350, 0.07);
        }

        if (tempsRestant <= 0) {

            clearInterval(chronometre);

            $("timerMessage").textContent = "Temps écoulé !";

            commencerPassage();
            return;
        }

        sauvegarderPartie();

    }, 250);
}


/* ==========================================
   PASSAGE DU TELEPHONE
========================================== */

function commencerPassage() {

    clearInterval(chronometre);

    indexJoueur = 0;
    phase = "passage";

    afficherPassage();
}

function afficherPassage() {

    const participants = obtenirParticipants();

    if (indexJoueur >= participants.length) {
        terminerCorrection();
        return;
    }

    const joueur = participants[indexJoueur];

    $("joueurActuelNom").textContent = joueur.nom;

    phase = "passage";

    afficherEcran("passage");
    sauvegarderPartie();
}

function confirmerIdentite() {

    const joueur = obtenirParticipants()[indexJoueur];

    if (!joueur || joueur.reponseActuelle !== null) return;

    afficherInformationsReponse(true);

    phase = "reponse";

    afficherEcran("reponse");

    // Le chronomètre individuel commence maintenant.
    lancerChronometreReponse(TEMPS_REPONSE);

    $("reponseJoueur").focus();
    sauvegarderPartie();
}

function afficherInformationsReponse(nouvelleReponse = true) {

    const joueur = obtenirParticipants()[indexJoueur];

    if (!joueur) return;

    $("nomRepondant").textContent = joueur.nom;

    $("questionPourJoueur").textContent =
        questionActuelle.q;

    $("progressionReponse").textContent =
        `${indexJoueur + 1} / ${obtenirParticipants().length}`;

    if (nouvelleReponse) {
        $("reponseJoueur").value = "";
    }

    $("reponseJoueur").disabled = false;
    $("btnValiderReponse").disabled = false;
    $("btnJeNeSaisPas").disabled = false;
}


/* ==========================================
   CHRONOMETRE INDIVIDUEL DE 5 SECONDES
========================================== */

function lancerChronometreReponse(duree = TEMPS_REPONSE) {

    clearInterval(chronometreReponse);

    reponseEnCours = true;

    tempsRestantReponse = Math.max(0, duree);
    finChronoReponse = Date.now() + duree * 1000;

    const panneau = $("individualTimer");

    panneau.classList.remove("urgent");

    $("timerReponse").textContent =
        Math.ceil(tempsRestantReponse);

    $("timerReponseBar").style.width =
        (tempsRestantReponse / TEMPS_REPONSE * 100) + "%";

    $("messageTimerReponse").textContent =
        "Tu as 5 secondes pour répondre !";

    chronometreReponse = setInterval(() => {

        if (!reponseEnCours || phase !== "reponse") {
            clearInterval(chronometreReponse);
            return;
        }

        const millisecondes = Math.max(
            0,
            finChronoReponse - Date.now()
        );

        tempsRestantReponse = millisecondes / 1000;

        const secondes = Math.ceil(tempsRestantReponse);

        $("timerReponse").textContent = secondes;

        $("timerReponseBar").style.width =
            (tempsRestantReponse / TEMPS_REPONSE * 100) + "%";

        if (secondes <= 2) {
            $("individualTimer").classList.add("urgent");
            $("messageTimerReponse").textContent =
                "Dépêche-toi ! Le temps passe !";
        }

        if (secondes > 0 && secondes <= 3) {
            jouerSon(450, 0.06);
        }

        if (millisecondes <= 0) {
            clearInterval(chronometreReponse);
            tempsEcouleReponse();
            return;
        }

        // Sauvegarde périodique du temps restant.
        if (secondes !== tempsRestantReponseSauvegarde) {
            tempsRestantReponseSauvegarde = secondes;
            sauvegarderPartie();
        }

    }, 100);
}

let tempsRestantReponseSauvegarde = null;


/* ==========================================
   FIN DU TEMPS INDIVIDUEL
========================================== */

function tempsEcouleReponse() {

    if (!reponseEnCours || phase !== "reponse") return;

    reponseEnCours = false;

    clearInterval(chronometreReponse);

    tempsRestantReponse = 0;
    finChronoReponse = null;

    $("timerReponse").textContent = "0";
    $("timerReponseBar").style.width = "0%";
    $("messageTimerReponse").textContent = "Temps écoulé !";

    $("reponseJoueur").disabled = true;
    $("btnValiderReponse").disabled = true;
    $("btnJeNeSaisPas").disabled = true;

    jouerSon(220, 0.4);

    // Réponse vide = mauvaise réponse = 0 point.
    enregistrerReponse("", true);
}


/* ==========================================
   CORRECTION AUTOMATIQUE
========================================== */

function normaliserReponse(valeur) {

    return String(valeur)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(",", ".");
}

function reponseCorrecte(reponse) {

    const saisie = normaliserReponse(reponse);
    const solution = normaliserReponse(questionActuelle.a);

    if (saisie === solution) return true;

    if (saisie !== "" && solution !== "") {
        const a = Number(saisie);
        const b = Number(solution);

        if (Number.isFinite(a) && Number.isFinite(b)) {
            return Math.abs(a - b) < 0.0000001;
        }
    }

    return false;
}


/* ==========================================
   ENREGISTREMENT DES REPONSES
========================================== */

function enregistrerReponse(reponse, tempsEcoule = false) {

    const joueur = obtenirParticipants()[indexJoueur];

    if (!joueur || joueur.reponseActuelle !== null) return;

    // Arrêter le chronomètre individuel.
    reponseEnCours = false;

    clearInterval(chronometreReponse);

    finChronoReponse = null;

    tempsRestantReponse = 0;

    joueur.reponseActuelle = reponse;

    joueur.reponses.push({
        cycle,
        manche,
        question: questionActuelle.q,
        reponse,
        solution: questionActuelle.a,
        tempsEcoule
    });

    $("reponseJoueur").disabled = true;
    $("btnValiderReponse").disabled = true;
    $("btnJeNeSaisPas").disabled = true;

    if (tempsEcoule) {

        $("titreConfirmation").textContent = "Temps écoulé !";

        $("confirmationMessage").textContent =
            "Tu n'as pas répondu dans les 5 secondes. Ta réponse vaut 0 point. Passe le téléphone au prochain joueur.";

    } else {

        $("titreConfirmation").textContent = "Réponse enregistrée !";

        $("confirmationMessage").textContent =
            "Ta réponse est protégée. Passe maintenant le téléphone au prochain joueur.";
    }

    phase = "confirmation";

    afficherEcran("confirmation");
    sauvegarderPartie();
}

function validerReponse() {

    if (!reponseEnCours || phase !== "reponse") return;

    // Vérification supplémentaire : le délai peut être dépassé
    // entre deux actualisations de l'écran.
    if (Date.now() >= finChronoReponse) {
        tempsEcouleReponse();
        return;
    }

    const reponse = $("reponseJoueur").value.trim();

    if (!reponse) {
        alert("Entre une réponse ou appuie sur Je ne sais pas.");
        return;
    }

    enregistrerReponse(reponse, false);
}

function passerQuestion() {

    if (!reponseEnCours || phase !== "reponse") return;

    enregistrerReponse("", false);
}

function continuerApresReponse() {

    indexJoueur++;

    tempsRestantReponse = TEMPS_REPONSE;
    finChronoReponse = null;

    afficherPassage();
}


/* ==========================================
   CORRECTION COLLECTIVE
========================================== */

function terminerCorrection() {

    clearInterval(chronometre);
    clearInterval(chronometreReponse);

    if (correctionFaite) {
        afficherCorrection();
        return;
    }

    obtenirParticipants().forEach(joueur => {

        const reponse = joueur.reponseActuelle ?? "";
        const correcte = reponseCorrecte(reponse);

        joueur.correcteActuelle = correcte;

        if (correcte) {

            joueur.scoreCycle += 2;
            joueur.scoreTotal += 2;
            joueur.bonnes++;

            jouerSon(850, 0.2);

        } else {

            joueur.mauvaises++;
        }
    });

    correctionFaite = true;
    phase = "correction";

    afficherCorrection();
    sauvegarderPartie();
}

function afficherCorrection() {

    if (!questionActuelle) return;

    afficherEcran("correction");

    $("correctionType").textContent =
        questionActuelle.type.toUpperCase();

    $("correctionQuestion").textContent =
        questionActuelle.q;

    $("bonneReponse").textContent =
        questionActuelle.a;

    $("explicationTexte").textContent =
        questionActuelle.explication;

    const conteneur = $("correctionJoueurs");
    conteneur.innerHTML = "";

    obtenirParticipants().forEach(joueur => {

        const ligne = document.createElement("div");
        ligne.className = "correction-player";

        const nom = document.createElement("span");
        nom.textContent = joueur.nom;

        const statut = document.createElement("span");

        statut.className = joueur.correcteActuelle
            ? "correct-status"
            : "wrong-status";

        statut.textContent = joueur.correcteActuelle
            ? "+2 POINTS"
            : "0 POINT";

        ligne.append(nom, statut);
        conteneur.appendChild(ligne);
    });
}

function continuerApresCorrection() {

    if (manche >= 5) {
        afficherResultats();
        return;
    }

    manche++;
    preparerNouvelleManche();
}


/* ==========================================
   CLASSEMENT
========================================== */

function trierJoueurs() {

    return [...joueurs].sort((a, b) => {

        if (a.actif !== b.actif) {
            return a.actif ? -1 : 1;
        }

        return b.scoreCycle - a.scoreCycle ||
            b.scoreTotal - a.scoreTotal;
    });
}

function afficherResultats() {

    clearInterval(chronometre);
    clearInterval(chronometreReponse);

    phase = "resultats";

    afficherEcran("resultats");

    const liste = $("resultatsListe");
    liste.innerHTML = "";

    trierJoueurs().forEach((joueur, index) => {

        const ligne = document.createElement("div");
        ligne.className = "result-player";

        const infos = document.createElement("div");

        const nom = document.createElement("strong");
        nom.textContent = `${index + 1}. ${joueur.nom}`;

        const detail = document.createElement("small");
        detail.textContent =
            `${joueur.bonnes} bonnes réponses · ` +
            `${joueur.mauvaises} mauvaises · ` +
            `${joueur.scoreTotal} points au total`;

        infos.append(nom, detail);

        const score = document.createElement("span");
        score.className = "score";
        score.textContent = joueur.scoreCycle + " pts";

        ligne.append(infos, score);

        liste.appendChild(ligne);
    });

    $("resumeElimination").textContent =
        "Les joueurs ayant moins de 5 points sur les cinq manches seront éliminés. Les autres continueront.";

    $("btnSuite").textContent = "VALIDER LES ÉLIMINATIONS";
    $("btnSuite").onclick = continuerPartie;

    sauvegarderPartie();
}


/* ==========================================
   ELIMINATION
========================================== */

function appliquerEliminations() {

    derniereElimination = [];

    joueurs.forEach(joueur => {

        if (joueur.actif && joueur.scoreCycle < 5) {

            joueur.actif = false;
            derniereElimination.push(joueur.id);
        }
    });

    let survivants = joueursActifs();

    let egaliteSauvee = false;

    if (survivants.length === 0) {

        egaliteSauvee = true;

        const meilleurScore = Math.max(
            ...joueurs.map(j => j.scoreCycle)
        );

        joueurs.forEach(joueur => {

            if (joueur.scoreCycle === meilleurScore) {
                joueur.actif = true;
            }
        });

        survivants = joueursActifs();

        // Seuls les joueurs réellement éliminés restent éliminés.
        derniereElimination = joueurs
            .filter(j => !j.actif)
            .map(j => j.id);
    }

    joueurs.forEach(joueur => {
        joueur.scoreCycle = 0;
    });

    return {
        elimines: [...derniereElimination],
        survivants: survivants.length,
        egaliteSauvee
    };
}


/* ==========================================
   VALIDATION DES RESULTATS
========================================== */

function continuerPartie() {

    const resultat = appliquerEliminations();

    const elimines = joueurs.filter(j =>
        resultat.elimines.includes(j.id)
    );

    const survivants = joueursActifs();

    if (survivants.length <= 1) {
        terminerPartie();
        return;
    }

    if (resultat.egaliteSauvee) {
        $("resumeElimination").textContent =
            "Égalité générale ! Les meilleurs scores sont conservés pour continuer la compétition.";
    }

    if (elimines.length > 0) {

        afficherEcran("resultats");

        $("resultatsListe").querySelectorAll(".result-player")
            .forEach(ligne => {

                const nom = ligne.querySelector("strong")?.textContent || "";

                if (elimines.some(j => nom.endsWith(j.nom))) {
                    ligne.classList.add("eliminated");
                }
            });

        $("resumeElimination").innerHTML = `
            <span class="elimination-title">ÉLIMINATIONS</span>
            ${elimines.map(j => "❌ " + echapperHTML(j.nom)).join("<br>")}
            <br><br>
            <span class="survival-title">SURVIVANTS</span>
            ${survivants.map(j => "👑 " + echapperHTML(j.nom)).join("<br>")}
            <br><br>
            Le prochain niveau sera : ${calculerNiveau()}.
        `;

        $("btnSuite").textContent = "PASSER AU PROCHAIN NIVEAU";
        $("btnSuite").onclick = lancerCycleSuivant;

        sauvegarderPartie();

    } else {

        lancerCycleSuivant();
    }
}

function lancerCycleSuivant() {

    cycle++;
    manche = 1;

    niveau = calculerNiveau();

    $("btnSuite").onclick = continuerPartie;

    preparerNouvelleManche();
}


/* ==========================================
   VICTOIRE
========================================== */

function terminerPartie() {

    clearInterval(chronometre);
    clearInterval(chronometreReponse);

    reponseEnCours = false;

    partieTerminee = true;
    phase = "victoire";

    afficherVictoire();
    jouerSon(900, 0.5);

    sauvegarderPartie();
}

function afficherVictoire() {

    afficherEcran("victoire");

    const survivants = joueursActifs();

    if (survivants.length === 1) {

        const champion = survivants[0];

        $("nomChampion").textContent = champion.nom;

        $("scoreChampion").textContent =
            champion.scoreTotal + " points au total";

        $("historiqueChampion").textContent =
            `${champion.bonnes} bonnes réponses · ` +
            `${champion.mauvaises} mauvaises réponses`;

    } else {

        const meilleur = Math.max(
            ...joueurs.map(j => j.scoreTotal)
        );

        const champions = joueurs.filter(j =>
            j.scoreTotal === meilleur
        );

        $("nomChampion").textContent =
            champions.map(j => j.nom).join(" & ");

        $("scoreChampion").textContent =
            meilleur + " points au total";

        $("historiqueChampion").textContent =
            "Égalité finale entre les meilleurs joueurs.";
    }
}


/* ==========================================
   NOUVELLE PARTIE
========================================== */

function recommencerJeu() {

    clearInterval(chronometre);
    clearInterval(chronometreReponse);

    reponseEnCours = false;

    localStorage.removeItem(CLE);

    joueurs = [];
    questionsUtilisees = [];

    niveau = 1;
    manche = 1;
    cycle = 1;

    partieTerminee = false;
    phase = "accueil";

    finChrono = null;
    finChronoReponse = null;

    $("nombreJoueurs").value = 4;
    $("listeNoms").innerHTML = "";

    $("btnLancer").classList.add("hidden");
    $("btnReprendre").classList.add("hidden");

    $("btnSuite").onclick = continuerPartie;

    afficherEcran("accueil");
}


/* ==========================================
   INITIALISATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    creerBanqueQuestions();

    afficherEcran("accueil");

    actualiserBoutonSon();
    actualiserBoutonReprise();

    $("nombreJoueurs").addEventListener("keydown", event => {

        if (event.key === "Enter") {
            genererJoueurs();
        }
    });

    $("reponseJoueur").addEventListener("keydown", event => {

        if (event.key === "Enter") {
            validerReponse();
        }
    });

});
