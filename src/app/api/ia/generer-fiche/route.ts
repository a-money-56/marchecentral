import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nomProduit, marqueSaisie, categorieSaisie } = await req.json();

    if (!nomProduit || nomProduit.trim().length < 3) {
      return NextResponse.json(
        { error: "Le nom du produit est requis et doit faire au moins 3 caractères." },
        { status: 400 }
      );
    }

    // Prompt générique et strict, adapté à TOUT type de produit e-commerce
    const prompt = `Tu es un assistant expert en création de fiches produits pour une grande place de marché e-commerce généraliste.
À partir du nom de produit suivant : "${nomProduit}" ${marqueSaisie ? `(Marque indiquée : ${marqueSaisie})` : ""} ${categorieSaisie ? `(Catégorie indiquée : ${categorieSaisie})` : ""}

Ta tâche est de déduire et structurer les informations suivantes de manière professionnelle et concise :
1. 'marque' : La marque la plus probable (ou "Générique" si indéterminable).
2. 'categorie' : La catégorie e-commerce la plus pertinente et précise.
3. 'description' : Une description professionnelle de 2 à 3 phrases maximum, mettant en avant l'utilité et les points forts.
4. 'caracteristiques' : Un tableau ou une liste à puces de 3 à 4 caractéristiques techniques ou d'usage clés (formatées avec des sauts de ligne et des tirets '- ').

Règle ABSOLUE : Réponds UNIQUEMENT avec un objet JSON valide. Aucune phrase d'introduction, aucune conclusion, aucun markdown en dehors du JSON.
Format attendu :
{
  "marque": "Nom de la marque",
  "categorie": "Nom de la catégorie",
  "description": "Description professionnelle...",
  "caracteristiques": "- Point 1\n- Point 2\n- Point 3"
}`;

    // Appel à l'API de ton choix (Exemple avec Groq/Llama 3 comme préconisé dans tes docs)
    // Remplace 'GROQ_API_KEY' par ta vraie clé d'environnement
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3-70b-8192", // ou "llama3-8b-8192"
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2, // Bas pour des réponses factuelles et structurées
      }),
    });

    if (!response.ok) {
      throw new Error("Erreur lors de l'appel à l'API IA");
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Nettoyage robuste pour s'assurer d'obtenir un JSON valide (au cas où le LLM ajoute des ```json)
    const jsonStr = content.replace(/^```json\s*|\s*```$/g, "").trim();
    const parsedData = JSON.parse(jsonStr);

    return NextResponse.json(parsedData);

  } catch (error) {
    console.error("Erreur IA Génération Fiche:", error);
    return NextResponse.json(
      { error: "Impossible de générer la fiche pour le moment. Veuillez réessayer ou remplir manuellement." },
      { status: 500 }
    );
  }
}