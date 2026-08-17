// Barème de marge par défaut — spec section 4.
// Miroir TypeScript du trigger SQL (la BDD reste la source de vérité).
export function tauxMarge(prix: number): number {
  if (prix < 10000) return 0.3;
  if (prix <= 100000) return 0.2;
  return 0.1;
}

export function prixVenteCalcule(prix: number): number {
  return Math.round(prix * (1 + tauxMarge(prix)));
}