import { Bike, Car, Truck } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="w-full bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 text-white py-2.5 px-4 text-center relative overflow-hidden shadow-md">
      {/* Effet de brillance subtile (style publicité) */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_3s_infinite] pointer-events-none" />
      
      {/* 
        MODIFICATIONS TYPOGRAPHIQUES :
        - text-sm sm:text-base : Texte plus grand (plus de hauteur)
        - font-black : Épaisseur maximale de la police
        - uppercase : Tout en majuscules pour accentuer l'impact visuel
        - drop-shadow-sm : Léger contour pour faire ressortir le texte du fond
      */}
      <div className="relative flex items-center justify-center gap-2 flex-wrap text-sm sm:text-base font-black tracking-wide uppercase drop-shadow-sm">
        
        {/* Icône camion avec animation de rebond (légèrement agrandie) */}
        <span className="flex items-center gap-1.5">
          <Truck className="h-5 w-5 sm:h-6 sm:w-6 animate-bounce" />
          <span>Livraison Gratuite</span>
        </span>
        
        <span className="hidden sm:inline text-white/60 font-bold">—</span>
        
        {/* Icônes de véhicules et texte secondaire (un tout petit peu moins épais pour la hiérarchie, mais toujours très visible) */}
        <span className="flex items-center gap-1.5 text-white font-extrabold">
          <Bike className="h-4 w-4 sm:h-5 sm:w-5" />
          <Car className="h-4 w-4 sm:h-5 sm:w-5" />
          <Truck className="h-4 w-4 sm:h-5 sm:w-5" />
          <span>Tricycle, Voiture, Moto inclus.</span>
        </span>

        {/* Message d'avertissement (reste lisible mais discret sur grand écran) */}
        <span className="hidden lg:inline text-[11px] text-white/90 italic font-bold ml-1 normal-case">
          (Supplément pour les grosses quantités dépassant nos moyens de transport)
        </span>
      </div>
    </div>
  );
}