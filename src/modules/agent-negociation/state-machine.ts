// State machine déterministe de l'agent de négociation — spec §12 couche 1.
// Aucun appel LLM ici, aucun traitement de données personnelles.
//
// Ordre de collecte (priorité historique) :
// accord prix → NUMÉRO → NOM → LOCALISATION → délai → livraison → quantité → clôture.
// reponse === null signifie : le service génère la réponse via LLM (relance humaine).

export type Etat =
  | "attente_accord_prix"
  | "attente_numero"
  | "attente_nom"
  | "attente_localisation"
  | "attente_delai"
  | "attente_livraison"
  | "attente_quantite"
  | "terminee"
  | "abandonnee";

export type Intent = "accept" | "refuse" | "negocier" | "question";

export type ContexteAnnonce = {
  nomProduit: string;
  prixVente: number;
  prenomAgente: string;
};

export type DonneesCollectees = {
  numero?: string;
  nom?: string;
  quantite?: number;
  localisation?: string;
  delai?: string;
  livraison?: boolean;
};

export function messageInitial(ctx: ContexteAnnonce): string {
  return (
    `Bonjour ! Je suis ${ctx.prenomAgente} de Marché Central. ` +
    `Je vois que vous êtes intéressé par « ${ctx.nomProduit} » affiché à ` +
    `${ctx.prixVente.toLocaleString("fr-FR")} FCFA. Ce prix vous convient pour démarrer ?`
  );
}

// Recentrage "client prioritaire" : on propose de créer le dossier
// et de rappeler sous 10 minutes, pour débloquer la conversation.
export function messageRecentrage(): string {
  return (
    `Je vous comprends parfaitement, et votre demande est ma priorité. ` +
    `Voici ce que je vous propose : laissez-moi simplement votre numéro de téléphone, ` +
    `je crée votre dossier chez nous et un collègue vous rappelle dans les 10 minutes ` +
    `maximum pour vous proposer la meilleure offre possible.`
  );
}

export function extraireTelephone(texte: string): string | null {
  const compact = texte.replace(/[\s.\-()]/g, "");
  const m = compact.match(/(?:\+?237)?([26]\d{8})/);
  return m ? `+237${m[1]}` : null;
}

export function extraireQuantite(texte: string): number | null {
  const t = texte.toLowerCase();
  const m = t.match(/(\d+)\s*(pi[èe]ce|unit[ée]|exemplaire|carton|lot|m[èe]tre|m\b)?/);
  if (m) return parseInt(m[1], 10);
  const mots: Record<string, number> = {
    "un": 1, "une": 1, "deux": 2, "trois": 3, "quatre": 4, "cinq": 5,
    "six": 6, "sept": 7, "huit": 8, "neuf": 9, "dix": 10,
  };
  for (const [mot, val] of Object.entries(mots)) {
    if (new RegExp(`\\b${mot}\\b`, "i").test(t)) return val;
  }
  return null;
}

export function extraireLocalisation(texte: string): string | null {
  const villes = [
    "douala", "yaoundé", "yaounde", "bafoussam", "bamenda", "garoua",
    "maroua", "nkongsamba", "kribi", "limbe", "buea", "ebolowa", "bertoua",
    "ngaoundéré", "ngaoundere", "loum", "nkambe", "edea",
  ];
  const t = texte.toLowerCase();
  for (const ville of villes) {
    if (t.includes(ville)) return ville.charAt(0).toUpperCase() + ville.slice(1);
  }
  const quartiers = [
    "akwa", "bonanjo", "bonaberi", "deido", "bali", "bepanda", "nkol-bisson",
    "bastos", "mvan", "elig-essono", "mendong", "biyem-assi", "etoudi",
  ];
  for (const q of quartiers) {
    if (t.includes(q)) return q.charAt(0).toUpperCase() + q.slice(1);
  }
  return texte.trim().length >= 3 ? texte.trim() : null;
}

