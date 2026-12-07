// Énigmes à la manière du Père Fouras (Fort Boyard) : « Énigme | réponse ; autre réponse acceptée »
const ENIGMES = `
Je suis plein de trous mais je retiens l'eau. Qui suis-je ? | éponge ; une éponge ; l'éponge
Qu'est-ce qui a un cou mais pas de tête ? | bouteille ; une bouteille ; la bouteille
Plus on en prend, plus on en laisse derrière soi. Qu'est-ce que c'est ? | pas ; des pas ; les pas
Qu'est-ce qui monte et qui descend sans jamais bouger ? | escalier ; un escalier ; l'escalier
J'ai des villes mais pas de maisons, des fleuves mais pas d'eau, des montagnes mais pas de pierres. Qui suis-je ? | carte ; une carte ; la carte ; carte géographique
Plus il y en a, moins on voit. Qu'est-ce que c'est ? | obscurité ; l'obscurité ; noir ; le noir ; ténèbres ; nuit ; la nuit
Je suis plus léger qu'une plume, mais même l'homme le plus fort ne peut me retenir plus de quelques minutes. Qui suis-je ? | souffle ; le souffle ; respiration ; la respiration ; haleine
Qu'est-ce qui vous appartient mais que les autres utilisent plus que vous ? | prénom ; le prénom ; nom ; le nom
Le matin je marche à quatre pattes, le midi sur deux, le soir sur trois. Qui suis-je ? | homme ; l'homme ; être humain ; un homme
Qu'est-ce qui se brise dès qu'on prononce son nom ? | silence ; le silence
Qu'est-ce qui a des dents mais ne mord jamais ? | peigne ; un peigne ; le peigne ; râteau ; scie
Qu'est-ce qui a une tête et une queue mais pas de corps ? | pièce ; une pièce ; pièce de monnaie ; une pièce de monnaie
Plus je sèche, plus je suis mouillée. Qui suis-je ? | serviette ; une serviette ; la serviette ; serviette de bain
Qu'est-ce qui voyage tout autour du monde en restant dans son coin ? | timbre ; un timbre ; le timbre
Qu'est-ce qui court sans jamais avoir de jambes ? | eau ; l'eau ; rivière ; fleuve ; ruisseau ; temps ; le temps
J'ai des touches mais je n'ouvre aucune porte. Qui suis-je ? | piano ; un piano ; le piano ; clavier ; un clavier
Qu'est-ce qui a des aiguilles mais ne coud jamais ? | horloge ; une horloge ; montre ; une montre ; pendule
Qu'est-ce qui a un lit mais ne dort jamais ? | rivière ; une rivière ; fleuve ; un fleuve ; la rivière
Qu'est-ce qui a des mains mais ne peut pas applaudir ? | horloge ; une horloge ; montre ; une montre ; pendule
Qu'est-ce qui a un œil mais ne voit rien ? | aiguille ; une aiguille ; l'aiguille
Qu'est-ce qui est blanc quand il est sale ? | tableau noir ; un tableau noir ; ardoise ; tableau
Qu'est-ce qui est plus grand que toi mais ne pèse rien ? | ombre ; ton ombre ; l'ombre ; une ombre
Qu'est-ce qu'on peut donner et garder en même temps ? | parole ; sa parole ; la parole ; promesse
Qu'est-ce qui est toujours devant nous mais qu'on ne peut jamais voir ? | avenir ; l'avenir ; futur ; le futur ; demain
Quel mois de l'année a 28 jours ? | tous ; tous les mois ; chacun
Combien de fois peut-on soustraire 5 de 25 ? | une fois ; une ; 1 ; 1 fois
Un fermier a 17 moutons. Tous sauf 9 meurent. Combien lui en reste-t-il ? | 9 ; neuf
Il y a trois pommes sur la table. Tu en prends deux. Combien en as-tu ? | 2 ; deux
Dans une course, tu dépasses le deuxième. Tu deviens quoi ? | deuxième ; 2e ; second ; 2 ; le deuxième
Un coq pond un œuf sur le toit d'une maison. De quel côté tombe l'œuf ? | aucun ; un coq ne pond pas ; il ne pond pas ; les coqs ne pondent pas
Combien d'animaux de chaque espèce Moïse a-t-il emmenés dans l'arche ? | aucun ; zéro ; 0 ; c'était Noé ; noé
J'ai un chapeau mais pas de tête, un pied mais pas de chaussure. Qui suis-je ? | champignon ; un champignon ; le champignon
Je suis noir et blanc et lu partout. Qui suis-je ? | journal ; un journal ; le journal
Qu'est-ce qui tombe sans jamais se blesser ? | pluie ; la pluie ; neige ; la neige ; nuit ; la nuit
Qu'est-ce qui a un dos mais pas de jambes ? | livre ; un livre ; le livre
Qu'est-ce qui a des feuilles mais n'est pas un arbre ? | livre ; un livre ; le livre ; cahier ; un cahier
Qu'est-ce qui a un bec, une anse, mais ne chante pas ? | théière ; une théière ; la théière ; bouilloire ; cafetière
Qu'est-ce qui a quatre pieds mais ne marche jamais ? | table ; une table ; la table ; chaise ; une chaise ; lit ; un lit
Je suis à la fois un fruit et une couleur. Qui suis-je ? | orange ; l'orange ; une orange
Plus je mange, plus je grandis ; si je bois, je meurs. Qui suis-je ? | feu ; le feu ; flamme ; incendie
Qu'est-ce qu'on peut attraper mais pas lancer ? | rhume ; un rhume ; le rhume ; froid ; un froid
Qu'est-ce qui augmente quand on le partage ? | joie ; la joie ; bonheur ; le bonheur ; amour ; l'amour ; savoir ; le savoir
Qu'est-ce qu'on trouve une fois dans une minute, deux fois dans un moment, mais jamais dans une heure ? | lettre m ; la lettre m ; m
Qu'est-ce qui se trouve au milieu de Paris ? | lettre r ; la lettre r ; r
Mon premier est un animal qui miaule. Mon second est ce qui recouvre notre corps. Mon tout se met sur la tête. | chapeau ; un chapeau ; le chapeau
Mon premier est un récipient pour cuire. Mon second est le nombre d'années d'une personne. Mon tout se mange chaud, en entrée. | potage ; un potage ; le potage ; soupe
Mon premier est un moyen de transport collectif. Mon second est un adjectif possessif (à toi). Mon tout sert à emballer. | carton ; un carton ; le carton
Mon premier est le bruit d'un coup de feu. Mon second est le dessous du pied. Mon tout est un vêtement. | pantalon ; un pantalon ; le pantalon
Mon premier est une petite pièce de monnaie ancienne. Mon second se fait quand on est joyeux. Mon tout est un petit rongeur. | souris ; une souris ; la souris
`;
module.exports = { ENIGMES };
