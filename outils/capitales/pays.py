# Capitales du monde : 193 États membres de l'ONU, plus le Vatican et la Palestine (observateurs). Produit capitales/pays.json.
#   python3 -I outils/capitales/pays.py
# Chaque pays : (nom, continent, [capitales acceptées], [autres graphies acceptées], note, moyen mnémotechnique, fait connu).
# La première capitale est celle des choix multiples ; la note explique les pays à plusieurs capitales.
import json, os

AF, AM, EU, AS, OC = "Afrique", "Amériques", "Europe", "Asie", "Océanie"
P = [
("Afrique du Sud", AF, ["Pretoria", "Le Cap", "Bloemfontein"], ["Cape Town", "Tshwane"], "Trois capitales : Pretoria (gouvernement), Le Cap (Parlement) et Bloemfontein (justice).",
 "Trois pouvoirs, trois villes : le gouvernement à Pretoria, le Parlement au Cap, la justice à Bloemfontein.", "Le Cap est dominée par la montagne de la Table, au sommet tout plat."),
("Algérie", AF, ["Alger"], ["Algiers"], "", "Alger, c'est l'Algérie sans la fin : la capitale a donné son nom au pays.", "Sa vieille ville, la Casbah, est inscrite au patrimoine mondial de l'UNESCO."),
("Angola", AF, ["Luanda"], [], "", "Angola et Luanda : deux noms qui finissent par « a », sur la côte de l'Atlantique.", "Fondée par les Portugais en 1576, c'est l'une des plus anciennes villes coloniales d'Afrique australe."),
("Bénin", AF, ["Porto-Novo", "Cotonou"], ["Porto Novo"], "Porto-Novo est la capitale officielle ; le gouvernement siège à Cotonou.",
 "Porto-Novo, le « nouveau port » des Portugais ; Cotonou, la grande ville où travaille le gouvernement.", "Porto-Novo veut dire « nouveau port » en portugais."),
("Botswana", AF, ["Gaborone"], [], "", "Gaborone porte le nom d'un chef, Gaborone : le chef garde la capitale.", "Gaborone est une capitale récente, bâtie au moment de l'indépendance, en 1966."),
("Burkina Faso", AF, ["Ouagadougou"], ["Ouaga"], "", "« Ouaga » pour les intimes : le nom le plus chantant d'Afrique, avec ses quatre « ou ».", "Elle accueille le FESPACO, le plus grand festival de cinéma africain."),
("Burundi", AF, ["Gitega", "Bujumbura"], [], "Gitega est la capitale politique depuis 2019 ; Bujumbura reste la capitale économique.",
 "Le Burundi a changé de « gîte » : sa capitale politique est maintenant Gitega.", "Bujumbura, l'ancienne capitale, est au bord du lac Tanganyika."),
("Cap-Vert", AF, ["Praia"], [], "", "Praia veut dire « plage » en portugais : au Cap-Vert, la capitale a les pieds dans l'eau.", "Praia est sur l'île de Santiago, la plus grande de l'archipel."),
("Cameroun", AF, ["Yaoundé"], ["Yaounde"], "", "Au Cameroun, « y a où donc ? »… Yaoundé !", "Yaoundé est surnommée la « ville aux sept collines »."),
("Centrafrique", AF, ["Bangui"], [], "", "Bangui, au bord de l'Oubangui : la capitale porte presque le nom de sa rivière.", "La ville est sur la rive de l'Oubangui, juste en face de la RD Congo."),
("Comores", AF, ["Moroni"], [], "", "Moroni : « mor » comme la mer qui entoure les îles des Comores.", "Moroni est sur la Grande Comore, au pied du Karthala, l'un des volcans les plus actifs du monde."),
("Congo", AF, ["Brazzaville"], [], "Ne pas confondre avec la République démocratique du Congo (Kinshasa).",
 "Le « petit » Congo garde le nom d'un explorateur : Brazza-ville.", "Brazzaville et Kinshasa se font face sur le fleuve Congo : après Rome et le Vatican, ce sont les capitales les plus proches l'une de l'autre."),
("République démocratique du Congo", AF, ["Kinshasa"], [], "Ne pas confondre avec le Congo (Brazzaville).",
 "Le « grand » Congo et sa très grande ville : Kinshasa, l'ancienne Léopoldville.", "Kinshasa est la plus grande ville francophone du monde par sa population."),
("Côte d'Ivoire", AF, ["Yamoussoukro", "Abidjan"], [], "Yamoussoukro est la capitale officielle depuis 1983 ; Abidjan reste la grande ville et le centre économique.",
 "Un long nom pour une capitale choisie par le président Houphouët-Boigny, né tout près : Yamoussoukro.", "On y trouve la basilique Notre-Dame-de-la-Paix, l'une des plus grandes églises du monde."),
("Djibouti", AF, ["Djibouti"], [], "", "Facile : à Djibouti, la capitale s'appelle… Djibouti.", "Son port, à l'entrée de la mer Rouge, accueille plusieurs bases militaires étrangères."),
("Égypte", AF, ["Le Caire"], ["Caire", "Cairo"], "", "Le Caire, la grande ville du Nil, aux portes des pyramides.", "Les pyramides de Gizeh sont aux portes du Caire."),
("Érythrée", AF, ["Asmara"], [], "", "Érythrée vient du nom grec de la mer Rouge, qui n'est pas loin d'Asmara.", "Asmara est célèbre pour ses bâtiments modernistes italiens, inscrits au patrimoine mondial."),
("Eswatini", AF, ["Mbabane", "Lobamba"], [], "Mbabane est la capitale administrative ; Lobamba, la capitale royale et législative.",
 "L'Eswatini (ancien Swaziland) : Mbabane pour l'administration, Lobamba pour le roi.", "L'Eswatini est l'une des dernières monarchies absolues du monde."),
("Éthiopie", AF, ["Addis-Abeba"], ["Addis Abeba", "Addis Ababa", "Addis-Ababa"], "", "Addis-Abeba veut dire « nouvelle fleur » : une fleur sur les hauts plateaux.", "Elle accueille le siège de l'Union africaine."),
("Gabon", AF, ["Libreville"], [], "", "Gabon, ville « libre » : Libreville.", "La ville a été fondée en 1849 par des esclaves libérés."),
("Gambie", AF, ["Banjul"], [], "", "Banjul, sur une île à l'embouchure du fleuve Gambie.", "La Gambie est le plus petit pays d'Afrique continentale."),
("Ghana", AF, ["Accra"], [], "", "Au Ghana, on s'« accroche » à Accra.", "Le Ghana a été en 1957 le premier pays d'Afrique subsaharienne à obtenir son indépendance."),
("Guinée", AF, ["Conakry"], [], "", "En Guinée, on crie « Conakry ! » depuis la presqu'île.", "Le centre de Conakry est sur la presqu'île de Kaloum, qui s'avance dans l'océan."),
("Guinée-Bissau", AF, ["Bissau"], [], "", "Guinée-Bissau : la capitale est déjà dans le nom.", "Le pays compte aussi l'archipel des Bijagos, une réserve de biosphère."),
("Guinée équatoriale", AF, ["Ciudad de la Paz", "Malabo"], ["Ciudad de La Paz", "Oyala"], "Ciudad de la Paz, sur le continent, est la capitale depuis janvier 2026 ; les ministères quittent peu à peu Malabo, la capitale depuis 1968, sur l'île de Bioko.",
 "Malabo était « mal à bord », sur son île : la capitale est partie chercher la paix sur le continent, à Ciudad de la Paz.", "Ciudad de la Paz a été bâtie en pleine forêt à partir de 2008, sous le nom d'Oyala."),
("Kenya", AF, ["Nairobi"], [], "", "Nairobi, la « ville de l'eau fraîche » en langue maasaï.", "Le parc national de Nairobi, avec ses girafes et ses lions, touche la ville."),
("Lesotho", AF, ["Maseru"], [], "", "Lesotho : Maseru, la ville des montagnes.", "Le Lesotho est entièrement entouré par l'Afrique du Sud."),
("Liberia", AF, ["Monrovia"], [], "", "Le Liberia, pays « libre », et sa capitale, la ville de Monroe.", "La ville porte le nom du président américain James Monroe."),
("Libye", AF, ["Tripoli"], [], "", "Tripoli : « tri-poli », les trois villes de la côte libyenne.", "Son nom vient du grec et veut dire « trois villes »."),
("Madagascar", AF, ["Antananarivo"], ["Tananarive", "Tana"], "", "Antananarivo, qu'on appelle simplement « Tana ».", "Son nom veut dire « la ville des mille », en souvenir de mille soldats."),
("Malawi", AF, ["Lilongwe"], [], "", "Lilongwe et Malawi partagent le « l » et le « w ».", "Le lac Malawi occupe environ le cinquième du pays."),
("Mali", AF, ["Bamako"], [], "", "Mali, Bamako : deux noms courts qui finissent bien.", "Bamako est traversée par le fleuve Niger."),
("Maroc", AF, ["Rabat"], [], "", "Ni Casablanca ni Marrakech : au Maroc, on se « rabat » sur Rabat.", "Casablanca est la plus grande ville, mais le roi et le gouvernement siègent à Rabat."),
("Maurice", AF, ["Port-Louis"], ["Port Louis"], "", "Maurice et Louis : deux prénoms, un port.", "Port-Louis porte le nom du roi de France Louis XV."),
("Mauritanie", AF, ["Nouakchott"], [], "", "Mauritanie : Nouakchott, une ville neuve sortie du sable, au bord de l'océan.", "Nouakchott n'était qu'un village avant d'être choisie comme capitale, à la fin des années 1950."),
("Mozambique", AF, ["Maputo"], [], "", "Mozambique, Maputo : même « m », même océan Indien.", "La ville s'appelait Lourenço Marques à l'époque portugaise."),
("Namibie", AF, ["Windhoek"], [], "", "Windhoek : le « coin du vent » (wind) au milieu du désert.", "On y entend encore l'allemand, souvenir de la colonisation."),
("Niger", AF, ["Niamey"], [], "", "Niger et Niamey commencent tous deux par « Ni ».", "Niamey est construite au bord du fleuve Niger."),
("Nigeria", AF, ["Abuja"], [], "", "Pas Lagos ! Au Nigeria, c'est Abuja, une capitale bâtie au centre du pays.", "Abuja a remplacé Lagos comme capitale en 1991."),
("Ouganda", AF, ["Kampala"], [], "", "En Ouganda, on fait « camp » à Kampala, près du grand lac.", "Kampala est près du lac Victoria, d'où sort le Nil blanc."),
("Rwanda", AF, ["Kigali"], [], "", "Rwanda : Kigali, au cœur des collines.", "Le Rwanda est surnommé le « pays des mille collines »."),
("Sao Tomé-et-Principe", AF, ["São Tomé"], ["Sao Tome", "Sao Tomé"], "", "La capitale porte le même nom que l'île et le pays : São Tomé.", "L'équateur passe sur un petit îlot au sud de l'archipel."),
("Sénégal", AF, ["Dakar"], [], "", "Dakar, comme le rallye Paris-Dakar.", "Dakar est à la pointe la plus à l'ouest de l'Afrique continentale."),
("Seychelles", AF, ["Victoria"], [], "", "Victoria, comme la reine : l'une des plus petites capitales du monde.", "Victoria est sur l'île de Mahé."),
("Sierra Leone", AF, ["Freetown"], [], "", "Freetown, la « ville libre ».", "Elle a été fondée en 1792 pour accueillir des esclaves libérés."),
("Somalie", AF, ["Mogadiscio"], ["Mogadishu", "Mogadicio"], "", "Mogadiscio, sur la côte de l'océan Indien : « mo-ga-dis-cio ».", "C'est l'une des plus anciennes villes portuaires de la côte est de l'Afrique."),
("Soudan", AF, ["Khartoum"], ["Khartum"], "Pendant la guerre commencée en 2023, le gouvernement s'est replié à Port-Soudan ; il est revenu à Khartoum en janvier 2026.",
 "Khartoum, là où les deux Nils se rejoignent.", "Le Nil blanc et le Nil bleu s'y rejoignent."),
("Soudan du Sud", AF, ["Djouba"], ["Juba", "Djuba"], "", "Le Soudan du Sud, le plus jeune pays : Djouba.", "Indépendant depuis 2011, le Soudan du Sud est le plus jeune pays du monde."),
("Tanzanie", AF, ["Dodoma"], [], "Dodoma est la capitale officielle ; Dar es Salaam reste la plus grande ville et le centre économique.",
 "En Tanzanie, on fait « dodo » à Dodoma.", "Le Kilimandjaro, plus haut sommet d'Afrique, est en Tanzanie."),
("Tchad", AF, ["N'Djaména"], ["Ndjamena", "N'Djamena", "Ndjaména"], "", "Au Tchad, N'Djaména, au bord du fleuve Chari.", "La ville s'appelait Fort-Lamy jusqu'en 1973."),
("Togo", AF, ["Lomé"], ["Lome"], "", "Togo, Lomé : deux noms courts de deux syllabes.", "Lomé est collée à la frontière du Ghana."),
("Tunisie", AF, ["Tunis"], [], "", "Tunisie sans la fin : Tunis.", "Les ruines de Carthage sont dans sa banlieue."),
("Zambie", AF, ["Lusaka"], [], "", "Lusaka, au cœur de la Zambie, le pays des chutes Victoria.", "Les chutes Victoria sont à la frontière entre la Zambie et le Zimbabwe."),
("Zimbabwe", AF, ["Harare"], [], "", "Harare : « ha-ra-re », trois syllabes qui chantent.", "La ville s'appelait Salisbury avant 1982."),

("Antigua-et-Barbuda", AM, ["Saint John's"], ["St John's", "St. John's", "Saint-Jean"], "", "Saint John's, comme la capitale de Terre-Neuve.", "Antigua compterait 365 plages, « une pour chaque jour de l'année »."),
("Argentine", AM, ["Buenos Aires"], [], "", "Buenos Aires, les « bons airs » du tango.", "Le tango est né à Buenos Aires et à Montevideo à la fin du XIXᵉ siècle."),
("Bahamas", AM, ["Nassau"], [], "", "Aux Bahamas, on nage à Nassau.", "Nassau est sur l'île de New Providence."),
("Barbade", AM, ["Bridgetown"], [], "", "Barbade : la ville du pont, Bridge-town.", "Son centre historique et sa garnison sont au patrimoine mondial."),
("Belize", AM, ["Belmopan"], [], "La ville de Belize, la plus grande, n'est plus la capitale.", "Belize, Belmopan : même « Bel ».", "Belmopan a été construite après qu'un ouragan a dévasté la ville de Belize en 1961."),
("Bolivie", AM, ["Sucre", "La Paz"], [], "Sucre est la capitale constitutionnelle ; La Paz est le siège du gouvernement.",
 "La Bolivie a du « sucre » et de la « paix » : Sucre et La Paz.", "La Paz est le siège de gouvernement le plus haut du monde, à environ 3 600 m."),
("Brésil", AM, ["Brasilia"], ["Brasília"], "", "Pas Rio ! Brésil, Brasilia.", "Inaugurée en 1960, Brasilia a la forme d'un avion vue du ciel."),
("Canada", AM, ["Ottawa"], [], "", "Ni Toronto ni Montréal : Ottawa, sur la rivière des Outaouais.", "En hiver, le canal Rideau devient une immense patinoire."),
("Chili", AM, ["Santiago"], ["Santiago du Chili", "Santiago de Chile"], "Le Congrès national siège à Valparaíso.", "Chili : Santiago, comme le saint des pèlerins.", "La cordillère des Andes se voit de presque partout dans la ville."),
("Colombie", AM, ["Bogota"], ["Bogotá"], "", "Colombie : Bogota, perchée dans les Andes.", "Bogota est à environ 2 600 m d'altitude."),
("Costa Rica", AM, ["San José"], ["San Jose"], "", "Costa Rica : San José, comme la ville de Californie.", "Le Costa Rica a aboli son armée en 1948."),
("Cuba", AM, ["La Havane"], ["Havane", "La Habana", "Habana", "Havana"], "", "Cuba, La Havane : les cigares « havanes ».", "Sa vieille ville est au patrimoine mondial de l'UNESCO."),
("Dominique", AM, ["Roseau"], [], "", "Dominique : Roseau, comme la plante au bord de la rivière.", "La Dominique est surnommée « l'île nature » des Caraïbes."),
("Équateur", AM, ["Quito"], [], "", "Quito, presque sur la ligne de l'équateur.", "Quito est l'une des capitales les plus proches de l'équateur, à environ 2 850 m d'altitude."),
("États-Unis", AM, ["Washington"], ["Washington D.C.", "Washington DC", "Washington D. C."], "", "Pas New York ! Washington, comme le premier président.", "La ville ne fait partie d'aucun État : c'est le district de Columbia."),
("Grenade", AM, ["Saint-Georges"], ["Saint George's", "St George's", "St. George's", "Saint Georges"], "", "Grenade : Saint-Georges, comme le chevalier au dragon.", "La Grenade est surnommée « l'île aux épices », célèbre pour sa muscade."),
("Guatemala", AM, ["Guatemala"], ["Ciudad de Guatemala", "Guatemala City"], "", "Facile : au Guatemala, la capitale est Guatemala (Ciudad de Guatemala).", "La ville est entourée de volcans."),
("Guyana", AM, ["Georgetown"], [], "", "Guyana : Georgetown, la ville de George, le roi anglais.", "C'est le seul pays anglophone d'Amérique du Sud."),
("Haïti", AM, ["Port-au-Prince"], ["Port au Prince"], "", "Haïti : Port-au-Prince, le port du prince.", "En 1804, Haïti est devenu la première république noire indépendante."),
("Honduras", AM, ["Tegucigalpa"], ["Tegus"], "", "Tegucigalpa, « Tegus » pour les intimes.", "La ville est bâtie dans une vallée entourée de montagnes."),
("Jamaïque", AM, ["Kingston"], [], "", "Jamaïque : Kingston, la ville du roi (king).", "Bob Marley a vécu à Kingston ; sa maison est devenue un musée."),
("Mexique", AM, ["Mexico"], ["Ciudad de México", "Mexico City"], "", "Mexique : Mexico, presque le même nom.", "La ville est bâtie sur Tenochtitlan, l'ancienne capitale aztèque."),
("Nicaragua", AM, ["Managua"], [], "", "Nicaragua, Managua : les deux finissent par « agua » (eau).", "Managua est au bord du lac Xolotlán."),
("Panama", AM, ["Panama"], ["Panama City", "Ciudad de Panamá", "Ciudad de Panama"], "", "Panama : la capitale s'appelle Panama, au bout du canal.", "La ville est à l'entrée du canal de Panama, côté Pacifique."),
("Paraguay", AM, ["Asuncion"], ["Asunción", "Assomption"], "", "Paraguay : Asunción, l'« Assomption ».", "Fondée en 1537, c'est l'une des plus anciennes villes d'Amérique du Sud."),
("Pérou", AM, ["Lima"], [], "", "Pérou : Lima, comme les haricots de Lima.", "Lima a été fondée par Francisco Pizarro en 1535."),
("République dominicaine", AM, ["Saint-Domingue"], ["Santo Domingo", "Saint Domingue"], "", "République dominicaine, Saint-Domingue : même racine « domin ».", "C'est la plus ancienne ville d'origine européenne encore habitée des Amériques."),
("Saint-Kitts-et-Nevis", AM, ["Basseterre"], ["Basse-Terre", "Basse Terre"], "", "Saint-Kitts : Basseterre, la « terre basse ».", "C'est le plus petit pays des Amériques."),
("Sainte-Lucie", AM, ["Castries"], [], "", "Sainte-Lucie : Castries, comme le maréchal de Castries.", "Ses deux pics volcaniques, les Pitons, sont au patrimoine mondial."),
("Saint-Vincent-et-les-Grenadines", AM, ["Kingstown"], [], "", "Saint-Vincent : Kingstown (et non Kingston), avec un « w ».", "Des scènes de « Pirates des Caraïbes » y ont été tournées."),
("Salvador", AM, ["San Salvador"], [], "", "Salvador : San Salvador, le même nom avec un saint devant.", "C'est le plus petit pays d'Amérique centrale."),
("Suriname", AM, ["Paramaribo"], [], "", "Suriname : Paramaribo, un nom qui sonne comme un oiseau tropical.", "On y parle néerlandais : c'est une ancienne colonie des Pays-Bas."),
("Trinité-et-Tobago", AM, ["Port-d'Espagne"], ["Port of Spain", "Port-of-Spain", "Port d'Espagne"], "", "Trinité : Port-d'Espagne, souvenir des Espagnols.", "Le pays est le berceau du steelpan, un instrument fait de barils de pétrole."),
("Uruguay", AM, ["Montevideo"], ["Montévidéo"], "", "Uruguay : Montevideo, « je vois une montagne ».", "Elle a accueilli la première Coupe du monde de soccer, en 1930."),
("Venezuela", AM, ["Caracas"], [], "", "Caracas : « Cara-cas », deux fois presque le même son.", "Simón Bolívar, le libérateur, est né à Caracas."),

("Albanie", EU, ["Tirana"], ["Tirane"], "", "Albanie : Tirana, qui « tire » vers l'Adriatique.", "Le centre-ville est connu pour ses immeubles peints de couleurs vives."),
("Allemagne", EU, ["Berlin"], [], "", "Allemagne : Berlin, la ville du mur.", "Le mur de Berlin est tombé en 1989."),
("Andorre", EU, ["Andorre-la-Vieille"], ["Andorra la Vella", "Andorre la Vieille"], "", "Andorre : Andorre-la-Vieille, l'Andorre qui a de l'âge.", "C'est la capitale la plus haute d'Europe, à environ 1 000 m."),
("Autriche", EU, ["Vienne"], ["Wien", "Vienna"], "", "Autriche : Vienne, la valse viennoise.", "Mozart, Beethoven et Strauss y ont vécu."),
("Belgique", EU, ["Bruxelles"], ["Brussels", "Brussel"], "", "Belgique : Bruxelles, comme les choux de Bruxelles.", "Elle accueille le siège de l'Union européenne et celui de l'OTAN."),
("Biélorussie", EU, ["Minsk"], [], "", "Biélorussie : Minsk, court et net.", "La ville a été presque entièrement reconstruite après la Seconde Guerre mondiale."),
("Bosnie-Herzégovine", EU, ["Sarajevo"], [], "", "Bosnie : Sarajevo, la ville des Jeux olympiques d'hiver de 1984.", "L'assassinat de l'archiduc François-Ferdinand, en 1914, y a déclenché la Première Guerre mondiale."),
("Bulgarie", EU, ["Sofia"], [], "", "Bulgarie : Sofia, un prénom de femme.", "La ville est au pied du mont Vitocha."),
("Chypre", EU, ["Nicosie"], ["Nicosia", "Lefkosia"], "", "Chypre : Nicosie, la ville coupée en deux.", "C'est la dernière capitale divisée d'Europe."),
("Croatie", EU, ["Zagreb"], [], "", "Croatie : Zagreb, de Z à B.", "Zagreb a un musée original : le musée des relations brisées."),
("Danemark", EU, ["Copenhague"], ["Copenhagen", "København"], "", "Danemark : Copenhague, la ville de la Petite Sirène.", "La statue de la Petite Sirène, d'après le conte d'Andersen, est dans son port."),
("Espagne", EU, ["Madrid"], [], "", "Espagne : Madrid, au milieu du pays.", "Madrid est presque au centre géographique de l'Espagne."),
("Estonie", EU, ["Tallinn"], ["Tallin"], "", "Estonie : Tallinn, avec deux « l » et deux « n ».", "Sa vieille ville médiévale est l'une des mieux conservées d'Europe."),
("Finlande", EU, ["Helsinki"], [], "", "Finlande : Helsinki, au bord de la mer Baltique.", "Elle a accueilli les Jeux olympiques d'été de 1952."),
("France", EU, ["Paris"], [], "", "France : Paris, la tour Eiffel.", "La tour Eiffel a été construite pour l'Exposition universelle de 1889."),
("Grèce", EU, ["Athènes"], ["Athenes", "Athina", "Athens"], "", "Grèce : Athènes, la ville de la déesse Athéna.", "L'Acropole et le Parthénon dominent la ville."),
("Hongrie", EU, ["Budapest"], [], "", "Hongrie : Buda + Pest, deux villes réunies par le Danube.", "Buda et Pest, sur les deux rives du Danube, ont fusionné en 1873."),
("Irlande", EU, ["Dublin"], [], "", "Irlande : Dublin, la ville de la Guinness.", "La bière Guinness y est brassée depuis 1759."),
("Islande", EU, ["Reykjavik"], ["Reykjavík"], "", "Islande : Reykjavik, la « baie des fumées ».", "C'est la capitale d'un pays souverain la plus au nord du monde."),
("Italie", EU, ["Rome"], ["Roma"], "", "Italie : tous les chemins mènent à Rome.", "Le Vatican, un pays à part entière, est enclavé dans Rome."),
("Lettonie", EU, ["Riga"], [], "", "Lettonie : Riga, la grande ville de la Baltique.", "Riga est la plus grande ville des pays baltes."),
("Liechtenstein", EU, ["Vaduz"], [], "", "Liechtenstein : Vaduz, une capitale sans aéroport ni armée.", "Le Liechtenstein n'a pas d'armée."),
("Lituanie", EU, ["Vilnius"], [], "", "Lituanie : Vilnius, une « ville » en « nius ».", "Sa vieille ville baroque est au patrimoine mondial."),
("Luxembourg", EU, ["Luxembourg"], [], "", "Facile : au Luxembourg, la capitale est Luxembourg.", "Elle accueille la Cour de justice de l'Union européenne."),
("Macédoine du Nord", EU, ["Skopje"], ["Skopie"], "", "Macédoine du Nord : Skopje, la ville natale de Mère Teresa.", "Mère Teresa est née à Skopje en 1910."),
("Malte", EU, ["La Valette"], ["Valette", "Valletta"], "", "Malte : La Valette, la ville des chevaliers.", "Elle a été construite par les chevaliers de l'ordre de Malte, au XVIᵉ siècle."),
("Moldavie", EU, ["Chișinău"], ["Chisinau", "Chişinău", "Kichinev", "Kishinev"], "", "Moldavie : Chișinău se dit « Ki-chi-nau ».", "La Moldavie est connue pour ses immenses caves à vin souterraines."),
("Monaco", EU, ["Monaco"], [], "", "Facile : à Monaco, la capitale est Monaco.", "Monaco est le deuxième plus petit pays du monde, après le Vatican."),
("Monténégro", EU, ["Podgorica"], [], "Cetinje, l'ancienne capitale royale, garde le titre de « vieille capitale ».", "Monténégro : Podgorica, « sous la petite montagne ».", "Le pays doit son nom à ses montagnes sombres : « monte negro », la montagne noire."),
("Norvège", EU, ["Oslo"], [], "", "Norvège : Oslo, court comme un fjord.", "Le prix Nobel de la paix y est remis chaque année."),
("Pays-Bas", EU, ["Amsterdam", "La Haye"], ["Den Haag", "The Hague"], "Amsterdam est la capitale ; le gouvernement et le Parlement siègent à La Haye.",
 "Pays-Bas : Amsterdam, la ville des canaux (et La Haye pour le gouvernement).", "Amsterdam compte plus de 100 km de canaux."),
("Pologne", EU, ["Varsovie"], ["Warszawa", "Warsaw"], "", "Pologne : Varsovie, la ville de Chopin.", "Chopin a grandi à Varsovie ; son cœur y est conservé dans une église."),
("Portugal", EU, ["Lisbonne"], ["Lisboa", "Lisbon"], "", "Portugal : Lisbonne, la ville du fado.", "Un grand tremblement de terre l'a détruite en 1755."),
("Tchéquie", EU, ["Prague"], ["Praha"], "", "Tchéquie : Prague, la ville aux cent clochers.", "Le pont Charles enjambe la Vltava depuis le XIVᵉ siècle."),
("Roumanie", EU, ["Bucarest"], ["București", "Bucuresti", "Bucharest"], "", "Roumanie : Bucarest, le « petit Paris » de l'Est.", "Son Palais du Parlement est l'un des plus grands bâtiments du monde."),
("Royaume-Uni", EU, ["Londres"], ["London"], "", "Royaume-Uni : Londres, la ville de Big Ben.", "Big Ben est le nom de la grosse cloche de la tour de Westminster."),
("Russie", EU, ["Moscou"], ["Moskva", "Moscow"], "", "Russie : Moscou, le Kremlin.", "La place Rouge et le Kremlin sont au cœur de Moscou."),
("Saint-Marin", EU, ["Saint-Marin"], ["San Marino", "Saint Marin"], "", "Facile : Saint-Marin a pour capitale Saint-Marin.", "C'est l'une des plus anciennes républiques du monde : fondée, selon la tradition, en 301."),
("Serbie", EU, ["Belgrade"], ["Beograd"], "", "Serbie : Belgrade, la « ville blanche ».", "Elle est construite là où la Save se jette dans le Danube."),
("Slovaquie", EU, ["Bratislava"], [], "", "Slovaquie : Bratislava, voisine de Vienne.", "C'est la seule capitale qui touche deux autres pays : l'Autriche et la Hongrie."),
("Slovénie", EU, ["Ljubljana"], ["Lubljana"], "", "Slovénie : Ljubljana, la ville du dragon.", "Le dragon est le symbole de la ville."),
("Suède", EU, ["Stockholm"], [], "", "Suède : Stockholm, la ville des îles.", "La ville est construite sur 14 îles."),
("Suisse", EU, ["Berne"], ["Bern"], "Berne est officiellement la « ville fédérale ».", "Ni Genève ni Zurich : Berne, la ville de l'ours.", "L'ours est l'emblème de Berne ; des ours y vivent dans un parc au bord de l'Aar."),
("Ukraine", EU, ["Kyiv"], ["Kiev", "Kyïv", "Kiyv"], "", "Ukraine : Kyiv (Kiev), sur le Dniepr.", "La ville est traversée par le Dniepr."),
("Vatican", EU, ["Cité du Vatican"], ["Vatican", "Città del Vaticano"], "", "Au Vatican, la capitale est… le Vatican lui-même.", "C'est le plus petit pays du monde : moins d'un demi-kilomètre carré."),

("Afghanistan", AS, ["Kaboul"], ["Kabul"], "", "Afghanistan : Kaboul, entre les montagnes de l'Hindou Kouch.", "La ville est à environ 1 800 m d'altitude."),
("Arabie saoudite", AS, ["Riyad"], ["Riyadh", "Ryad"], "", "Arabie saoudite : Riyad, et non La Mecque.", "Riyad veut dire « les jardins » en arabe."),
("Arménie", AS, ["Erevan"], ["Yerevan", "Érevan"], "", "Arménie : Erevan, face au mont Ararat.", "Le mont Ararat se voit de la ville, de l'autre côté de la frontière turque."),
("Azerbaïdjan", AS, ["Bakou"], ["Baku"], "", "Azerbaïdjan : Bakou, la ville du pétrole et du vent.", "Bakou, au bord de la mer Caspienne, est sous le niveau de la mer."),
("Bahreïn", AS, ["Manama"], [], "", "Bahreïn : Manama, « le lieu du repos ».", "Bahreïn est un archipel relié à l'Arabie saoudite par un long pont."),
("Bangladesh", AS, ["Dacca"], ["Dhaka"], "", "Bangladesh : Dacca (Dhaka), la ville des pousse-pousse.", "Dacca est surnommée la « capitale mondiale du rickshaw »."),
("Bhoutan", AS, ["Thimphou"], ["Thimphu"], "", "Bhoutan : Thimphou, la capitale sans feux de circulation.", "Il n'y a pas de feux de circulation : des policiers dirigent la circulation à la main."),
("Birmanie (Myanmar)", AS, ["Naypyidaw"], ["Naypyitaw", "Nay Pyi Taw"], "Naypyidaw a remplacé Rangoun comme capitale en 2005.",
 "Birmanie : Naypyidaw, la « demeure des rois », bâtie de toutes pièces.", "La ville est connue pour ses autoroutes immenses et presque vides."),
("Brunei", AS, ["Bandar Seri Begawan"], [], "", "Brunei : Bandar Seri Begawan, un long nom pour un petit pays.", "On y trouve un grand village sur pilotis, Kampong Ayer."),
("Cambodge", AS, ["Phnom Penh"], ["Phnom-Penh"], "", "Cambodge : Phnom Penh, la « colline de grand-mère Penh ».", "La ville est là où le Mékong rejoint le Tonlé Sap."),
("Chine", AS, ["Pékin"], ["Beijing", "Pekin"], "", "Chine : Pékin (Beijing), la Cité interdite.", "Pékin a accueilli les Jeux olympiques d'été en 2008 et ceux d'hiver en 2022."),
("Corée du Nord", AS, ["Pyongyang"], ["Pyeongyang"], "", "Pyongyang au nord, Séoul au sud.", "La ville est traversée par le fleuve Taedong."),
("Corée du Sud", AS, ["Séoul"], ["Seoul"], "", "Corée du Sud : Séoul, la ville de la K-pop.", "Près de la moitié des Sud-Coréens vivent dans la région de Séoul."),
("Émirats arabes unis", AS, ["Abou Dabi"], ["Abu Dhabi", "Abou Dhabi", "Abu Dabi"], "", "Émirats : pas Dubaï ! Abou Dabi.", "La grande mosquée Cheikh-Zayed est l'une des plus grandes du monde."),
("Géorgie", AS, ["Tbilissi"], ["Tbilisi"], "", "Géorgie : Tbilissi, la ville des sources chaudes.", "Son nom vient d'un mot géorgien qui veut dire « chaud », à cause de ses sources."),
("Inde", AS, ["New Delhi"], ["Delhi", "Nouvelle-Delhi", "New-Delhi"], "", "Inde : New Delhi, et non Bombay.", "New Delhi a été construite par les Britanniques et inaugurée en 1931."),
("Indonésie", AS, ["Jakarta", "Nusantara"], ["Djakarta"], "Jakarta est la capitale ; le déménagement vers Nusantara, sur l'île de Bornéo, est en cours.",
 "Indonésie : Jakarta, sur l'île de Java.", "Jakarta s'enfonce de plusieurs centimètres par année : c'est une des raisons du projet de nouvelle capitale."),
("Irak", AS, ["Bagdad"], ["Baghdad"], "", "Irak : Bagdad, la ville des Mille et Une Nuits.", "La ville est traversée par le Tigre."),
("Iran", AS, ["Téhéran"], ["Teheran", "Tehran"], "", "Iran : Téhéran, au pied des montagnes de l'Elbourz.", "Par temps clair, on voit de la ville le mont Damavand, le plus haut sommet du pays."),
("Israël", AS, ["Jérusalem", "Tel-Aviv"], ["Jerusalem", "Tel Aviv"], "Israël a proclamé Jérusalem capitale ; ce statut est contesté, et la plupart des ambassades sont à Tel-Aviv.",
 "Israël : Jérusalem, la ville sainte de trois religions.", "La vieille ville réunit le mur des Lamentations, le Saint-Sépulcre et le dôme du Rocher."),
("Japon", AS, ["Tokyo"], ["Tōkyō"], "", "Japon : Tokyo, l'anagramme de Kyoto, l'ancienne capitale.", "Tokyo veut dire « capitale de l'Est »."),
("Jordanie", AS, ["Amman"], [], "", "Jordanie : Amman, avec deux « m ».", "Dans l'Antiquité, la ville s'appelait Philadelphie."),
("Kazakhstan", AS, ["Astana"], ["Nour-Soultan", "Nur-Sultan"], "", "Kazakhstan : Astana, un nom qui veut dire « capitale ».", "La ville s'est appelée Nour-Soultan de 2019 à 2022."),
("Kirghizistan", AS, ["Bichkek"], ["Bishkek"], "", "Kirghizistan : Bichkek, au pied des montagnes.", "Son nom viendrait d'une baratte servant à faire le koumis, le lait de jument fermenté."),
("Koweït", AS, ["Koweït"], ["Koweit", "Koweït City", "Kuwait", "Kuwait City"], "", "Facile : au Koweït, la capitale s'appelle Koweït.", "Ses tours d'eau en forme de bulbes sont le symbole de la ville."),
("Laos", AS, ["Vientiane"], ["Viangchan"], "", "Laos : Vientiane, la ville du bois de santal.", "La ville est au bord du Mékong, face à la Thaïlande."),
("Liban", AS, ["Beyrouth"], ["Beirut"], "", "Liban : Beyrouth, au bord de la Méditerranée.", "On l'a longtemps surnommée le « Paris du Moyen-Orient »."),
("Malaisie", AS, ["Kuala Lumpur", "Putrajaya"], ["KL", "Kuala-Lumpur"], "Kuala Lumpur est la capitale officielle ; le gouvernement siège à Putrajaya.",
 "Malaisie : Kuala Lumpur, « KL », la ville des tours jumelles.", "Les tours Petronas ont été les plus hautes du monde de 1998 à 2004."),
("Maldives", AS, ["Malé"], ["Male"], "", "Maldives : Malé, presque le même début.", "Les Maldives sont le pays le plus plat du monde."),
("Mongolie", AS, ["Oulan-Bator"], ["Oulan Bator", "Ulaanbaatar", "Ulan Bator"], "", "Mongolie : Oulan-Bator, le « héros rouge ».", "C'est la capitale la plus froide du monde, en moyenne sur l'année."),
("Népal", AS, ["Katmandou"], ["Kathmandu", "Katmandu"], "", "Népal : Katmandou, au pied de l'Himalaya.", "La vallée de Katmandou compte sept sites au patrimoine mondial."),
("Oman", AS, ["Mascate"], ["Muscat"], "", "Oman : Mascate, comme le raisin muscat.", "La ville est entourée de montagnes rocheuses et de vieux forts portugais."),
("Ouzbékistan", AS, ["Tachkent"], ["Tashkent", "Toshkent"], "", "Ouzbékistan : Tachkent, une étape de la route de la soie.", "Son nom veut dire « ville de pierre »."),
("Pakistan", AS, ["Islamabad"], [], "", "Pakistan : Islamabad, et non Karachi.", "Islamabad est une ville nouvelle, construite dans les années 1960."),
("Palestine", AS, ["Jérusalem-Est", "Ramallah"], ["Jérusalem Est", "Jerusalem-Est", "Jérusalem"], "La Palestine revendique Jérusalem-Est comme capitale ; l'Autorité palestinienne siège à Ramallah.",
 "Palestine : Ramallah pour l'administration, Jérusalem-Est revendiquée.", "La Palestine est un État observateur aux Nations unies depuis 2012."),
("Philippines", AS, ["Manille"], ["Manila"], "", "Philippines : Manille, comme le papier et le chanvre de Manille.", "C'est l'une des villes les plus densément peuplées du monde."),
("Qatar", AS, ["Doha"], [], "", "Qatar : Doha, quatre lettres pour un petit pays.", "Le Qatar a accueilli la Coupe du monde de soccer en 2022."),
("Singapour", AS, ["Singapour"], ["Singapore"], "", "Singapour, la « ville du lion » : le pays entier est une ville.", "Son symbole, le Merlion, est moitié lion, moitié poisson."),
("Sri Lanka", AS, ["Sri Jayawardenepura Kotte", "Colombo"], ["Kotte", "Sri Jayawardenapura Kotte"], "Sri Jayawardenepura Kotte est la capitale officielle (Parlement) ; Colombo, la plus grande ville, accueille beaucoup d'institutions.",
 "Sri Lanka : Colombo, comme l'inspecteur, et Kotte pour le Parlement.", "Le Sri Lanka, l'ancienne Ceylan, est célèbre pour son thé."),
("Syrie", AS, ["Damas"], ["Damascus"], "", "Syrie : Damas, comme le tissu damassé.", "Damas est l'une des plus anciennes villes habitées sans interruption au monde."),
("Tadjikistan", AS, ["Douchanbé"], ["Dushanbe", "Douchanbe"], "", "Tadjikistan : Douchanbé, la ville du lundi.", "Son nom veut dire « lundi », le jour du marché du village d'origine."),
("Thaïlande", AS, ["Bangkok"], ["Krung Thep"], "", "Thaïlande : Bangkok, la ville des marchés flottants.", "Son nom officiel en thaï est l'un des plus longs noms de ville au monde."),
("Timor oriental", AS, ["Dili"], ["Díli"], "", "Timor oriental : Dili, quatre lettres au bord de la mer.", "Le Timor oriental est devenu indépendant en 2002."),
("Turkménistan", AS, ["Achgabat"], ["Ashgabat", "Achkhabad", "Ashkhabad"], "", "Turkménistan : Achgabat, la ville de marbre blanc.", "Elle détient un record mondial pour le nombre de bâtiments couverts de marbre blanc."),
("Turquie", AS, ["Ankara"], [], "", "Pas Istanbul ! Ankara, au centre du pays.", "Atatürk en a fait la capitale en 1923, à la place d'Istanbul."),
("Viêt Nam", AS, ["Hanoï"], ["Hanoi", "Ha Noi", "Hà Nội"], "", "Viêt Nam : Hanoï au nord, Hô-Chi-Minh-Ville au sud.", "Son nom veut dire « en deçà du fleuve », le fleuve Rouge."),
("Yémen", AS, ["Sanaa", "Aden"], ["Sana'a", "Sana"], "Sanaa est la capitale ; le gouvernement reconnu siège provisoirement à Aden.",
 "Yémen : Sanaa, la ville aux maisons de pain d'épices.", "Sa vieille ville aux maisons-tours décorées est au patrimoine mondial."),

("Australie", OC, ["Canberra"], [], "", "Ni Sydney ni Melbourne : Canberra, le compromis.", "Canberra a été construite pour départager Sydney et Melbourne."),
("Fidji", OC, ["Suva"], [], "", "Fidji : Suva, la grande ville du Pacifique Sud.", "L'archipel compte plus de 300 îles."),
("Kiribati", OC, ["Tarawa-Sud"], ["Tarawa", "Tarawa Sud", "South Tarawa", "Bairiki"], "", "Kiribati : Tarawa, un atoll en forme de triangle.", "Kiribati est le premier pays à fêter le Nouvel An chaque année."),
("Îles Marshall", OC, ["Majuro"], [], "", "Îles Marshall : Majuro, un atoll.", "Majuro est un atoll : un anneau de corail autour d'un lagon."),
("Micronésie", OC, ["Palikir"], [], "", "Micronésie : Palikir, sur l'île de Pohnpei.", "Le pays compte plus de 600 îles, réparties en quatre États."),
("Nauru", OC, ["Yaren"], [], "Nauru n'a pas de capitale officielle ; le gouvernement siège à Yaren.", "Nauru : Yaren, « y a rien »… pas même de capitale officielle !", "Nauru est la plus petite république du monde."),
("Nouvelle-Zélande", OC, ["Wellington"], [], "", "Pas Auckland ! Wellington, comme le duc (et les bottes).", "C'est la capitale d'un pays souverain la plus au sud du monde."),
("Palaos", OC, ["Ngerulmud"], ["Melekeok"], "", "Palaos : Ngerulmud, l'une des plus petites capitales du monde.", "Ngerulmud a remplacé Koror comme capitale en 2006."),
("Papouasie-Nouvelle-Guinée", OC, ["Port Moresby"], ["Port-Moresby"], "", "Papouasie : Port Moresby, le port de l'explorateur Moresby.", "On parle plus de 800 langues dans le pays."),
("Samoa", OC, ["Apia"], [], "", "Samoa : Apia, quatre lettres.", "Robert Louis Stevenson, l'auteur de « L'Île au trésor », y a vécu et y est enterré."),
("Îles Salomon", OC, ["Honiara"], [], "", "Îles Salomon : Honiara, sur l'île de Guadalcanal.", "Guadalcanal a été le théâtre d'une grande bataille de la Seconde Guerre mondiale."),
("Tonga", OC, ["Nukuʻalofa"], ["Nuku'alofa", "Nukualofa", "Nuku alofa"], "", "Tonga : Nukuʻalofa, le « séjour de l'amour ».", "Les Tonga sont le dernier royaume de Polynésie."),
("Tuvalu", OC, ["Funafuti"], [], "", "Tuvalu : Funafuti, du « fun » sur un atoll.", "Le pays tire des revenus de son nom de domaine Internet, « .tv »."),
("Vanuatu", OC, ["Port-Vila"], ["Port Vila"], "", "Vanuatu : Port-Vila, le port des villas.", "Le pays a trois langues officielles : le bichelamar, l'anglais et le français."),
]