export function extraireDelai(texte: string): string | null {
  const t = texte.toLowerCase();
  if (/\b(urgent|imm[ée]diat|tout de suite|maintenant|asap)\b/.test(t)) return "urgent";
  if (/\b(aujourd'?hui|ce soir|dans la journ[ée]e)\b/.test(t)) return "aujourd'hui";
  if (/\b(demain|apr[èe]s-?midi)\b/.test(t)) return "demain";
  if (/\b(cette semaine|dans la semaine|quelques jours)\b/.test(t)) return "cette semaine";
  if (/\b(semaine prochaine|la semaine prochaine)\b/.test(t)) return "semaine prochaine";
  if (/\b(dans le mois|ce mois|pas press[ée])\b/.test(t)) return "ce mois";
  return texte.trim().length >= 2 ? texte.trim() : null;
}

export function classerDeterministe(texte: string): Intent | null {
  const t = texte.toLowerCase();
  const accept = /\b(oui|ok|d'accord|daccord|parfait|ça va|ca va|accord|conviens|je prends|bien|super)\b/.test(t);
  const refuse = /\b(non|trop cher|cher|chère|pas daccord|pas d'accord|refuse|impossible|non merci)\b/.test(t);
  if (accept && !refuse) return "accept";
  if (refuse && !accept) return "refuse";
  return null; // ambigu → LLM
}

export type Transition = {
  nextEtat: Etat;
  reponse: string | null; // null = le service génère via LLM (relance humaine)
  action?: "creer_demande";
  donnees?: DonneesCollectees;
};

export function transition(
  etat: Etat,
  intent: Intent,
  messageClient: string,
  nbRefus: number,
  recentrage = false,
): Transition {
  switch (etat) {
    case "attente_accord_prix": {
      if (intent === "accept") {
        // Le client donne peut-être déjà la quantité dans son acceptation
        const quantite = extraireQuantite(messageClient);
        return {
          nextEtat: "attente_numero",
          reponse:
            "Super ! Pour que je puisse vous recontacter rapidement, c'est quoi votre numéro de téléphone ?",
          donnees: quantite ? { quantite } : undefined,
        };
      }
      if (intent === "refuse") {
        if (nbRefus + 1 >= 2) {
          return {
            nextEtat: "abandonnee",
            reponse:
              "Entendu, nous respectons votre décision. Vous pouvez revenir à tout moment sur Marché Central, nos prix évoluent régulièrement. Bonne journée !",
          };
        }
        return { nextEtat: "attente_accord_prix", reponse: null };
      }
      // Après 3 messages sans décision : recentrage prioritaire
      if (recentrage) {
        return { nextEtat: "attente_numero", reponse: messageRecentrage() };
      }
      return { nextEtat: "attente_accord_prix", reponse: null };
    }

    case "attente_numero": {
      const tel = extraireTelephone(messageClient);
      if (tel) {
        return {
          nextEtat: "attente_nom",
          reponse:
            "Parfait, c'est noté ! Et je peux avoir votre nom, ou celui de votre entreprise ?",
          donnees: { numero: tel },
        };
      }
      // Réponse hors script (ex. "lequel orange ou mtn ?") → LLM
      return { nextEtat: "attente_numero", reponse: null };
    }

    case "attente_nom": {
      const nom = messageClient.trim();
      if (nom.length >= 2) {
        return {
          nextEtat: "attente_localisation",
          reponse:
            "Enchantée ! Vous êtes situé dans quelle ville, pour organiser la suite ?",
          donnees: { nom },
        };
      }
      // Message déterministe chaleureux (le nom est une donnée
      // personnelle : jamais envoyée au LLM, conformément à la spec §15)
      return {
        nextEtat: "attente_nom",
        reponse:
          "Pardon, je n'ai pas bien saisi. Vous pouvez me redonner votre nom, ou celui de votre entreprise ?",
      };
    }

    case "attente_localisation": {
      const loc = extraireLocalisation(messageClient);
      if (loc) {
        return {
          nextEtat: "attente_delai",
          reponse: `Très bien, ${loc} ! Et vous en auriez besoin pour quand exactement ?`,
          donnees: { localisation: loc },
        };
      }
      return { nextEtat: "attente_localisation", reponse: null };
    }

    case "attente_delai": {
      const delai = extraireDelai(messageClient);
      if (delai) {
        return {
          nextEtat: "attente_livraison",
          reponse:
            "C'est noté ! Vous préférez être livré, ou passer récupérer en boutique ?",
          donnees: { delai },
        };
      }
      return { nextEtat: "attente_delai", reponse: null };
    }

    case "attente_livraison": {
      const t = messageClient.toLowerCase();
      const livraison = /\b(livr[ée]e?|livraison|amenez|apportez|envoyez)\b/.test(t);
      const recuperation = /\b(r[ée]cup[ée]r[ée]?|passer|viens|venir|boutique|magasin|retrait)\b/.test(t);
      if (livraison || recuperation) {
        const dejaQuantite = false; // le service gère le saut si quantité déjà connue
        return {
          nextEtat: "attente_quantite",
          reponse: "Parfait ! Il vous en faut combien ?",
          donnees: { livraison: livraison && !recuperation },
        };
      }
      return { nextEtat: "attente_livraison", reponse: null };
    }

    case "attente_quantite": {
      const quantite = extraireQuantite(messageClient);
      if (quantite && quantite > 0) {
        return {
          nextEtat: "terminee",
          reponse: null, // le service génère le récapitulatif
          donnees: { quantite },
          action: "creer_demande",
        };
      }
      return { nextEtat: "attente_quantite", reponse: null };
    }

    default:
      return { nextEtat: etat, reponse: "Cette conversation est terminée." };
  }
}