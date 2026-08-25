import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { choisirPrenom } from "@/lib/agent/prenoms";
import {
  classerDeterministe,
  messageInitial,
  transition,
  type Etat,
  type Intent,
  type DonneesCollectees,
} from "./state-machine";
import {
  classerIntent,
  reponseHorsScript,
  type InfoAnnoncePublique,
} from "./llm";

export type Identite = { userId: string | null; token: string | null };

export type MessageRow = {
  id: string;
  role: "agent" | "client";
  contenu: string;
  created_at: string;
};

type ConversationRow = {
  id: string;
  utilisateur_id: string | null;
  annonce_id: string;
  terme_recherche: string | null;
  etat: Etat;
  statut: string;
  token: string | null;
  numero_client: string | null;
  nom_entreprise_client: string | null;
  nb_refus: number;
  demande_id: string | null;
  prenom_agente: string | null;
  quantite: number | null;
  localisation: string | null;
  delai_souhaite: string | null;
  souhaite_livraison: boolean | null;
};

export type ResultatInit = {
  error?: string;
  conversation?: ConversationRow;
  messages?: MessageRow[];
  nouveauToken?: string | null;
};

async function lireAnnonce(annonceId: string) {
  const admin = createSupabaseAdmin();
  const { data } = await admin
    .from("annonces")
    .select("nom_produit, marque, categorie, description, prix_vente, boutique_id")
    .eq("id", annonceId)
    .single();
  return data;
}