# Grandes villes qui ne sont pas la capitale : leurres des choix multiples (1 ou 2 par question quand le pays en a).
VILLES = {
"Afrique du Sud": ["Johannesburg", "Durban"], "Algérie": ["Oran", "Constantine"], "Angola": ["Huambo", "Lobito"], "Bénin": ["Parakou", "Abomey"],
"Botswana": ["Francistown", "Maun"], "Burkina Faso": ["Bobo-Dioulasso", "Koudougou"], "Burundi": ["Ngozi", "Rumonge"], "Cap-Vert": ["Mindelo", "Espargos"],
"Cameroun": ["Douala", "Garoua"], "Centrafrique": ["Bimbo", "Berbérati"], "Comores": ["Mutsamudu", "Fomboni"], "Congo": ["Pointe-Noire", "Dolisie"],
"République démocratique du Congo": ["Lubumbashi", "Goma"], "Côte d'Ivoire": ["Bouaké", "San-Pédro"], "Djibouti": ["Ali Sabieh", "Tadjourah"],
"Égypte": ["Alexandrie", "Gizeh"], "Érythrée": ["Keren", "Massaoua"], "Eswatini": ["Manzini"], "Éthiopie": ["Dire Dawa", "Gondar"],
"Gabon": ["Port-Gentil", "Franceville"], "Gambie": ["Serekunda", "Brikama"], "Ghana": ["Kumasi", "Tamale"], "Guinée": ["Kankan", "Nzérékoré"],
"Guinée-Bissau": ["Bafatá", "Gabú"], "Guinée équatoriale": ["Bata", "Ebebiyin"], "Kenya": ["Mombasa", "Kisumu"], "Lesotho": ["Teyateyaneng", "Mafeteng"],
"Liberia": ["Gbarnga", "Buchanan"], "Libye": ["Benghazi", "Misrata"], "Madagascar": ["Toamasina", "Mahajanga"], "Malawi": ["Blantyre", "Mzuzu"],
"Mali": ["Sikasso", "Tombouctou"], "Maroc": ["Casablanca", "Marrakech"], "Maurice": ["Curepipe", "Vacoas"], "Mauritanie": ["Nouadhibou", "Kiffa"],
"Mozambique": ["Beira", "Nampula"], "Namibie": ["Walvis Bay", "Swakopmund"], "Niger": ["Zinder", "Agadez"], "Nigeria": ["Lagos", "Kano"],
"Ouganda": ["Gulu", "Entebbe"], "Rwanda": ["Butare", "Gisenyi"], "Sao Tomé-et-Principe": ["Santo António", "Neves"], "Sénégal": ["Touba", "Saint-Louis"],
"Sierra Leone": ["Bo", "Kenema"], "Somalie": ["Hargeisa", "Kismaayo"], "Soudan": ["Omdurman", "Kassala"], "Soudan du Sud": ["Wau", "Malakal"],
"Tanzanie": ["Dar es Salaam", "Arusha"], "Tchad": ["Moundou", "Abéché"], "Togo": ["Sokodé", "Kara"], "Tunisie": ["Sfax", "Sousse"],
"Zambie": ["Ndola", "Kitwe"], "Zimbabwe": ["Bulawayo", "Mutare"],
"Argentine": ["Córdoba", "Rosario"], "Bahamas": ["Freeport"], "Barbade": ["Speightstown"], "Belize": ["Belize City"], "Bolivie": ["Santa Cruz", "Cochabamba"],
"Brésil": ["São Paulo", "Rio de Janeiro"], "Canada": ["Toronto", "Montréal"], "Chili": ["Valparaíso", "Concepción"], "Colombie": ["Medellín", "Cali"],
"Costa Rica": ["Limón", "Alajuela"], "Cuba": ["Santiago de Cuba", "Camagüey"], "Dominique": ["Portsmouth"], "Équateur": ["Guayaquil", "Cuenca"],
"États-Unis": ["New York", "Los Angeles"], "Guatemala": ["Quetzaltenango", "Antigua Guatemala"], "Guyana": ["Linden", "New Amsterdam"],
"Haïti": ["Cap-Haïtien", "Gonaïves"], "Honduras": ["San Pedro Sula", "La Ceiba"], "Jamaïque": ["Montego Bay", "Spanish Town"], "Mexique": ["Guadalajara", "Monterrey"],
"Nicaragua": ["León", "Granada"], "Panama": ["Colón", "David"], "Paraguay": ["Ciudad del Este", "Encarnación"], "Pérou": ["Arequipa", "Cuzco"],
"République dominicaine": ["Santiago de los Caballeros", "Puerto Plata"], "Saint-Kitts-et-Nevis": ["Charlestown"], "Sainte-Lucie": ["Vieux-Fort", "Soufrière"],
"Salvador": ["Santa Ana", "San Miguel"], "Suriname": ["Nieuw Nickerie"], "Trinité-et-Tobago": ["San Fernando", "Chaguanas"], "Uruguay": ["Salto", "Punta del Este"],
"Venezuela": ["Maracaibo", "Valencia"],
"Albanie": ["Durrës", "Shkodër"], "Allemagne": ["Munich", "Hambourg"], "Andorre": ["Escaldes-Engordany"], "Autriche": ["Salzbourg", "Graz"], "Belgique": ["Anvers", "Liège"],
"Biélorussie": ["Gomel", "Brest"], "Bosnie-Herzégovine": ["Mostar", "Banja Luka"], "Bulgarie": ["Plovdiv", "Varna"], "Chypre": ["Limassol", "Larnaca"],
"Croatie": ["Split", "Dubrovnik"], "Danemark": ["Aarhus", "Odense"], "Espagne": ["Barcelone", "Séville"], "Estonie": ["Tartu", "Pärnu"], "Finlande": ["Tampere", "Turku"],
"France": ["Lyon", "Marseille"], "Grèce": ["Thessalonique", "Patras"], "Hongrie": ["Debrecen", "Szeged"], "Irlande": ["Cork", "Galway"], "Islande": ["Akureyri"],
"Italie": ["Milan", "Naples"], "Lettonie": ["Daugavpils", "Liepāja"], "Liechtenstein": ["Schaan"], "Lituanie": ["Kaunas", "Klaipėda"], "Luxembourg": ["Esch-sur-Alzette"],
"Macédoine du Nord": ["Bitola", "Ohrid"], "Malte": ["Birkirkara", "Mdina"], "Moldavie": ["Bălți", "Tiraspol"], "Monaco": ["Monte-Carlo"], "Monténégro": ["Nikšić", "Kotor"],
"Norvège": ["Bergen", "Trondheim"], "Pays-Bas": ["Rotterdam", "Utrecht"], "Pologne": ["Cracovie", "Gdańsk"], "Portugal": ["Porto", "Coimbra"], "Tchéquie": ["Brno", "Ostrava"],
"Roumanie": ["Cluj-Napoca", "Timișoara"], "Royaume-Uni": ["Manchester", "Birmingham"], "Russie": ["Saint-Pétersbourg", "Novossibirsk"], "Saint-Marin": ["Serravalle", "Borgo Maggiore"],
"Serbie": ["Novi Sad", "Niš"], "Slovaquie": ["Košice", "Žilina"], "Slovénie": ["Maribor", "Celje"], "Suède": ["Göteborg", "Malmö"], "Suisse": ["Zurich", "Genève"],
"Ukraine": ["Kharkiv", "Odessa"],
"Afghanistan": ["Kandahar", "Hérat"], "Arabie saoudite": ["Djeddah", "La Mecque"], "Arménie": ["Gyumri", "Vanadzor"], "Azerbaïdjan": ["Gandja", "Soumgaït"],
"Bahreïn": ["Muharraq", "Riffa"], "Bangladesh": ["Chittagong", "Khulna"], "Bhoutan": ["Paro", "Phuntsholing"], "Birmanie (Myanmar)": ["Rangoun", "Mandalay"],
"Brunei": ["Kuala Belait", "Seria"], "Cambodge": ["Siem Reap", "Battambang"], "Chine": ["Shanghai", "Canton"], "Corée du Nord": ["Hamhung", "Chongjin"],
"Corée du Sud": ["Busan", "Incheon"], "Émirats arabes unis": ["Dubaï", "Charjah"], "Géorgie": ["Batoumi", "Koutaïssi"], "Inde": ["Bombay", "Calcutta"],
"Indonésie": ["Surabaya", "Bandung"], "Irak": ["Bassora", "Mossoul"], "Iran": ["Ispahan", "Mashhad"], "Israël": ["Haïfa", "Eilat"], "Japon": ["Osaka", "Kyoto"],
"Jordanie": ["Zarqa", "Aqaba"], "Kazakhstan": ["Almaty", "Chymkent"], "Kirghizistan": ["Och", "Karakol"], "Koweït": ["Jahra", "Ahmadi"], "Laos": ["Luang Prabang", "Savannakhet"],
"Liban": ["Saïda", "Byblos"], "Malaisie": ["George Town", "Johor Bahru"], "Maldives": ["Addu", "Fuvahmulah"], "Mongolie": ["Erdenet", "Darkhan"], "Népal": ["Pokhara", "Lalitpur"],
"Oman": ["Salalah", "Sohar"], "Ouzbékistan": ["Samarcande", "Boukhara"], "Pakistan": ["Karachi", "Lahore"], "Palestine": ["Gaza", "Hébron"], "Philippines": ["Cebu", "Davao"],
"Qatar": ["Al Rayyan", "Al Wakrah"], "Sri Lanka": ["Kandy", "Galle"], "Syrie": ["Alep", "Homs"], "Tadjikistan": ["Khodjent", "Koulob"], "Thaïlande": ["Chiang Mai", "Phuket"],
"Timor oriental": ["Baucau"], "Turkménistan": ["Türkmenabat", "Mary"], "Turquie": ["Istanbul", "Izmir"], "Viêt Nam": ["Hô-Chi-Minh-Ville", "Da Nang"], "Yémen": ["Taëz", "Hodeïda"],
"Australie": ["Sydney", "Melbourne"], "Fidji": ["Nadi", "Lautoka"], "Kiribati": ["Kiritimati"], "Îles Marshall": ["Ebeye"], "Micronésie": ["Kolonia", "Weno"],
"Nouvelle-Zélande": ["Auckland", "Christchurch"], "Palaos": ["Koror", "Airai"], "Papouasie-Nouvelle-Guinée": ["Lae", "Mount Hagen"], "Îles Salomon": ["Gizo", "Auki"],
"Tonga": ["Neiafu"], "Vanuatu": ["Luganville"],
}

