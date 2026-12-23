import type { WordPair } from "@/engine/undercover/words";

type Pair = readonly [string, string];

/** Une bonne paire partage plusieurs indices possibles sans être synonyme. */
const themes = {
  nourriture: {
    label: "Nourriture",
    pairs: [
      ["Café", "Thé"], ["Pizza", "Quiche"], ["Crêpe", "Gaufre"], ["Burger", "Kebab"], ["Ketchup", "Mayonnaise"],
      ["Raclette", "Fondue"], ["Croissant", "Pain au chocolat"], ["Sushi", "Rouleau de printemps"], ["Nutella", "Confiture"], ["Fraise", "Framboise"],
      ["Citron", "Orange"], ["Pâtes", "Riz"], ["Frites", "Chips"], ["Miel", "Caramel"], ["Glace", "Yaourt"],
      ["Coca-Cola", "Orangina"], ["Beurre", "Margarine"], ["Camembert", "Roquefort"], ["Lasagnes", "Gratin dauphinois"], ["Saucisson", "Jambon"],
      ["Pastèque", "Melon"], ["Macaron", "Cookie"], ["Moutarde", "Wasabi"], ["Tacos", "Burrito"], ["Couscous", "Paella"],
      ["Popcorn", "Barbe à papa"], ["Huître", "Moule"], ["Œuf au plat", "Omelette"], ["Banane", "Mangue"], ["Tiramisu", "Mousse au chocolat"],
    ],
  },
  animaux: {
    label: "Animaux",
    pairs: [
      ["Chien", "Loup"], ["Chat", "Lapin"], ["Lion", "Tigre"], ["Dauphin", "Requin"], ["Abeille", "Guêpe"],
      ["Cheval", "Âne"], ["Crocodile", "Lézard"], ["Hibou", "Chauve-souris"], ["Pigeon", "Mouette"], ["Souris", "Hamster"],
      ["Grenouille", "Escargot"], ["Girafe", "Autruche"], ["Papillon", "Libellule"], ["Vache", "Chèvre"], ["Pingouin", "Phoque"],
      ["Singe", "Paresseux"], ["Araignée", "Scorpion"], ["Serpent", "Ver de terre"], ["Ours", "Panda"], ["Poule", "Canard"],
      ["Cochon", "Sanglier"], ["Éléphant", "Rhinocéros"], ["Moustique", "Mouche"], ["Méduse", "Pieuvre"], ["Renard", "Écureuil"],
      ["Crabe", "Homard"], ["Kangourou", "Koala"], ["Tortue", "Hérisson"], ["Perroquet", "Paon"], ["Baleine", "Hippopotame"],
    ],
  },
  objets: {
    label: "Objets",
    pairs: [
      ["Fourchette", "Cuillère"], ["Stylo", "Crayon"], ["Montre", "Réveil"], ["Parapluie", "Parasol"], ["Valise", "Sac à dos"],
      ["Lampe", "Bougie"], ["Couteau", "Ciseaux"], ["Miroir", "Fenêtre"], ["Oreiller", "Couette"], ["Brosse à dents", "Peigne"],
      ["Clé", "Carte bancaire"], ["Lunettes", "Jumelles"], ["Marteau", "Hache"], ["Tablette", "Ordinateur portable"], ["Casque audio", "Enceinte"],
      ["Canapé", "Lit"], ["Aspirateur", "Balai"], ["Micro-ondes", "Four"], ["Briquet", "Allumette"], ["Bague", "Bracelet"],
      ["Écharpe", "Bonnet"], ["Chaussettes", "Gants"], ["Livre", "Magazine"], ["Télécommande", "Manette de jeu"], ["Savon", "Dentifrice"],
      ["Échelle", "Tabouret"], ["Ventilateur", "Climatiseur"], ["Ballon", "Frisbee"], ["Poubelle", "Panier à linge"], ["Scotch", "Colle"],
    ],
  },
  lieux: {
    label: "Lieux",
    pairs: [
      ["Plage", "Piscine"], ["Montagne", "Volcan"], ["Paris", "Londres"], ["Cinéma", "Théâtre"], ["Hôtel", "Camping"],
      ["École", "Prison"], ["Hôpital", "Pharmacie"], ["Aéroport", "Gare"], ["Bibliothèque", "Librairie"], ["Désert", "Savane"],
      ["Boîte de nuit", "Bar"], ["Musée", "Château"], ["Forêt", "Jungle"], ["Zoo", "Cirque"], ["Disneyland", "Parc Astérix"],
      ["Marseille", "Nice"], ["New York", "Los Angeles"], ["Restaurant", "Cantine"], ["Supermarché", "Marché"], ["Église", "Cimetière"],
      ["Cave", "Grenier"], ["Balcon", "Jardin"], ["Lac", "Rivière"], ["Île", "Oasis"], ["Station-service", "Aire d'autoroute"],
      ["Italie", "Espagne"], ["Japon", "Chine"], ["Stade", "Salle de sport"], ["Lune", "Mars"], ["Tour Eiffel", "Arc de Triomphe"],
    ],
  },
  metiers: {
    label: "Métiers",
    pairs: [
      ["Médecin", "Infirmier"], ["Policier", "Pompier"], ["Boulanger", "Boucher"], ["Coiffeur", "Tatoueur"], ["Avocat", "Juge"],
      ["Professeur", "Animateur de colo"], ["Pilote d'avion", "Conducteur de train"], ["Serveur", "Barman"], ["Acteur", "Mannequin"], ["Dentiste", "Chirurgien"],
      ["Plombier", "Électricien"], ["Journaliste", "Écrivain"], ["Influenceur", "Présentateur télé"], ["Astronaute", "Plongeur"], ["Président", "Roi"],
      ["Agriculteur", "Jardinier"], ["Facteur", "Livreur"], ["Magicien", "Clown"], ["DJ", "Chanteur"], ["Détective", "Espion"],
      ["Architecte", "Maçon"], ["Vétérinaire", "Soigneur de zoo"], ["Photographe", "Peintre"], ["Banquier", "Comptable"], ["Videur", "Garde du corps"],
      ["Militaire", "Gladiateur"], ["Psychologue", "Voyant"], ["Pêcheur", "Chasseur"], ["Hôtesse de l'air", "Guide touristique"], ["Chauffeur de taxi", "Chauffeur de bus"],
    ],
  },
  ecrans: {
    label: "Films et séries",
    pairs: [
      ["Harry Potter", "Le Seigneur des anneaux"], ["Batman", "Superman"], ["Titanic", "La La Land"], ["Star Wars", "Star Trek"], ["Shrek", "Kung Fu Panda"],
      ["Le Roi lion", "Le Livre de la jungle"], ["Friends", "How I Met Your Mother"], ["Game of Thrones", "Vikings"], ["Breaking Bad", "Narcos"], ["Squid Game", "Hunger Games"],
      ["La Casa de papel", "Lupin"], ["Naruto", "One Piece"], ["Les Simpson", "South Park"], ["Spider-Man", "Iron Man"], ["Joker", "Dark Vador"],
      ["James Bond", "Mission impossible"], ["Pirates des Caraïbes", "Peter Pan"], ["Jurassic Park", "King Kong"], ["Toy Story", "Cars"], ["Koh-Lanta", "Pékin Express"],
      ["The Voice", "Star Academy"], ["Astérix", "Kaamelott"], ["Stranger Things", "Ça"], ["Avatar", "Pocahontas"], ["La Reine des neiges", "Raiponce"],
      ["Twilight", "Vampire Diaries"], ["Mario", "Sonic"], ["Pikachu", "Totoro"], ["Bienvenue chez les Ch'tis", "Intouchables"], ["Matrix", "Inception"],
    ],
  },
  sport: {
    label: "Sport",
    pairs: [
      ["Football", "Rugby"], ["Tennis", "Badminton"], ["Ski", "Snowboard"], ["Boxe", "Judo"], ["Basket", "Handball"],
      ["Natation", "Plongée"], ["Surf", "Planche à voile"], ["Pétanque", "Bowling"], ["Golf", "Billard"], ["Escalade", "Parkour"],
      ["Marathon", "Tour de France"], ["Yoga", "Pilates"], ["Skateboard", "Trottinette"], ["Équitation", "Corrida"], ["Escrime", "Tir à l'arc"],
      ["Mbappé", "Zidane"], ["Messi", "Ronaldo"], ["Arbitre", "Entraîneur"], ["Penalty", "Coup franc"], ["Carton rouge", "Hors-jeu"],
      ["Formule 1", "Karting"], ["Parachute", "Saut à l'élastique"], ["Musculation", "CrossFit"], ["Gymnastique", "Danse classique"], ["Coupe du monde", "Jeux olympiques"],
      ["Médaille d'or", "Trophée"], ["Volley", "Ping-pong"], ["Patinage artistique", "Hockey sur glace"], ["Catch", "Sumo"], ["Canoë", "Aviron"],
    ],
  },
  musique: {
    label: "Musique",
    pairs: [
      ["Guitare", "Violon"], ["Piano", "Accordéon"], ["Batterie", "Tambour"], ["Rap", "Slam"], ["Rock", "Metal"],
      ["Concert", "Festival"], ["Karaoké", "Chorale"], ["Spotify", "YouTube"], ["Vinyle", "CD"], ["Beyoncé", "Rihanna"],
      ["Daft Punk", "David Guetta"], ["Stromae", "Angèle"], ["Jul", "SCH"], ["Aya Nakamura", "Wejdene"], ["Johnny Hallyday", "Elvis Presley"],
      ["Michael Jackson", "Prince"], ["Céline Dion", "Lara Fabian"], ["Taylor Swift", "Ariana Grande"], ["Techno", "Disco"], ["Flûte", "Harmonica"],
      ["Trompette", "Saxophone"], ["Opéra", "Comédie musicale"], ["Berceuse", "Comptine"], ["Refrain", "Couplet"], ["Orelsan", "Bigflo et Oli"],
      ["The Beatles", "Queen"], ["Zouk", "Salsa"], ["Micro", "Mégaphone"], ["La Marseillaise", "Joyeux anniversaire"], ["Eminem", "Snoop Dogg"],
    ],
  },
  quotidien: {
    label: "Vie quotidienne",
    pairs: [
      ["Douche", "Bain"], ["Sieste", "Grasse matinée"], ["Métro", "Bus"], ["Voiture", "Moto"], ["Instagram", "Snapchat"],
      ["TikTok", "Netflix"], ["SMS", "E-mail"], ["Mariage", "Enterrement"], ["Belle-mère", "Grand-mère"], ["Voisin", "Colocataire"],
      ["Vaisselle", "Lessive"], ["Examen", "Entretien d'embauche"], ["Loyer", "Impôts"], ["Rhume", "Allergie"], ["Coup de soleil", "Brûlure"],
      ["Crush", "Ex"], ["Tinder", "LinkedIn"], ["Noël", "Anniversaire"], ["Vacances", "Week-end"], ["Permis de conduire", "Bac"],
      ["Ronflement", "Hoquet"], ["Pyjama", "Jogging"], ["Barbe", "Moustache"], ["Tatouage", "Piercing"], ["Embouteillage", "File d'attente"],
      ["Mensonge", "Secret"], ["Régime", "Jeûne"], ["Selfie", "Photo d'identité"], ["Ascenseur", "Escalator"], ["Neige", "Pluie"],
    ],
  },
  soiree: {
    label: "Soirée",
    pairs: [
      ["Bière", "Cidre"], ["Vodka", "Tequila"], ["Vin rouge", "Champagne"], ["Mojito", "Piña colada"], ["Gueule de bois", "Mal de mer"],
      ["Action ou vérité", "Je n'ai jamais"], ["Beer pong", "Baby-foot"], ["Danser", "Sauter"], ["Premier baiser", "Premier rendez-vous"], ["Uber", "Vélo"],
      ["Barbecue", "Pique-nique"], ["Déguisement", "Uniforme"], ["Pistolet à eau", "Bataille d'oreillers"], ["Confettis", "Feu d'artifice"], ["Playlist", "Radio"],
      ["Halloween", "Carnaval"], ["Nouvel An", "14 Juillet"], ["Casino", "Fête foraine"], ["Poker", "Uno"], ["Monopoly", "La Bonne Paye"],
      ["Cigarette", "Chicha"], ["Glaçon", "Paille"], ["Tapas", "Apéro dînatoire"], ["Canular téléphonique", "Poisson d'avril"], ["Enterrement de vie de garçon", "Crémaillère"],
      ["Blague", "Imitation"], ["Mime", "Pictionary"], ["Slow", "Chenille"], ["Boule à facettes", "Stroboscope"], ["Vestiaire", "Toilettes"],
    ],
  },
} as const satisfies Record<string, { label: string; pairs: readonly Pair[] }>;

export type ThemeId = keyof typeof themes;

export const themeIds = Object.keys(themes) as ThemeId[];
export const themeLabel = (id: ThemeId): string => themes[id].label;

export const themePairs = (id: ThemeId): WordPair[] =>
  themes[id].pairs.map(([a, b]) => ({ id: `${id}:${a}|${b}`, words: [a, b] }));