export async function lireMessages(conversationId: string): Promise<MessageRow[]> {
  const admin = createSupabaseAdmin();
  const { data } = await admin
    .from("messages")
    .select("id, role, contenu, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  return (data ?? []) as MessageRow[];
}

async function genererRecapitulatif(
  conv: ConversationRow,
  donnees: DonneesCollectees,
  annonce: InfoAnnoncePublique,
): Promise<string> {
  const quantite = donnees.quantite ?? conv.quantite ?? 1;
  const nom = donnees.nom ?? conv.nom_entreprise_client ?? "client";
  const loc = donnees.localisation ?? conv.localisation ?? "non précisée";
  const delai = donnees.delai ?? conv.delai_souhaite ?? "non précisé";
  const livraison = donnees.livraison ?? conv.souhaite_livraison ?? true;
  
  const total = annonce.prixVente * quantite;
  
  return (
    `Parfait, je récapitule : ${quantite} × ${annonce.nomProduit}, ` +
    `${livraison ? `livré à ${loc}` : `à récupérer`}, pour ${delai}, ` +
    `au nom de ${nom}. Total : ${total.toLocaleString("fr-FR")} FCFA. ` +
    `Votre demande est validée ! Un collègue vous recontacte très vite au numéro indiqué ` +
    `pour confirmer et vous envoyer le lien de paiement. Merci de votre confiance !`
  );
}

export async function creerOuReprendreConversation(
  identite: Identite,
  annonceId: string,
  termeRecherche: string | null,
): Promise<ResultatInit> {
  const admin = createSupabaseAdmin();

  // Chercher une conversation existante uniquement si un identifiant est présent
  if (identite.userId || identite.token) {
    let query = admin
      .from("conversations")
      .select("*")
      .eq("annonce_id", annonceId)
      .eq("statut", "en_cours");
    if (identite.userId) query = query.eq("utilisateur_id", identite.userId);
    else query = query.eq("token", identite.token);

    const { data: candidates } = await query
      .order("created_at", { ascending: false })
      .limit(1);
    const existante = candidates?.[0];
    if (existante) {
      return {
        conversation: existante as ConversationRow,
        messages: await lireMessages(existante.id),
      };
    }
  }

  // Créer une nouvelle conversation
  const token = identite.token ?? crypto.randomUUID();
  const { data: conversation, error } = await admin
    .from("conversations")
    .insert({
      utilisateur_id: identite.userId,
      annonce_id: annonceId,
      terme_recherche: termeRecherche,
      token,
    })
    .select()
    .single();
  if (error || !conversation) return { error: error?.message ?? "erreur creation" };

  // Choisir un prénom pour cette conversation
  const prenomAgente = choisirPrenom(conversation.id);
  await admin
    .from("conversations")
    .update({ prenom_agente: prenomAgente })
    .eq("id", conversation.id);
  conversation.prenom_agente = prenomAgente;

  const annonce = await lireAnnonce(annonceId);
  if (!annonce) return { error: "annonce introuvable" };

  const accueil = messageInitial({
    nomProduit: annonce.nom_produit,
    prixVente: annonce.prix_vente,
    prenomAgente: prenomAgente,
  });
  await admin
    .from("messages")
    .insert({ conversation_id: conversation.id, role: "agent", contenu: accueil });

  return {
    conversation: conversation as ConversationRow,
    messages: await lireMessages(conversation.id),
    nouveauToken: identite.userId ? null : token,
  };
}

async function attacherVendeursAlternatifs(demandeId: string, conv: ConversationRow) {
  const admin = createSupabaseAdmin();
  const terme = (conv.terme_recherche ?? "").trim();
  if (!terme) return;

  const annonceChoisie = await lireAnnonce(conv.annonce_id);
  if (!annonceChoisie) return;

  const term = `%${terme}%`;

  const { data: candidates } = await admin
    .from("annonces")
    .select("id, prix_vente, boutique_id, boutiques(utilisateur_id, utilisateurs(verifie))")
    .eq("disponible", true)
    .neq("id", conv.annonce_id)
    .or(`nom_produit.ilike.${term},marque.ilike.${term},description.ilike.${term}`)
    .order("prix_vente", { ascending: true })
    .limit(10);

  const alternatifs = (candidates ?? []).filter(
    (c) =>
      c.boutique_id !== annonceChoisie.boutique_id &&
      (c.boutiques as any)?.utilisateurs?.verifie === true,
  );

  for (let i = 0; i < alternatifs.length; i++) {
    await admin.from("demandes_vendeur_alternatif").insert({
      demande_id: demandeId,
      annonce_id: alternatifs[i].id,
      ordre_priorite: i + 1,
    });
  }
}

export type ResultatMessage = {
  error?: string;
  reponse?: string;
  etat?: Etat;
  statut?: string;
  demandeId?: string | null;
  numeroAffichage?: string | null;
};

export async function traiterMessageClient(
  conversationId: string,
  identite: Identite,
  texte: string,
): Promise<ResultatMessage> {
  const admin = createSupabaseAdmin();
  const { data: conv } = await admin
    .from("conversations")
    .select("*")
    .eq("id", conversationId)
    .single();
  if (!conv) return { error: "conversation introuvable" };

  const convo = conv as ConversationRow;
  const autorise = identite.userId
    ? convo.utilisateur_id === identite.userId
    : convo.token === identite.token;
  if (!autorise) return { error: "acces refuse" };
  if (convo.statut !== "en_cours") return { error: "conversation terminee" };

  await admin
    .from("messages")
    .insert({ conversation_id: conversationId, role: "client", contenu: texte });

  const annonce = await lireAnnonce(convo.annonce_id);
  if (!annonce) return { error: "annonce introuvable" };

  const info: InfoAnnoncePublique = {
    nomProduit: annonce.nom_produit,
    marque: annonce.marque,
    categorie: annonce.categorie,
    description: annonce.description,
    prixVente: annonce.prix_vente,
  };

  const intent: Intent =
    convo.etat === "attente_accord_prix"
      ? (classerDeterministe(texte) ?? (await classerIntent(texte)))
      : "accept";

  // Boucle de négociation : au 3e message client sans décision claire,
  // recentrage prioritaire vers la collecte des coordonnées.
  const historique = await lireMessages(conversationId);
  const nbClient = historique.filter((m) => m.role === "client").length;
  const recentrage = convo.etat === "attente_accord_prix" && nbClient >= 3;

  const t = transition(convo.etat, intent, texte, convo.nb_refus, recentrage);

  let reponse = t.reponse;
  if (reponse === null && t.action === "creer_demande") {
    const donnees: DonneesCollectees = { ...(t.donnees ?? {}) };
    reponse = await genererRecapitulatif(convo, donnees, info);
  } else if (reponse === null) {
    const horsScript = intent === "accept" ? "question" : intent;
    reponse = await reponseHorsScript(
      horsScript as "refuse" | "negocier" | "question",
      texte,
      info,
      convo.prenom_agente ?? "l'assistante",
    );
  }

  const nbRefus =
    intent === "refuse" && convo.etat === "attente_accord_prix"
      ? convo.nb_refus + 1
      : convo.nb_refus;

  const update: Record<string, unknown> = { etat: t.nextEtat, nb_refus: nbRefus };
  if (t.donnees?.numero) update.numero_client = t.donnees.numero;
  if (t.donnees?.nom) update.nom_entreprise_client = t.donnees.nom;
  if (t.donnees?.quantite) update.quantite = t.donnees.quantite;
  if (t.donnees?.localisation) update.localisation = t.donnees.localisation;
  if (t.donnees?.delai) update.delai_souhaite = t.donnees.delai;
  if (t.donnees?.livraison !== undefined) update.souhaite_livraison = t.donnees.livraison;
  if (t.nextEtat === "terminee") update.statut = "terminee";
  if (t.nextEtat === "abandonnee") update.statut = "abandonnee";

  let demandeId: string | null = null;
  let numeroAffichage: string | null = null;

  if (t.action === "creer_demande") {
    const { data: demande } = await admin
      .from("demandes")
      .insert({
        utilisateur_id: convo.utilisateur_id,
        annonce_id: convo.annonce_id,
        statut: "creee",
        numero_client: t.donnees?.numero ?? convo.numero_client,
        nom_entreprise_client: t.donnees?.nom ?? convo.nom_entreprise_client,
        quantite: t.donnees?.quantite ?? convo.quantite ?? 1,
        localisation: t.donnees?.localisation ?? convo.localisation,
        delai_souhaite: t.donnees?.delai ?? convo.delai_souhaite,
        souhaite_livraison: t.donnees?.livraison ?? convo.souhaite_livraison ?? true,
      })
      .select()
      .single();
    if (demande) {
      demandeId = demande.id;
      numeroAffichage = demande.numero_affichage;
      update.demande_id = demande.id;
      await attacherVendeursAlternatifs(demande.id, convo);
    }
  }

  await admin.from("conversations").update(update).eq("id", conversationId);
  await admin
    .from("messages")
    .insert({ conversation_id: conversationId, role: "agent", contenu: reponse });

  return {
    reponse,
    etat: t.nextEtat,
    statut: (update.statut as string) ?? "en_cours",
    demandeId,
    numeroAffichage,
  };
}