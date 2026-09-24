export type Lang = 'fr' | 'en';

export const translations = {
  fr: {
    common: { back: "Retour", loading: "Chargement...", error: "Une erreur est survenue", seeAll: "Tout voir", close: "Fermer", seeMore: "Voir Plus", send: "Envoyer" },
    header: { searchPlaceholder: "Produit, marque, boutique...", account: "Compte", cart: "Panier", openCart: "Ouvrir le panier" },
    cart: {
      title: "Mon Panier", emptyTitle: "Votre panier est vide", emptySubtitle: "Ajoutez des produits pour passer commande.",
      estimatedTotal: "Total estimé", whatsappBtn: "Passer la commande sur WhatsApp",
      whatsappDisclaimer: "En cliquant, vous serez redirigé vers WhatsApp pour finaliser votre demande.",
      clearCart: "Vider le panier", remove: "Supprimer",
      whatsappMessageIntro: "Bonjour, je souhaite passer commande sur Marché Central pour :\n\n",
      whatsappMessageOutro: "\n\n*Total estimé : ", whatsappMessageEnd: " FCFA*\n\nMon nom est : ",
    },
    product: { negotiate: "Négocier", addToCart: "Ajouter au panier", removeFromCart: "Retirer du panier", seller: "Vendeur" },
    productDetail: {
      home: "Accueil", specs: "Caractéristiques du produit", category: "Catégorie", brand: "Marque",
      condition: "État", new: "Neuf", description: "Description", reviews: "avis",
      deliveryOptions: "Options de livraison", deliveryTo: "Livraison à :",
      freeStandard: "Gratuit pour les quantités standards. Un supplément sera appliqué pour les grosses quantités.",
      securePayment: "Paiement sécurisé", refund: "Remboursement garanti",
      sameStore: "Dans la même boutique", sameCategory: "Autres vendeurs dans la même catégorie"
    },
    demande: {
      title: "Suivi de ma demande", number: "Demande N°", status: "Statut",
      created: "Créée", aTraiter: "À traiter", stockConfirme: "Stock confirmé",
      lienEnvoye: "Lien de paiement envoyé", payee: "Payée", enLivraison: "En livraison",
      cloturee: "Clôturée", annulee: "Annulée",
      product: "Produit", quantity: "Quantité", total: "Total",
      nextStep: "Prochaine étape", waitAgent: "Un agent De-Lect va vous contacter très prochainement pour confirmer la disponibilité du stock.",
      payNow: "Payer maintenant", waitPayment: "En attente de votre paiement via le lien qui vous a été envoyé.",
      deliveryInProgress: "Votre commande est en cours de livraison. Vous serez contacté par le livreur.",
      finished: "Merci pour votre confiance ! Votre commande a été livrée avec succès."
    },
    chat: {
      title: "Négociation en cours",
      writing: "L'assistant écrit…",
      requestCreated: "Demande créée",
      requestCreatedDesc: "Un agent Marché Central vous contactera très vite au numéro indiqué pour confirmer le stock et vous envoyer le lien de paiement.",
      trackRequest: "Voir le suivi de ma demande",
      retry: "Réessayer",
      connectionError: "Problème de connexion au chat",
      connecting: "Connexion à l'assistant…",
      writeMessage: "Écrivez votre message…",
      connectionImpossible: "Connexion impossible. Vérifiez votre réseau puis réessayez."
    },
    home: {
      discoverSellers: "Découvrez nos vendeurs", discoverSellersSub: "Un produit de chaque boutique vérifiée",
      recommended: "Recommandés pour vous", recommendedSub: "Basé sur vos consultations récentes",
      mostDemanded: "Les plus demandés", mostDemandedSub: "Les produits qui génèrent le plus de demandes",
      allProducts: "Tous les produits",
      allProductsSub: (total: number) => `${total} produit${total > 1 ? "s" : ""} disponible${total > 1 ? "s" : ""} — faites défiler pour charger la suite`,
      noProducts: "Aucun produit disponible pour le moment.",
      keepScrolling: "Continuez à faire défiler",
      exploreServices: "Explorer les services",
      exploreServicesSub: "Trouvez un professionnel qualifié au Cameroun",
      seeAllServices: "Voir tous les services",
      needProfessional: "Besoin d'un professionnel pour vos travaux ?",
      professionalDesc: "Décrivez votre projet et nous vous mettons immédiatement en relation avec un électricien, un plombier, un peintre ou un maçon qualifié et vérifié par nos soins.",
      requestQuote: "Demander un devis",
      services: {
        electrician: "Électricien", plumber: "Plombier", mason: "Maçon / BTP", painter: "Peintre",
        tiler: "Carreleur", carRental: "Location de voitures", eventHalls: "Salles & Événements", repairman: "Réparateur"
      }
    },
    footer: {
      trust: "Ils nous font confiance", mission: "Achetez tout, vendez partout", missionHighlight: "en Afrique",
      missionDesc: "Tout ce que vous cherchez, au meilleur prix, partout au Cameroun.",
      free: "100% Gratuit", freeDesc: "Zéro commission, zéro abonnement.",
      broker: "Apporteur d'affaires", brokerDesc: "Nous vous mettons en relation avec des clients.",
      marketing: "Agence marketing", marketingDesc: "Nous faisons la promotion de vos produits.",
      categories: "Catégories", info: "Informations", contact: "Contact",
      howItWorks: "Comment ça marche", becomeSeller: "Devenir vendeur", myAccount: "Mon compte", myCatalog: "Mon catalogue",
      requestQuote: "Demander un devis", seeAll: "Tout voir", verifiedSellers: "Vendeurs vérifiés", activePlatform: "Plateforme active",
      copyright: "Marché Central — Un service De-Lect Sarl, Douala, Cameroun.",
    }
  },
  en: {
    common: { back: "Back", loading: "Loading...", error: "An error occurred", seeAll: "See all", close: "Close", seeMore: "See More", send: "Send" },
    header: { searchPlaceholder: "Product, brand, store...", account: "Account", cart: "Cart", openCart: "Open cart" },
    cart: {
      title: "My Cart", emptyTitle: "Your cart is empty", emptySubtitle: "Add products to place an order.",
      estimatedTotal: "Estimated Total", whatsappBtn: "Order via WhatsApp",
      whatsappDisclaimer: "By clicking, you will be redirected to WhatsApp to finalize your request.",
      clearCart: "Clear cart", remove: "Remove",
      whatsappMessageIntro: "Hello, I wish to place an order on Marché Central for:\n\n",
      whatsappMessageOutro: "\n\n*Estimated Total: ", whatsappMessageEnd: " FCFA*\n\nMy name is: ",
    },
    product: { negotiate: "Negotiate", addToCart: "Add to cart", removeFromCart: "Remove from cart", seller: "Seller" },
    productDetail: {
      home: "Home", specs: "Product Specifications", category: "Category", brand: "Brand",
      condition: "Condition", new: "New", description: "Description", reviews: "reviews",
      deliveryOptions: "Delivery Options", deliveryTo: "Delivery to:",
      freeStandard: "Free for standard quantities. A surcharge applies for large quantities.",
      securePayment: "Secure Payment", refund: "Refund Policy",
      sameStore: "In the same store", sameCategory: "Other sellers in the same category"
    },
    demande: {
      title: "My Request Tracking", number: "Request N°", status: "Status",
      created: "Created", aTraiter: "Being processed", stockConfirme: "Stock confirmed",
      lienEnvoye: "Payment link sent", payee: "Paid", enLivraison: "In delivery",
      cloturee: "Closed", annulee: "Cancelled",
      product: "Product", quantity: "Quantity", total: "Total",
      nextStep: "Next step", waitAgent: "A De-Lect agent will contact you shortly to confirm stock availability.",
      payNow: "Pay now", waitPayment: "Waiting for your payment via the link sent to you.",
      deliveryInProgress: "Your order is being delivered. You will be contacted by the delivery person.",
      finished: "Thank you for your trust! Your order has been successfully delivered."
    },
    chat: {
      title: "Negotiation in progress",
      writing: "Assistant is typing…",
      requestCreated: "Request created",
      requestCreatedDesc: "A Marché Central agent will contact you very soon at the indicated number to confirm the stock and send you the payment link.",
      trackRequest: "Track my request",
      retry: "Retry",
      connectionError: "Chat connection problem",
      connecting: "Connecting to assistant…",
      writeMessage: "Type your message…",
      connectionImpossible: "Connection impossible. Check your network and try again."
    },
    home: {
      discoverSellers: "Discover our sellers", discoverSellersSub: "One product from each verified store",
      recommended: "Recommended for you", recommendedSub: "Based on your recent browsing",
      mostDemanded: "Most demanded", mostDemandedSub: "Products generating the most requests",
      allProducts: "All products",
      allProductsSub: (total: number) => `${total} product${total > 1 ? "s" : ""} available${total > 1 ? "s" : ""} — scroll to load more`,
      noProducts: "No products available at the moment.",
      keepScrolling: "Keep scrolling",
      exploreServices: "Explore services",
      exploreServicesSub: "Find a qualified professional in Cameroon",
      seeAllServices: "See all services",
      needProfessional: "Need a professional for your work?",
      professionalDesc: "Describe your project and we will immediately connect you with a qualified and verified electrician, plumber, painter or mason.",
      requestQuote: "Request a quote",
      services: {
        electrician: "Electrician", plumber: "Plumber", mason: "Mason / Construction", painter: "Painter",
        tiler: "Tiler", carRental: "Car Rental", eventHalls: "Halls & Events", repairman: "Repairman"
      }
    },
    footer: {
      trust: "They trust us", mission: "Buy everything, sell everywhere", missionHighlight: "in Africa",
      missionDesc: "Everything you are looking for, at the best price, everywhere in Cameroon.",
      free: "100% Free", freeDesc: "Zero commission, zero subscription.",
      broker: "Business Broker", brokerDesc: "We connect you with customers.",
      marketing: "Marketing Agency", marketingDesc: "We promote your products.",
      categories: "Categories", info: "Information", contact: "Contact",
      howItWorks: "How it works", becomeSeller: "Become a seller", myAccount: "My Account", myCatalog: "My Catalog",
      requestQuote: "Request a quote", seeAll: "See all", verifiedSellers: "Verified sellers", activePlatform: "Platform active",
      copyright: "Marché Central — A De-Lect Sarl service, Douala, Cameroon.",
    }
  }
} as const;