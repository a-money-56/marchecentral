export type Lang = 'fr' | 'en';

export const translations = {
  fr: {
    header: { searchPlaceholder: "Produit, marque, boutique...", account: "Compte", cart: "Panier", openCart: "Ouvrir le panier" },
    cart: {
      title: "Mon Panier", emptyTitle: "Votre panier est vide", emptySubtitle: "Ajoutez des produits pour passer commande.",
      estimatedTotal: "Total estimé", whatsappBtn: "Passer la commande sur WhatsApp",
      whatsappDisclaimer: "En cliquant, vous serez redirigé vers WhatsApp pour finaliser votre demande avec notre équipe De-Lect.",
      clearCart: "Vider le panier", remove: "Supprimer",
      whatsappMessageIntro: "Bonjour, je souhaite passer commande sur Marché Central pour les articles suivants :\n\n",
      whatsappMessageOutro: "\n\n*Total estimé : ", whatsappMessageEnd: " FCFA*\n\nMon nom est : ",
    },
    product: { negotiate: "Négocier", addToCart: "Ajouter au panier", removeFromCart: "Retirer du panier", seller: "Vendeur" },
    home: {
      discoverSellers: "Découvrez nos vendeurs", discoverSellersSub: "Un produit de chaque boutique vérifiée de la plateforme",
      recommended: "Recommandés pour vous", recommendedSub: "Basé sur vos consultations récentes",
      mostDemanded: "Les plus demandés", mostDemandedSub: "Les produits qui génèrent le plus de demandes sur la plateforme",
      allProducts: "Tous les produits",
      allProductsSub: (total: number) => `${total} produit${total > 1 ? "s" : ""} disponible${total > 1 ? "s" : ""} — faites défiler pour charger la suite`,
      seeMore: "Voir Plus", noProducts: "Aucun produit disponible pour le moment.",
    },
    footer: {
      trust: "Ils nous font confiance", mission: "Achetez tout, vendez partout", missionHighlight: "en Afrique",
      missionDesc: "Trouvez tout ce qu'il vous faut, vendez ici et à d'autres clients en Afrique.",
      free: "100% Gratuit", freeDesc: "Zéro commission, zéro abonnement. Pour les acheteurs comme pour les vendeurs.",
      broker: "Apporteur d'affaires", brokerDesc: "Nous vous mettons en relation avec des clients en Afrique et au-delà.",
      marketing: "Agence marketing", marketingDesc: "Nous faisons la promotion de vos produits pour maximiser vos ventes.",
      categories: "Catégories", info: "Informations", contact: "Contact",
      howItWorks: "Comment ça marche", becomeSeller: "Devenir vendeur", myAccount: "Mon compte", myCatalog: "Mon catalogue",
      seeAll: "Tout voir", verifiedSellers: "Vendeurs vérifiés", activePlatform: "Plateforme active",
      copyright: "Marché Central — Un service De-Lect Sarl, Douala, Cameroun.",
    }
  },
  en: {
    header: { searchPlaceholder: "Product, brand, store...", account: "Account", cart: "Cart", openCart: "Open cart" },
    cart: {
      title: "My Cart", emptyTitle: "Your cart is empty", emptySubtitle: "Add products to place an order.",
      estimatedTotal: "Estimated Total", whatsappBtn: "Order via WhatsApp",
      whatsappDisclaimer: "By clicking, you will be redirected to WhatsApp to finalize your request with our De-Lect team.",
      clearCart: "Clear cart", remove: "Remove",
      whatsappMessageIntro: "Hello, I wish to place an order on Marché Central for the following items:\n\n",
      whatsappMessageOutro: "\n\n*Estimated Total: ", whatsappMessageEnd: " FCFA*\n\nMy name is: ",
    },
    product: { negotiate: "Negotiate", addToCart: "Add to cart", removeFromCart: "Remove from cart", seller: "Seller" },
    home: {
      discoverSellers: "Discover our sellers", discoverSellersSub: "One product from each verified store on the platform",
      recommended: "Recommended for you", recommendedSub: "Based on your recent browsing",
      mostDemanded: "Most demanded", mostDemandedSub: "Products generating the most requests on the platform",
      allProducts: "All products",
      allProductsSub: (total: number) => `${total} product${total > 1 ? "s" : ""} available${total > 1 ? "s" : ""} — scroll to load more`,
      seeMore: "See More", noProducts: "No products available at the moment.",
    },
    footer: {
      trust: "They trust us", mission: "Buy everything, sell everywhere", missionHighlight: "in Africa",
      missionDesc: "Find everything you need, sell here and to other customers in Africa.",
      free: "100% Free", freeDesc: "Zero commission, zero subscription. For buyers and sellers alike.",
      broker: "Business Broker", brokerDesc: "We connect you with customers in Africa and beyond.",
      marketing: "Marketing Agency", marketingDesc: "We promote your products to maximize your sales.",
      categories: "Categories", info: "Information", contact: "Contact",
      howItWorks: "How it works", becomeSeller: "Become a seller", myAccount: "My Account", myCatalog: "My Catalog",
      seeAll: "See all", verifiedSellers: "Verified sellers", activePlatform: "Platform active",
      copyright: "Marché Central — A De-Lect Sarl service, Douala, Cameroon.",
    }
  }
} as const;