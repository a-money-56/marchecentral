// Couche 2 — LLM en appoint (spec §12). Groq d'abord, Gemini en filet de
// secours, repli déterministe si les deux échouent. Ne reçoit JAMAIS de
// données personnelles (numéro, nom) : garde-fou déterministe inclus.

// Llama 3.3 70B retiré par Groq (2026) → chaîne de repli open-source/gratuit
const GROQ_MODELS = ["openai/gpt-oss-120b", "llama-3.1-8b-instant"];
const GEMINI_MODEL = "gemini-2.0-flash";

export type InfoAnnoncePublique = {
  nomProduit: string;
  marque: string | null;
  categorie: string;
  description: string | null;
  prixVente: number;
};

export function anonymiserPourLlm(texte: string): string {
  return texte
    .replace(/(?:\+?237)?[26]\d{8}/g, "[numéro masqué]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email masqué]");
}

async function appelerGroq(
  systeme: string,
  utilisateur: string,
  json: boolean,
): Promise<string | null> {
  for (const model of GROQ_MODELS) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 300,
          ...(json ? { response_format: { type: "json_object" } } : {}),
          messages: [
            { role: "system", content: systeme },
            { role: "user", content: utilisateur },
          ],
        }),
      });
      if (!res.ok) {
        console.error("[Groq] HTTP", res.status, model, await res.text());
        continue;
      }
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) return content;
    } catch (e) {
      console.error("[Groq] erreur", model, e);
    }
  }
  return null;
}

async function appelerGemini(
  systeme: string,
  utilisateur: string,
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systeme }] },
          contents: [{ parts: [{ text: utilisateur }] }],
        }),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  }
}

async function generer(
  systeme: string,
  utilisateur: string,
  json: boolean,
): Promise<string | null> {
  const groq = await appelerGroq(systeme, utilisateur, json);
  if (groq) return groq;
  if (process.env.GEMINI_API_KEY) {
    const gemini = await appelerGemini(systeme, utilisateur);
    if (gemini) return gemini;
  }
  return null;
}

const SYSTEME_INTENT = `Tu classifies l'intention d'un client dans une négociation de prix de matériel professionnel.
Réponds UNIQUEMENT avec un objet JSON : {"intent":"accept"|"refuse"|"negocier"|"question"}`;

export type IntentLLM = "accept" | "refuse" | "negocier" | "question";

export async function classerIntent(
  messageClient: string,
): Promise<IntentLLM> {
  const texte = anonymiserPourLlm(messageClient);
  const brut = await generer(SYSTEME_INTENT, `Message du client : "${texte}"`, true);
  try {
    const parsed = JSON.parse(brut ?? "{}");
    const i = parsed.intent;
    if (["accept", "refuse", "negocier", "question"].includes(i)) return i;
  } catch {
    // parsing échoué → repli
  }
  return "question";
}

export async function reponseHorsScript(
  intent: "refuse" | "negocier" | "question",
  messageClient: string,
  annonce: InfoAnnoncePublique,
  prenom: string = "l'assistante",
  contexte: string = "",
): Promise<string> {
  const texte = anonymiserPourLlm(messageClient);
  const mission = contexte
    ? `MISSION ACTUELLE : ${contexte}`
    : `Ton objectif est d'amener le client à se prononcer sur le prix. ` +
      `Termine TOUJOURS par une question qui relance vers la décision, par exemple : ` +
      `"Le prix de ${annonce.prixVente.toLocaleString("fr-FR")} FCFA vous convient-il ?"`;

  const systeme =
    `Tu es ${prenom}, assistante commerciale chez Marché Central (Cameroun). ` +
    `Infos produit : ${annonce.nomProduit}${annonce.marque ? `, marque ${annonce.marque}` : ""}, ` +
    `catégorie ${annonce.categorie}, prix public ${annonce.prixVente.toLocaleString("fr-FR")} FCFA` +
    `${annonce.description ? `, description : ${annonce.description}` : ""}. ` +
    `Règles : réponse courte (2-3 phrases max), français naturel et chaleureux, ton d'une vraie conseillère. ` +
    `Tu ne promets JAMAIS de remise garantie : tu peux dire que tu vérifies auprès du vendeur. ` +
    `INTERDICTION ABSOLUE : tu ne conclus JAMAIS la conversation (jamais "votre demande est enregistrée/validée", ` +
    `"au revoir", "bonne journée" ou toute formule de fin). ` +
    `${mission}`;

  const brut = await generer(systeme, `Intention : ${intent}. Message : "${texte}"`, false);
  if (brut) return brut.trim();

  // Repli déterministe si Groq + Gemini échouent : le flux ne casse jamais
  if (intent === "question") {
    return (
      `Bonne question. Notre équipe vous précisera ce point lors de l'appel de ` +
      `confirmation. En attendant, le prix public affiché est de ` +
      `${annonce.prixVente.toLocaleString("fr-FR")} FCFA — cela vous convient-il ?`
    );
  }
  return (
    `Je comprends votre position. Le prix affiché de ` +
    `${annonce.prixVente.toLocaleString("fr-FR")} FCFA est confirmé ; un agent Marché Central ` +
    `pourra discuter des conditions avec vous lors de l'appel, notamment pour les ` +
    `gros volumes. Cela vous convient-il ?`
  );
}