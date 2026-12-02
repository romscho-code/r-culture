// Personnes connues. Une ligne = une personne :
//   Prénom | Nom | titre Wikipédia (facultatif) | autres prénoms acceptés (facultatif) | autres noms acceptés (facultatif)
// La photo vient de Wikipédia au moment de la partie (aucune photo n'est stockée dans ce fichier).
// Si le titre Wikipédia est identique à « Prénom Nom », laisse le 3e champ vide.
// Pour retirer une personne : supprime sa ligne. Pour en ajouter : ajoute une ligne.

const SPORTS = `
Kylian|Mbappé
Lionel|Messi
Cristiano|Ronaldo
Zinédine|Zidane
Antoine|Griezmann
Karim|Benzema
Paul|Pogba
N'Golo|Kanté|||Ngolo
Thierry|Henry
Michel|Platini
Diego|Maradona
Erling|Haaland
Kevin|De Bruyne|||Debruyne
Robert|Lewandowski
Luka|Modrić|||Modric
Mohamed|Salah
Eden|Hazard
Eric|Cantona
Franck|Ribéry
Didier|Drogba
Samuel|Eto'o|||Etoo
Olivier|Giroud
Hugo|Lloris
Raphaël|Varane
Ousmane|Dembélé
David|Beckham
Wayne|Rooney
Zlatan|Ibrahimović|||Ibrahimovic
Johan|Cruyff
Franz|Beckenbauer
Roberto|Baggio
Paolo|Maldini
Gianluigi|Buffon
Manuel|Neuer
Andrés|Iniesta
Rafael|Nadal
Roger|Federer
Novak|Djokovic
Serena|Williams
Venus|Williams
Carlos|Alcaraz
Jannik|Sinner
Andy|Murray
Yannick|Noah
Gaël|Monfils
Amélie|Mauresmo
Naomi|Osaka
Maria|Sharapova
Steffi|Graf
Pete|Sampras
Andre|Agassi
Björn|Borg|||Bjorn
John|McEnroe
Michael|Jordan
LeBron|James
Stephen|Curry
Kobe|Bryant
Tony|Parker
Victor|Wembanyama
Shaquille|O'Neal|||Oneal
Larry|Bird
Giannis|Antetokounmpo
Usain|Bolt
Carl|Lewis
Jesse|Owens
Marie-José|Pérec||Marie Jose
Renaud|Lavillenie
Armand|Duplantis||Mondo
Teddy|Riner
Clarisse|Agbégnénou
Léon|Marchand
Laure|Manaudou
Florent|Manaudou
Michael|Phelps
Lewis|Hamilton
Max|Verstappen
Michael|Schumacher
Alain|Prost
Ayrton|Senna
Sebastian|Vettel
Fernando|Alonso
Charles|Leclerc
Sébastien|Loeb
Sébastien|Ogier
Valentino|Rossi
Marc|Márquez
Fabio|Quartararo
Niki|Lauda
Tadej|Pogačar|||Pogacar
Jonas|Vingegaard
Bernard|Hinault
Eddy|Merckx
Raymond|Poulidor
Jacques|Anquetil
Julian|Alaphilippe
Miguel|Indurain|Miguel Induráin
Chris|Froome
Antoine|Dupont
Jonny|Wilkinson
Jonah|Lomu
Serge|Blanco
Muhammad|Ali||Mohamed;Mohammed
Mike|Tyson
Floyd|Mayweather
Tiger|Woods
Rory|McIlroy
Simone|Biles
Nadia|Comăneci|||Comaneci
Martin|Fourcade
Mikaela|Shiffrin
Lindsey|Vonn
Tom|Brady
Wayne|Gretzky
Nikola|Karabatic
Thierry|Omeyer
`;

