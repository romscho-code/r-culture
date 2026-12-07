// Questions « pièges » : la réponse tentante (cliché, préjugé, idée reçue) fait PERDRE 1 point.
// Format : Question | bonnes réponses ; alias | réponses-pièges (−1 pt) ; alias | explication affichée après la réponse
const CLICHES = `
Un père et son fils ont un accident de voiture. Le père meurt. À l'hôpital, le chirurgien dit : « Je ne peux pas opérer, c'est mon fils ! » Qui est le chirurgien ? | sa mère ; la mère ; mère ; maman ; sa maman ; une femme | son père ; le père ; père ; un homme ; son beau-père ; un autre père | Le chirurgien est la mère de l'enfant : on imagine trop vite un homme derrière ce métier.
Qui est la première personne à avoir reçu deux prix Nobel scientifiques (physique puis chimie) ? | Marie Curie ; Curie ; Marie Sklodowska | Einstein ; Albert Einstein ; Newton ; Pasteur ; Louis Pasteur | Marie Curie : Nobel de physique en 1903 et de chimie en 1911.
Qui a écrit le premier programme informatique de l'histoire, en 1843 ? | Ada Lovelace ; Lovelace ; Ada | Bill Gates ; Steve Jobs ; Alan Turing ; Turing | Ada Lovelace, qui a décrit un algorithme pour la machine de Babbage.
Dans quel pays ont été inventés les « chiffres arabes » (0, 1, 2, 3…) ? | Inde ; en Inde ; l'Inde | Arabie ; Arabie saoudite ; les Arabes ; arabes ; Égypte | Ils sont nés en Inde, puis transmis à l'Europe par le monde arabe.
Qui a construit les pyramides de Gizeh ? | des ouvriers égyptiens ; les Égyptiens ; Égyptiens ; des ouvriers ; ouvriers | des esclaves ; les esclaves ; esclaves ; extraterrestres ; des extraterrestres ; aliens ; les Hébreux | Des ouvriers égyptiens, payés et nourris : pas des esclaves, et encore moins des extraterrestres.
Les Vikings portaient-ils des casques à cornes ? | non | oui | Les casques à cornes viennent des costumes d'opéra du XIXe siècle.
Qui aurait dit « Qu'ils mangent de la brioche » ? | personne ; on ne sait pas ; Rousseau ; Jean-Jacques Rousseau | Marie-Antoinette ; Marie Antoinette ; la reine ; Louis XVI | Cette phrase est attribuée à tort à Marie-Antoinette : Rousseau la rapporte avant son arrivée en France.
Napoléon mesurait environ combien de centimètres ? | 168 ; 169 ; 170 ; 167 | 140 ; 145 ; 150 ; 155 ; 157 ; 160 | Environ 1,68 m, dans la moyenne de son époque (« petit » vient d'une confusion d'unités).
Quelle langue parle-t-on au Brésil ? | portugais ; le portugais | espagnol ; l'espagnol | Le Brésil a été colonisé par le Portugal.
Quelle est la langue la plus parlée en Iran ? | persan ; farsi ; le persan | arabe ; l'arabe | L'Iran parle persan (farsi), une langue indo-européenne, pas arabe.
Quelle langue parle-t-on en Autriche ? | allemand ; l'allemand | autrichien ; l'autrichien | Il n'y a pas de langue « autrichienne » : on y parle allemand.
Quel est le plus grand désert du monde ? | Antarctique ; l'Antarctique | Sahara ; le Sahara | Un désert est une zone très peu arrosée : l'Antarctique (14 millions de km²) dépasse le Sahara.
Quel animal tue le plus d'humains chaque année ? | moustique ; le moustique | requin ; le requin ; lion ; le lion ; loup ; le loup | Le moustique (paludisme, dengue…) tue de loin le plus d'humains.
De quelle couleur est le sang dans les veines ? | rouge ; rouge foncé ; rouge sombre | bleu ; bleue | Le sang est toujours rouge ; il paraît bleu à travers la peau.
De quelle couleur est la boîte noire d'un avion ? | orange | noir ; noire | Elle est orange vif pour être retrouvée plus facilement.
Quelle est la couleur du Soleil vu depuis l'espace ? | blanc ; blanche | jaune ; orange | Le Soleil est blanc ; l'atmosphère le fait paraître jaune.
Quel pays d'Europe boit le plus de bière par habitant ? | Tchéquie ; République tchèque ; Tchequie | Allemagne ; Irlande ; Belgique | Environ 140 litres par habitant et par an en Tchéquie.
Combien de temps un poisson rouge se souvient-il ? | plusieurs mois ; des mois ; des mois ; plusieurs semaines | 3 secondes ; trois secondes ; quelques secondes | Les poissons rouges se souviennent de plusieurs mois.
Quel pays possède le plus de pyramides au monde ? | Soudan ; le Soudan | Égypte ; l'Égypte ; Mexique | Le Soudan (royaume de Koush) en compte plus que l'Égypte.
Qui est la première personne à avoir atteint le pôle Sud en 1911 ? | Roald Amundsen ; Amundsen | Robert Scott ; Scott ; Shackleton | Amundsen est arrivé devant Scott de quelques semaines.
Qui a peint la « Joconde » ? | Léonard de Vinci ; Vinci ; de Vinci | Michel-Ange ; Raphaël ; Picasso | Léonard de Vinci, vers 1503-1519.
Qui est le premier humain dans l'espace en 1961 ? | Youri Gagarine ; Gagarine | Neil Armstrong ; Armstrong ; Buzz Aldrin | Gagarine, à bord de Vostok 1, le 12 avril 1961.
Qui a inventé le téléphone (brevet de 1876) ? | Alexander Graham Bell ; Bell | Thomas Edison ; Edison ; Tesla | Bell a déposé le brevet en 1876.
Qui a été la première femme à voler en solitaire au-dessus de l'Atlantique ? | Amelia Earhart ; Earhart | Jacqueline Auriol ; Bessie Coleman ; Hélène Boucher | Amelia Earhart, en 1932.
`;

