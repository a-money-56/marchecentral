// State machine déterministe de l'agent de négociation — spec §12 couche 1.
// Aucun appel LLM ici, aucun traitement de données personnelles.

export type Etat =
  | "attente_accord_prix"
  | "attente_numero"
  | "attente_nom"
  | "terminee"
  | "abandonnee";

export type Intent = "accept" | "refuse" | "negocier" | "question";

export type ContexteAnnonce = {
  nomProduit: string;
  prixVente: number;
};

export function messageInitial(ctx: ContexteAnnonce): string {
  return (
    `Bonjour ! Je suis l'assistant Marché Central, je négocie pour le compte de notre ` +
    `vendeur partenaire. Le prix affiché pour « ${ctx.nomProduit} » est de ` +
    `${ctx.prixVente.toLocaleString("fr-FR")} FCFA. Cela vous convient-il ?`
  );
}

// Recentrage "client prioritaire" : le client se sent écouté et pris en
// charge, et la conversation bascule vers la collecte des coordonnées.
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

export function classerDeterministe(texte: string): Intent | null {
  const t = texte.toLowerCase();
  const accept = /\b(oui|ok|d'accord|daccord|parfait|ça va|ca va|accord|conviens|je prends|bien)\b/.test(t);
  const refuse = /\b(non|trop cher|cher|chère|pas daccord|pas d'accord|refuse|impossible|non merci)\b/.test(t);
  if (accept && !refuse) return "accept";
  if (refuse && !accept) return "refuse";
  return null; // ambigu → LLM
}

export type Transition = {
  nextEtat: Etat;
  reponse: string | null; // null = le service génère via LLM (hors-script)
  action?: "creer_demande";
  numero?: string;
  nom?: string;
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
        return {
          nextEtat: "attente_numero",
          reponse:
            "Parfait ! Pour continuer, pouvez-vous nous communiquer votre numéro de téléphone pour vous recontacter ?",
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
      // negocier / question : au 3e message sans décision, recentrage
      // prioritaire qui fait avancer vers la collecte des coordonnées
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
          reponse: "Merci ! Quel est le nom de votre entreprise ou votre nom complet ?",
          numero: tel,
        };
      }
      return {
        nextEtat: "attente_numero",
        reponse:
          "Je n'ai pas réussi à détecter un numéro valide. Pouvez-vous me le donner sous la forme 6 90 00 00 00 ?",
      };
    }

    case "attente_nom": {
      const nom = messageClient.trim();
      if (nom.length >= 2) {
        return {
          nextEtat: "terminee",
          reponse:
            "Merci ! Votre demande a bien été enregistrée. Un agent Marché Central vous contactera très vite pour confirmer la disponibilité et vous envoyer le lien de paiement au cas où vous souhaiterez régler par mobile.",
          nom,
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