const ACTEURS = `
Jean|Dujardin
Omar|Sy
Marion|Cotillard
Audrey|Tautou
Gérard|Depardieu
Jean|Reno
Louis|de Funès|||Funès
Jean-Paul|Belmondo
Alain|Delon
Catherine|Deneuve
Sophie|Marceau
Isabelle|Adjani
Vincent|Cassel
Dany|Boon
Kad|Merad
Gad|Elmaleh
Jamel|Debbouze
José|Garcia
Christian|Clavier
Daniel|Auteuil
Fabrice|Luchini|||Lucchini
Léa|Seydoux
Eva|Green
Mélanie|Laurent
Romain|Duris
Guillaume|Canet
Vincent|Lindon
Juliette|Binoche
Isabelle|Huppert
Emmanuelle|Béart
Monica|Bellucci
Tahar|Rahim
Louis|Garrel
Pierre|Niney
Benoît|Poelvoorde
Franck|Dubosc
Michèle|Laroque
Muriel|Robin
Tom|Hanks
Leonardo|DiCaprio|||Di Caprio
Brad|Pitt
Johnny|Depp
Will|Smith
Tom|Cruise
Robert|De Niro|||Deniro
Al|Pacino
Morgan|Freeman
Denzel|Washington
Harrison|Ford
Arnold|Schwarzenegger
Sylvester|Stallone
Bruce|Willis
Keanu|Reeves
Jim|Carrey
Eddie|Murphy
Robin|Williams
Jack|Nicholson
Clint|Eastwood
Meryl|Streep
Julia|Roberts
Angelina|Jolie
Scarlett|Johansson
Jennifer|Lawrence
Natalie|Portman
Emma|Watson
Emma|Stone
Margot|Robbie
Anne|Hathaway
Nicole|Kidman
Sandra|Bullock
Cate|Blanchett
Charlize|Theron
Kate|Winslet
Audrey|Hepburn
Marilyn|Monroe
Charlie|Chaplin
Christian|Bale
Matt|Damon
Ben|Affleck
George|Clooney
Robert|Downey Jr.|||Downey
Chris|Hemsworth
Chris|Evans|Chris Evans (acteur)
Ryan|Reynolds
Hugh|Jackman
Jason|Statham
Dwayne|Johnson
Vin|Diesel
Daniel|Radcliffe
Timothée|Chalamet
Henry|Cavill
Jackie|Chan
Bruce|Lee
Gerard|Butler|Gerard Butler
Sean|Connery
Daniel|Craig
Anthony|Hopkins
Ian|McKellen
Orlando|Bloom
Viggo|Mortensen
Elijah|Wood
Samuel|L. Jackson|Samuel L. Jackson||Jackson
Adam|Sandler
Ben|Stiller
Mel|Gibson
Jodie|Foster
Sigourney|Weaver
Uma|Thurman
Halle|Berry
Penélope|Cruz
Salma|Hayek
`;

const HISTOIRE = `
Napoléon|Bonaparte|Napoléon Ier
Charles|de Gaulle|||Gaulle;Degaulle
Jeanne|d'Arc|||Darc;Arc
Louis|XIV|Louis XIV||14
Henri|IV|Henri IV||4
Maximilien|de Robespierre|||Robespierre
Georges|Danton
Jean|Jaurès|||Jaures
Georges|Clemenceau
Napoléon|III|Napoléon III||3
Catherine|de Médicis|||Medicis
Simone|Veil
Jean|Moulin
Léon|Blum
François|Mitterrand
Jacques|Chirac
Georges|Pompidou
Valéry|Giscard d'Estaing|||Giscard;Giscard Destaing
Louis|XVI|Louis XVI||16
Charles|Martel
Jules|César|Jules César
Alexandre|le Grand|Alexandre le Grand||Grand
Christophe|Colomb
Marco|Polo
Fernand|de Magellan|Fernand de Magellan|||Magellan
Vasco|de Gama|Vasco de Gama|||Gama
Abraham|Lincoln
George|Washington
Thomas|Jefferson
Benjamin|Franklin
John|Kennedy|John F. Kennedy||Kennedy
Franklin|Roosevelt|Franklin D. Roosevelt||Roosevelt
Martin|Luther King|Martin Luther King|||King
Rosa|Parks
Nelson|Mandela
Mahatma|Gandhi||Mohandas|Ghandi
Winston|Churchill
Margaret|Thatcher
Mikhaïl|Gorbatchev||Mikhail|Gorbachev
Vladimir|Lénine|Lénine||Lenin
Pierre|le Grand|||Grand
Henri|VIII|Henri VIII||8
Otto|von Bismarck|||Bismarck
Fidel|Castro
Mao|Zedong|||Tse-Tung;Tsétoung
Louis|Braille
Jacques|Cartier
Samuel|de Champlain|||Champlain
Jean-Paul|II|Jean-Paul II||2
Cléopâtre|VII|Cléopâtre VII||7
Victor|Schœlcher
Louis|XV|Louis XV||15
François|Ier|François Ier (roi de France)||1;1er;premier
Elizabeth|II|Élisabeth II|Élisabeth|2
`;