# Leurres toujours proposés en choix multiples pour la capitale de ce pays (quiz des capitales, drapeaux et capitales, duel).
TOUJOURS = {"Canada": ["Verchères"]}

if __name__ == "__main__":
    assert len(P) == 195, len(P)
    noms = [p[0] for p in P]; assert len(set(noms)) == 195, "doublon"
    from collections import Counter
    print(Counter(p[1] for p in P))
    inconnus = set(VILLES) - set(noms); assert not inconnus, inconnus
    toutes = {x for p in P for x in p[2] + p[3]}
    for n, l in VILLES.items():
        for v in l: assert v not in toutes, (n, v, "est une capitale acceptée")
    assert set(TOUJOURS) <= set(noms), set(TOUJOURS) - set(noms)
    for n, l in TOUJOURS.items():
        for v in l: assert v not in toutes, (n, v, "est une capitale acceptée")
    sans = [n for n in noms if not VILLES.get(n)]; print("pays sans grande ville autre que la capitale :", ", ".join(sans))
    # Truc mnémotechnique et fiche du pays (après la réponse) : fiches/<continent>.py (truc, langues, religion, indépendance,
    # reconnu pour) + population de la Banque mondiale (infos.json, clé « _population »).
    import importlib.util, glob
    ici = os.path.dirname(os.path.abspath(__file__))
    FICHES = {}
    for chemin in sorted(glob.glob(os.path.join(ici, "fiches", "*.py"))):
        spec = importlib.util.spec_from_file_location(os.path.basename(chemin)[:-3], chemin)
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        for n, v in mod.D.items(): assert n not in FICHES, ("fiche en double", n); FICHES[n] = v
    manque = set(noms) - set(FICHES); assert not manque, ("fiches manquantes", manque)
    inconnus = set(FICHES) - set(noms); assert not inconnus, ("fiches inconnues", inconnus)
    with open(os.path.join(ici, "infos.json"), encoding="utf8") as fh: POP = json.load(fh)["_population"]
    def infos(n):
        _, lang, rel, ind, rec = FICHES[n]
        i = {"langues": lang, "religion": rel, "independance": ind, "reconnu": rec}
        if n in POP: i["annee"], i["population"] = POP[n]
        return i
    # Illustration du truc (capitales/trucs/<pays sans accents>.webp), si elle existe.
    import unicodedata, re as _re
    def image(n):
        slug = _re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", n).encode("ascii", "ignore").decode().lower()).strip("-")
        return f"/capitales/trucs/{slug}.webp" if os.path.exists(os.path.join(ici, "../../capitales/trucs", slug + ".webp")) else ""
    # Drapeau (capitales/drapeaux/<code>.svg) et drapeaux qui lui ressemblent (leurres du quiz des drapeaux) : drapeaux.json,
    # produit par drapeaux.mjs.
    with open(os.path.join(ici, "drapeaux.json"), encoding="utf8") as fh: DRAP = json.load(fh)["pays"]
    assert set(DRAP) == set(noms), "drapeaux.json ne couvre pas exactement les 195 pays"
    # Drapeaux jumeaux : pratiquement identiques au format du quiz (4:3), donc impossibles à départager. Ils ne sont jamais
    # proposés ensemble (retirés des semblables; capitales.js les écarte aussi du tirage au hasard).
    JUMEAUX = [("Monaco", "Indonésie")]   # Tchad et Roumanie : bleus assez différents, gardés ensemble
    JUM = {n: [b if n == a else a for a, b in JUMEAUX if n in (a, b)] for n in noms}
    assert all(set(j) <= set(noms) for j in JUM.values())
    for n in noms:
        DRAP[n]["semblables"] = [s for s in DRAP[n]["semblables"] if s not in JUM[n]]
    # Sens du drapeau (une phrase, affichée sous le drapeau après la réponse au quiz des drapeaux) : sens_drapeaux.py.
    spec = importlib.util.spec_from_file_location("sens_drapeaux", os.path.join(ici, "sens_drapeaux.py"))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod); SENS = mod.D
    assert set(SENS) == set(noms), ("sens_drapeaux.py ne couvre pas exactement les 195 pays", set(noms) ^ set(SENS))
    sortie = [{"pays": n, "continent": c, "capitales": r, "aussi": a, "villes": VILLES.get(n, []), **({"toujours": TOUJOURS[n]} if n in TOUJOURS else {}), "note": note, "memo": FICHES[n][0], "image": image(n), "drapeau": f"/capitales/drapeaux/{DRAP[n]['code']}.svg", "semblables": DRAP[n]["semblables"], "jumeaux": JUM[n], "sens": SENS[n], "fait": f, "infos": infos(n)} for n, c, r, a, note, m, f in P]
    racine = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
    with open(os.path.join(racine, "capitales/pays.json"), "w", encoding="utf8") as fh:
        json.dump(sorted(sortie, key=lambda x: x["pays"]), fh, ensure_ascii=False, indent=0)
    print("195 pays écrits dans capitales/pays.json")