const EVIDENCES = `
Quelle est la capitale de l'Australie ? | Canberra | Sydney ; Melbourne | Canberra a été créée en 1913 comme compromis entre Sydney et Melbourne.
Quelle est la capitale de la Suisse ? | Berne | Genève ; Zurich ; Bâle | Berne est la « ville fédérale » de la Suisse.
Quelle est la capitale du Brésil ? | Brasilia | Rio de Janeiro ; Rio ; São Paulo ; Sao Paulo | Brasilia est la capitale depuis 1960.
Quelle est la capitale de la Turquie ? | Ankara | Istanbul | Istanbul est la plus grande ville, mais Ankara est la capitale depuis 1923.
Quelle est la capitale du Canada ? | Ottawa | Toronto ; Montréal ; Montreal ; Vancouver | Ottawa, entre l'Ontario et le Québec.
Quelle est la capitale des États-Unis ? | Washington ; Washington DC ; Washington D.C. | New York ; New York City ; Los Angeles | New York est la plus grande ville, pas la capitale.
Quelle est la capitale du Maroc ? | Rabat | Casablanca ; Marrakech | Casablanca est la plus grande ville.
Quelle est la capitale de la Nouvelle-Zélande ? | Wellington | Auckland | Auckland est la plus grande ville.
Quelle est la capitale de l'Inde ? | New Delhi ; Delhi | Mumbai ; Bombay ; Calcutta | Mumbai est la plus grande ville, pas la capitale.
Quelle est la capitale du Nigeria ? | Abuja | Lagos | Lagos est la plus grande ville ; Abuja est capitale depuis 1991.
Quelle est la capitale de la Birmanie (Myanmar) ? | Naypyidaw ; Nay Pyi Taw ; Naypyitaw | Rangoun ; Yangon | La capitale a été transférée à Naypyidaw en 2006.
Quelle est la capitale de l'Afrique du Sud (siège du gouvernement) ? | Pretoria | Johannesburg ; Le Cap ; Cape Town | Le pays a 3 capitales : Pretoria, Le Cap et Bloemfontein.
Quelle est la capitale du Vietnam ? | Hanoï ; Hanoi | Hô Chi Minh-Ville ; Ho Chi Minh ; Saïgon ; Saigon | Hô Chi Minh-Ville est la plus grande ville.
Quelle est la capitale de la Tanzanie (officielle) ? | Dodoma | Dar es Salaam ; Dar es-Salaam | Dar es Salaam est la plus grande ville.
Quelle est la capitale du Kazakhstan ? | Astana | Almaty ; Alma-Ata | Almaty était la capitale jusqu'en 1997.
Quelle est la capitale de la Côte d'Ivoire (officielle) ? | Yamoussoukro | Abidjan | Abidjan est la plus grande ville.
Quel est le plus long fleuve de France ? | Loire ; la Loire | Seine ; la Seine ; Rhône ; le Rhône | La Loire (1006 km) est plus longue que la Seine (777 km).
Quelle est la plus haute montagne de France métropolitaine ? | Mont Blanc ; le Mont Blanc | Everest ; Mont Everest | Le Mont Blanc (4 805 m).
Quel est le plus grand océan du monde ? | Pacifique ; l'océan Pacifique ; océan Pacifique | Atlantique ; l'Atlantique | Le Pacifique couvre environ un tiers de la planète.
De quel pays vient la tour penchée de Pise ? | Italie ; l'Italie | Espagne ; France | Pise est en Toscane.
Quelle planète est la plus chaude du système solaire ? | Vénus | Mercure | Vénus, avec son effet de serre, dépasse Mercure (pourtant plus proche du Soleil).
Quel est l'animal terrestre le plus rapide ? | guépard ; le guépard | lion ; le lion ; cheval ; le cheval ; autruche | Le guépard atteint plus de 100 km/h.
Combien de cœurs possède une pieuvre ? | 3 ; trois | 1 ; un ; 2 ; deux | Trois cœurs : deux pour les branchies, un pour le corps.
Quelle est la couleur d'un ours polaire sous son pelage ? | noir ; noire | blanc ; blanche | La peau de l'ours polaire est noire ; ses poils sont transparents.
Quelle est la capitale de la Côte d'Ivoire ? | Yamoussoukro | Abidjan | Abidjan est la plus grande ville, Yamoussoukro est la capitale politique.
Quelle est la capitale de l'Afrique du Sud administrative ? | Pretoria | Johannesburg ; Le Cap | Pretoria est la capitale administrative.
`;
module.exports = { CLICHES, EVIDENCES };