const MUSIQUE = `
Michael|Jackson
Elvis|Presley
John|Lennon
Paul|McCartney
Freddie|Mercury
David|Bowie
Mick|Jagger
Bob|Marley
Bob|Dylan
Céline|Dion
Johnny|Hallyday
Édith|Piaf
Charles|Aznavour
Serge|Gainsbourg
Jacques|Brel
Georges|Brassens
Claude|François
Michel|Sardou
Jean-Jacques|Goldman
Mylène|Farmer
Julien|Doré
Patrick|Bruel
Francis|Cabrel
Alain|Souchon
Florent|Pagny
Taylor|Swift
Ed|Sheeran
Justin|Bieber
Justin|Timberlake
Bruno|Mars
Katy|Perry
Snoop|Dogg
Kanye|West
Billie|Eilish
Dua|Lipa
Ariana|Grande
Whitney|Houston
Stevie|Wonder
Ray|Charles
Louis|Armstrong
Frank|Sinatra
Elton|John
Phil|Collins
Jimi|Hendrix
Kurt|Cobain
Jim|Morrison
Amy|Winehouse
Ludwig|van Beethoven|Ludwig van Beethoven|||Beethoven
Wolfgang|Mozart|Wolfgang Amadeus Mozart|Wolfgang Amadeus
Jean-Sébastien|Bach|Jean-Sébastien Bach|Johann Sebastian;Johann
Frédéric|Chopin
Claude|Debussy
Maurice|Ravel
Antonio|Vivaldi
Giuseppe|Verdi
Hans|Zimmer
Ennio|Morricone
David|Guetta
Lionel|Richie
Tina|Turner
Diana|Ross
Barbra|Streisand
Mariah|Carey
Axl|Rose
Ozzy|Osbourne
Lenny|Kravitz
Nina|Simone
Ella|Fitzgerald
Miles|Davis
Barry|White
Joe|Dassin
`;

const SCIENCES = `
Albert|Einstein
Isaac|Newton
Marie|Curie
Pierre|Curie
Louis|Pasteur
Charles|Darwin
Nikola|Tesla
Thomas|Edison
Stephen|Hawking
Blaise|Pascal
René|Descartes
Antoine|Lavoisier
Dmitri|Mendeleïev|||Mendeleev
Alexander|Fleming
Sigmund|Freud
Gregor|Mendel
Alan|Turing
Niels|Bohr
Max|Planck
Werner|Heisenberg
Richard|Feynman
Neil|Armstrong
Youri|Gagarine|Youri Gagarine|Yuri|Gagarin
Thomas|Pesquet
Claudie|Haigneré
Jacques-Yves|Cousteau||Jacques
Henri|Poincaré
Johannes|Kepler
Nicolas|Copernic
Alexander|Graham Bell|Alexander Graham Bell|||Bell
Guglielmo|Marconi
Tim|Berners-Lee|||Berners Lee
Steve|Jobs
Bill|Gates
Elon|Musk
Mark|Zuckerberg
Ada|Lovelace
Rosalind|Franklin
Edwin|Hubble
Buzz|Aldrin
Louis|Lumière|Louis Lumière
Auguste|Lumière
Gustave|Eiffel
Alfred|Nobel
Jane|Goodall
Hubert|Reeves
Lise|Meitner
Wilhelm|Röntgen|||Roentgen
Alessandro|Volta
James|Watt
`;

const ART = `
Victor|Hugo
Jules|Verne
Alexandre|Dumas
Émile|Zola
Marcel|Proust
Albert|Camus
Jean-Paul|Sartre
Simone|de Beauvoir|||Beauvoir
Antoine|de Saint-Exupéry|||Saint-Exupéry
Honoré|de Balzac|||Balzac
Gustave|Flaubert
Charles|Baudelaire
Arthur|Rimbaud
Guy|de Maupassant|||Maupassant
William|Shakespeare
Stephen|King
Agatha|Christie
Ernest|Hemingway
Mark|Twain
Charles|Dickens
George|Orwell
Roald|Dahl
René|Goscinny
Albert|Uderzo
Pablo|Picasso
Claude|Monet
Vincent|van Gogh|Vincent van Gogh|||Vangogh
Salvador|Dalí|||Dali
Léonard|de Vinci|Léonard de Vinci|||Vinci
Auguste|Rodin
Paul|Cézanne|||Cezanne
Henri|Matisse
Édouard|Manet
Pierre-Auguste|Renoir
Edgar|Degas
Frida|Kahlo
Andy|Warhol
Johannes|Vermeer
Walt|Disney
Steven|Spielberg
Quentin|Tarantino
Christopher|Nolan
Alfred|Hitchcock
Stanley|Kubrick
Luc|Besson
Hayao|Miyazaki
Tim|Burton
James|Cameron
George|Lucas
Peter|Jackson
Martin|Scorsese
Francis|Ford Coppola|Francis Ford Coppola|||Coppola
Jean-Pierre|Jeunet
François|Truffaut
Jean|Cocteau
Oscar|Wilde
Edgar|Poe|Edgar Allan Poe|Edgar Allan|Allan Poe
Lewis|Carroll
Hans|Christian Andersen|Hans Christian Andersen|||Andersen
Astrid|Lindgren
`;

module.exports = { SPORTS, ACTEURS, HISTOIRE, MUSIQUE, SCIENCES, ART };
