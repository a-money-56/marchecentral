// State machine déterministe de l'agent de négociation — spec §12 couche 1.
// Aucun appel LLM ici, aucun traitement de données personnelles.

export type Etat =
  | "attente_accord_prix"
  | "attente_quantite"
  | "attente_numero"
  | "attente_nom"
  | "attente_localisation"
  | "attente_delai"
  | "attente_livraison"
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

export function messageRecentrage(): string {
  return (
    `Je vous comprends parfaitement, et votre demande est ma priorité. ` +
    `Voici ce que je fais : je transmets immédiatement votre dossier à notre équipe ` +
    `pour vérifier si un meilleur prix peut vous être accordé, et je reviens vers ` +
    `vous dans les plus brefs délais. Pour cela, j'ai besoin de votre numéro de ` +
    `téléphone afin de vous recontacter en priorité.`
  );
}

export function extraireTelephone(texte: string): string | null {
  const compact = texte.replace(/[\s.\-()]/g, "");
  const m = compact.match(/(?:\+?237)?([26]\d{8})/);
  return m ? `+237${m[1]}` : null;
}

export function extraireQuantite(texte: string): number | null {
  const t = texte.toLowerCase();
  // Chercher un nombre suivi ou précédé de mots-clés
  const m = t.match(/(\d+)\s*(pi[èe]ce|unit[ée]|exemplaire|carton|lot|m[èe]tre|m\b)?/);
  if (m) return parseInt(m[1], 10);
  // Mots français pour petits nombres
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
  // Chercher un quartier connu de Douala/Yaoundé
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
  const accept = /\b(oui|ok|d'accord|daccord|parfait|ça va|ca va|accord|conviens|je prends|bien|super|excellent)\b/.test(t);
  const refuse = /\b(non|trop cher|cher|chère|pas daccord|pas d'accord|refuse|impossible|non merci)\b/.test(t);
  if (accept && !refuse) return "accept";
  if (refuse && !accept) return "refuse";
  return null;
}

export type Transition = {
  nextEtat: Etat;
  reponse: string | null;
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
        // Essayer d'extraire plusieurs infos d'un coup
        const quantite = extraireQuantite(messageClient);
        if (quantite && quantite > 0) {
          return {
            nextEtat: "attente_localisation",
            reponse: `Parfait, je note ${quantite} pièce(s). Et pour la livraison, ce serait sur quelle ville ?`,
            donnees: { quantite },
          };
        }
        return {
          nextEtat: "attente_quantite",
          reponse: "Super ! Vous en auriez besoin de combien ? Une pièce, ou plusieurs pour un chantier ?",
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
      if (recentrage) {
        return { nextEtat: "attente_numero", reponse: messageRecentrage() };
      }
      return { nextEtat: "attente_accord_prix", reponse: null };
    }

    case "attente_quantite": {
      const quantite = extraireQuantite(messageClient);
      if (quantite && quantite > 0) {
        return {
          nextEtat: "attente_localisation",
          reponse: `Noté, ${quantite} pièce(s). Et pour la livraison, ce serait sur quelle ville ?`,
          donnees: { quantite },
        };
      }
      return {
        nextEtat: "attente_quantite",
        reponse: "Je n'ai pas saisi la quantité. Combien de pièces vous faudrait-il ?",
      };
    }

    case "attente_localisation": {
      const loc = extraireLocalisation(messageClient);
      if (loc) {
        return {
          nextEtat: "attente_delai",
          reponse: `D'accord, ${loc}. Et vous en auriez besoin pour quand exactement ? C'est urgent ou vous avez un peu de marge ?`,
          donnees: { localisation: loc },
        };
      }
      return {
        nextEtat: "attente_localisation",
        reponse: "Je n'ai pas bien compris la ville. Vous êtes sur Douala, Yaoundé, ou ailleurs ?",
      };
    }

    case "attente_delai": {
      const delai = extraireDelai(messageClient);
      if (delai) {
        return {
          nextEtat: "attente_livraison",
          reponse: "Compris. Dernière question : vous préférez qu'on vous livre, ou vous passez récupérer en boutique ?",
          donnees: { delai },
        };
      }
      return {
        nextEtat: "attente_delai",
        reponse: "Pourriez-vous préciser le délai ? Urgent, cette semaine, ou dans le mois ?",
      };
    }

    case "attente_livraison": {
      const t = messageClient.toLowerCase();
      const livraison = /\b(livr[ée]e?|livraison|amenez|apportez|envoyez)\b/.test(t);
      const recuperation = /\b(r[ée]cup[ée]r[ée]?|passer|viens|venir|boutique|magasin|retrait)\b/.test(t);
      
      if (livraison || recuperation) {
        const souhaiteLivraison = livraison && !recuperation;
        return {
          nextEtat: "attente_numero",
          reponse: souhaiteLivraison
            ? "Parfait, on s'occupe de la livraison. Je peux avoir votre numéro de téléphone pour vous joindre ?"
            : "D'accord, vous passerez récupérer. Un numéro de téléphone pour vous prévenir quand ce sera prêt ?",
          donnees: { livraison: souhaiteLivraison },
        };
      }
      return {
        nextEtat: "attente_livraison",
        reponse: "Je n'ai pas compris : livraison ou retrait en boutique ?",
      };
    }

    case "attente_numero": {
      const tel = extraireTelephone(messageClient);
      if (tel) {
        return {
          nextEtat: "attente_nom",
          reponse: "Merci ! Et je peux avoir votre nom ? Prénom et nom, ou le nom de votre entreprise.",
          donnees: { numero: tel },
        };
      }
      return {
        nextEtat: "attente_numero",
        reponse: "Je n'ai pas réussi à détecter un numéro valide. Pouvez-vous me le donner sous la forme 6 90 00 00 00 ?",
      };
    }

    case "attente_nom": {
      const nom = messageClient.trim();
      if (nom.length >= 2) {
        return {
          nextEtat: "terminee",
          reponse: null, // Le service génèrera le récapitulatif via LLM
          donnees: { nom },
          action: "creer_demande",
        };
      }
      return {
        nextEtat: "attente_nom",
        reponse: "Pouvez-vous préciser votre nom ou celui de votre entreprise ?",
      };
    }

    default:
      return { nextEtat: etat, reponse: "Cette conversation est terminée." };
  }
}