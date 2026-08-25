// Liste des 40 prénoms d'agentes commerciales
export const PRENOMS_AGENTES = [
  // Classiques modernes
  "Emma", "Chloé", "Léa", "Manon", "Camille", "Sarah", "Julie", "Laura",
  "Marine", "Claire", "Abiba", "Inès", "Anaïs", "Clara", "Margaux", "Alice",

  // Courts et dynamiques
  "Zoé", "Lou", "Jade", "Mia", "Luna", "Eva", "Rose", "Lina", "Aicha", "Léna",

  // Consonance africaine / multiculturelle
  "Yasmine", "Amina", "Nora", "Salma", "Leïla", "Mina", "Maya", "Bintou",

  // Naturels et élégants
  "Romane", "Louise", "Senga", "Asma", "Gabrielle", "Awa",
];

// Choisit un prénom de façon déterministe pour une conversation donnée
// (même conversation = même prénom sur tous les messages)
export function choisirPrenom(conversationId: string): string {
  let hash = 0;
  for (let i = 0; i < conversationId.length; i++) {
    hash = ((hash << 5) - hash) + conversationId.charCodeAt(i);
    hash = hash & hash;
  }
  return PRENOMS_AGENTES[Math.abs(hash) % PRENOMS_AGENTES.length];
}