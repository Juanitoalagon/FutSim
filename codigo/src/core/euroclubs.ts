/**
 * Clubes del resto de Europa para las competiciones continentales: nombre, ciudad, estadio y colores públicos.
 * Sus plantillas son inventadas. Los de un país que ya venga en tu archivo de plantillas no se usan (están los de verdad).
 * País | nombre | abreviatura | ciudad | estadio | aforo | nivel | camiseta | segundo color | pantalón | dibujo
 */
const RAW = `
England|Arsenal|ARS|Londres|Emirates Stadium|60704|85|#db0007|#f4f4f4|#f4f4f4|solid
England|Manchester City|MCI|Mánchester|Etihad Stadium|53400|85|#8fc3ea|#f4f4f4|#f4f4f4|solid
England|Liverpool|LIV|Liverpool|Anfield|61276|85|#c8102e|#f4f4f4|#c8102e|solid
England|Chelsea|CHE|Londres|Stamford Bridge|40343|83|#1a3f9c|#f4f4f4|#1a3f9c|solid
England|Newcastle|NEW|Newcastle|St James' Park|52305|82|#f4f4f4|#141414|#141414|stripes
England|Aston Villa|AVL|Birmingham|Villa Park|42682|82|#7a003c|#95bfe5|#f4f4f4|solid
England|Tottenham|TOT|Londres|Tottenham Hotspur Stadium|62850|81|#f4f4f4|#132257|#132257|solid
England|Manchester United|MUN|Mánchester|Old Trafford|74310|82|#d81920|#141414|#f4f4f4|solid
Germany|Bayern|BAY|Múnich|Allianz Arena|75024|86|#dc052d|#f4f4f4|#dc052d|solid
Germany|Dortmund|BVB|Dortmund|Signal Iduna Park|81365|82|#fde100|#141414|#141414|solid
Germany|Leverkusen|B04|Leverkusen|BayArena|30210|82|#e32221|#141414|#141414|solid
Germany|RB Leipzig|RBL|Leipzig|Red Bull Arena|47069|81|#f4f4f4|#dd0741|#f4f4f4|solid
Germany|Eintracht|SGE|Fráncfort|Waldstadion|58000|80|#141414|#e1000f|#141414|solid
Germany|Stuttgart|VFB|Stuttgart|MHPArena|60449|79|#f4f4f4|#e32219|#f4f4f4|hoops
Germany|Friburgo|SCF|Friburgo|Europa-Park Stadion|34700|77|#d10a18|#141414|#141414|solid
Italy|Inter|INT|Milán|San Siro|75817|85|#0b2a8f|#141414|#141414|stripes
Italy|Nápoles|NAP|Nápoles|Diego Armando Maradona|54726|83|#199fd6|#f4f4f4|#f4f4f4|solid
Italy|Juventus|JUV|Turín|Allianz Stadium|41507|82|#f4f4f4|#141414|#f4f4f4|stripes
Italy|Milan|MIL|Milán|San Siro|75817|82|#c2121f|#141414|#f4f4f4|stripes
Italy|Atalanta|ATA|Bérgamo|New Balance Arena|24950|81|#1e5fa8|#141414|#141414|stripes
Italy|Roma|ROM|Roma|Stadio Olimpico|70634|81|#8e1f2f|#f0bc42|#8e1f2f|solid
Italy|Bolonia|BOL|Bolonia|Renato Dall'Ara|36462|79|#a21c26|#1a2f48|#f4f4f4|stripes
France|PSG|PSG|París|Parc des Princes|47929|87|#0b2a5c|#d8102e|#0b2a5c|sash
France|Marsella|OMA|Marsella|Vélodrome|67394|80|#f4f4f4|#2faee0|#f4f4f4|solid
France|Mónaco|MON|Mónaco|Louis II|16360|79|#e63031|#f4f4f4|#f4f4f4|halves
France|Lille|LIL|Lille|Pierre-Mauroy|50186|78|#e01e13|#20325f|#20325f|solid
France|Lyon|OLY|Lyon|Groupama Stadium|59186|78|#f4f4f4|#0b3c8c|#f4f4f4|solid
Portugal|Benfica|BEN|Lisboa|Estádio da Luz|68100|81|#e02020|#f4f4f4|#f4f4f4|solid
Portugal|Sporting CP|SCP|Lisboa|José Alvalade|52095|81|#0a7a48|#f4f4f4|#141414|hoops
Portugal|Oporto|FCP|Oporto|Estádio do Dragão|50033|80|#1450a0|#f4f4f4|#1450a0|stripes
Portugal|Braga|SCB|Braga|Municipal de Braga|30286|77|#d8201f|#f4f4f4|#f4f4f4|solid
Portugal|Vitória Guimarães|VSC|Guimarães|Dom Afonso Henriques|30000|73|#f4f4f4|#141414|#141414|solid
Netherlands|PSV|PSV|Eindhoven|Philips Stadion|35119|79|#e01a22|#f4f4f4|#f4f4f4|stripes
Netherlands|Feyenoord|FEY|Róterdam|De Kuip|47500|78|#e01a22|#f4f4f4|#141414|halves
Netherlands|Ajax|AJA|Ámsterdam|Johan Cruijff Arena|55865|77|#f4f4f4|#d2122e|#f4f4f4|solid
Netherlands|AZ|AZA|Alkmaar|AFAS Stadion|19478|75|#d8101f|#f4f4f4|#f4f4f4|solid
Netherlands|Twente|TWE|Enschede|De Grolsch Veste|30205|74|#d8001a|#f4f4f4|#d8001a|solid
Netherlands|Utrecht|UTR|Utrecht|Stadion Galgenwaard|23750|73|#e01020|#f4f4f4|#f4f4f4|halves
Belgium|Brujas|CLB|Brujas|Jan Breydel|29062|78|#0a70b8|#141414|#141414|stripes
Belgium|Union SG|USG|Bruselas|Joseph Marien|9400|76|#ffd800|#1a3f94|#1a3f94|solid
Belgium|Anderlecht|AND|Bruselas|Lotto Park|22500|75|#5b2a86|#f4f4f4|#f4f4f4|solid
Belgium|Genk|GNK|Genk|Cegeka Arena|23718|75|#1a55a8|#f4f4f4|#1a55a8|solid
Belgium|Gante|GNT|Gante|Planet Group Arena|20000|73|#1c4fa0|#f4f4f4|#1c4fa0|solid
Turkey|Galatasaray|GAL|Estambul|RAMS Park|53978|80|#a71f2c|#fdb913|#a71f2c|halves
Turkey|Fenerbahçe|FEN|Estambul|Şükrü Saracoğlu|47430|79|#1d3a78|#ffed00|#f4f4f4|stripes
Turkey|Beşiktaş|BJK|Estambul|Tüpraş Stadyumu|42590|77|#f4f4f4|#141414|#141414|solid
Turkey|Trabzonspor|TRA|Trebisonda|Papara Park|40782|74|#7a1d3c|#4aa8dd|#7a1d3c|stripes
Greece|Olympiacos|OLP|El Pireo|Karaiskakis|32115|78|#d8101f|#f4f4f4|#d8101f|stripes
Greece|PAOK|PAO|Salónica|Toumba|28703|75|#141414|#f4f4f4|#141414|stripes
Greece|AEK Atenas|AEK|Atenas|Agia Sophia|32500|74|#ffd400|#141414|#141414|solid
Greece|Panathinaikos|PTH|Atenas|Olímpico de Atenas|69618|74|#0c7a3c|#f4f4f4|#0c7a3c|solid
Scotland|Celtic|CEL|Glasgow|Celtic Park|60411|76|#0f8f4a|#f4f4f4|#f4f4f4|hoops
Scotland|Rangers|RAN|Glasgow|Ibrox|51700|75|#1a4fa8|#f4f4f4|#f4f4f4|solid
Czechia|Slavia Praga|SLA|Praga|Fortuna Arena|19370|76|#d8001f|#f4f4f4|#f4f4f4|halves
Czechia|Sparta Praga|SPA|Praga|epet Arena|18887|75|#7d1b2e|#f4f4f4|#f4f4f4|solid
Czechia|Viktoria Plzeň|PLZ|Pilsen|Doosan Arena|11700|74|#c0142c|#1b2f6b|#1b2f6b|stripes
Austria|Salzburgo|RBS|Salzburgo|Red Bull Arena|30188|75|#f4f4f4|#d8102e|#d8102e|solid
Austria|Sturm Graz|STU|Graz|Merkur Arena|16364|74|#141414|#f4f4f4|#141414|solid
Austria|Rapid Viena|RAP|Viena|Allianz Stadion|28000|72|#0a8a48|#f4f4f4|#0a8a48|solid
Switzerland|Basilea|BAS|Basilea|St. Jakob-Park|38512|74|#c8102e|#0b3c8c|#0b3c8c|halves
Switzerland|Young Boys|YBO|Berna|Wankdorf|31120|74|#ffd800|#141414|#141414|solid
Switzerland|Lugano|LUG|Lugano|AIL Arena|6330|71|#141414|#f4f4f4|#141414|solid
Denmark|Copenhague|KOB|Copenhague|Parken|38065|76|#f4f4f4|#1a4fa0|#f4f4f4|solid
Denmark|Midtjylland|MID|Herning|MCH Arena|11432|75|#141414|#d8102e|#141414|solid
Denmark|Brøndby|BRO|Brøndby|Brøndby Stadion|28000|71|#ffd800|#1a4fa0|#1a4fa0|solid
Norway|Bodø/Glimt|BOD|Bodø|Aspmyra|8270|76|#ffe000|#141414|#ffe000|solid
Norway|Brann|BRA|Bergen|Brann Stadion|16750|72|#d8102e|#f4f4f4|#d8102e|solid
Sweden|Malmö|MFF|Malmö|Eleda Stadion|22500|73|#7ec0ee|#f4f4f4|#f4f4f4|solid
Sweden|Djurgården|DIF|Estocolmo|3Arena|30000|71|#5aa8e0|#12235c|#12235c|stripes
Croatia|Dinamo Zagreb|DZG|Zagreb|Maksimir|35123|75|#1a52b0|#f4f4f4|#1a52b0|solid
Croatia|Rijeka|RIJ|Rijeka|Rujevica|8191|71|#f4f4f4|#5aa8e0|#f4f4f4|solid
Serbia|Estrella Roja|CZV|Belgrado|Rajko Mitić|51755|75|#d8102e|#f4f4f4|#f4f4f4|stripes
Serbia|Partizán|PRT|Belgrado|Stadion Partizana|29775|70|#f4f4f4|#141414|#141414|stripes
Ukraine|Shakhtar Donetsk|SHK|Donetsk|Arena Lviv|34915|76|#f08020|#141414|#141414|stripes
Ukraine|Dinamo de Kiev|DYK|Kiev|Olímpico de Kiev|70050|74|#f4f4f4|#1a5fb0|#f4f4f4|solid
Poland|Legia Varsovia|LEG|Varsovia|Estadio Legia|31103|73|#f4f4f4|#0a7a40|#f4f4f4|solid
Poland|Lech Poznań|LPO|Poznan|Enea Stadion|42837|73|#1a4fa0|#f4f4f4|#f4f4f4|solid
Poland|Raków|RAK|Częstochowa|zondacrypto Arena|5500|72|#c8102e|#1a3f94|#1a3f94|stripes
Hungary|Ferencváros|FTC|Budapest|Groupama Aréna|22043|75|#0a8a48|#f4f4f4|#f4f4f4|stripes
Romania|FCSB|FCS|Bucarest|Arena Națională|55634|73|#d8102e|#1a3f94|#1a3f94|solid
Romania|CFR Cluj|CFR|Cluj|Dr. Constantin Rădulescu|23500|70|#7d1b2e|#f4f4f4|#f4f4f4|solid
Bulgaria|Ludogorets|LUD|Razgrad|Huvepharma Arena|10422|72|#0a7a40|#f4f4f4|#0a7a40|solid
Azerbaijan|Qarabağ|QAR|Ağdam|Tofiq Bəhramov|31200|75|#141414|#f4f4f4|#141414|solid
Israel|Maccabi Tel Aviv|MTA|Tel Aviv|Bloomfield|29400|73|#ffd800|#1a4fa0|#1a4fa0|solid
Cyprus|Pafos|PAF|Pafos|Stelios Kyriakides|9394|74|#1a4fa0|#f4f4f4|#1a4fa0|solid
Cyprus|Omonia|OMO|Nicosia|GSP Stadium|22859|71|#0a7a40|#f4f4f4|#f4f4f4|solid
Portugal|Famalicão|FAM|Famalicão|Municipal 22 de Junho|5300|72|#f4f4f4|#1a4fa0|#1a4fa0|solid
Netherlands|Heerenveen|HEE|Heerenveen|Abe Lenstra|27224|71|#1a4fa0|#f4f4f4|#f4f4f4|stripes
Belgium|Amberes|ANT|Amberes|Bosuil|16144|72|#d8102e|#f4f4f4|#f4f4f4|solid
Turkey|Başakşehir|IBA|Estambul|Fatih Terim|17319|73|#f07818|#14285c|#14285c|solid
Greece|Aris|ARI|Salónica|Kleanthis Vikelidis|22800|71|#ffd400|#141414|#141414|solid
Scotland|Aberdeen|ABE|Aberdeen|Pittodrie|20866|70|#d8102e|#f4f4f4|#d8102e|solid
Scotland|Hearts|HEA|Edimburgo|Tynecastle|19852|71|#7a1238|#f4f4f4|#f4f4f4|solid
Austria|LASK|LAS|Linz|Raiffeisen Arena|19080|71|#141414|#f4f4f4|#141414|stripes
Switzerland|Servette|SER|Ginebra|Stade de Genève|30084|70|#7a1238|#f4f4f4|#7a1238|solid
Denmark|Nordsjælland|FCN|Farum|Right to Dream Park|10300|71|#ffd800|#d8102e|#d8102e|solid
Norway|Viking|VIK|Stavanger|Lyse Arena|15900|70|#14285c|#f4f4f4|#f4f4f4|solid
Sweden|Häcken|HAC|Gotemburgo|Nordic Wellness Arena|6300|70|#ffd800|#141414|#141414|stripes
Poland|Jagiellonia|JAG|Białystok|Chorten Arena|22372|72|#ffd800|#d8102e|#d8102e|stripes
Croatia|Hajduk Split|HAJ|Split|Poljud|33987|72|#f4f4f4|#1a4fa0|#1a4fa0|solid
Czechia|Baník Ostrava|OST|Ostrava|Městský stadion|15123|71|#1a4fa0|#f4f4f4|#f4f4f4|solid
Slovakia|Slovan Bratislava|SLO|Bratislava|Tehelné pole|22500|72|#7ec0ee|#f4f4f4|#7ec0ee|solid
Slovenia|Celje|CJE|Celje|Stadion Z'dežele|13059|71|#1a3f94|#ffd800|#1a3f94|solid
Slovenia|Olimpija|OLI|Liubliana|Stožice|16038|69|#0a7a40|#f4f4f4|#0a7a40|solid
Kazakhstan|Kairat|KAI|Almatý|Estadio Central|23804|72|#ffd800|#141414|#141414|stripes
Ireland|Shamrock Rovers|SHA|Dublín|Tallaght|10547|66|#0a8a48|#f4f4f4|#f4f4f4|hoops
Iceland|Breiðablik|BRE|Kópavogur|Kópavogsvöllur|5501|65|#0a7a40|#f4f4f4|#f4f4f4|solid
Bosnia|Zrinjski|ZRI|Mostar|Pod Bijelim Brijegom|9000|67|#f4f4f4|#d8102e|#f4f4f4|solid
Finland|HJK|HJK|Helsinki|Bolt Arena|10770|67|#1a4fa0|#f4f4f4|#1a4fa0|stripes
`;
import type { Kit, Pattern } from './clubs';

export interface EuroClub { country: string; name: string; short: string; city: string; stadium: string; capacity: number; level: number; home: Kit; away: Kit }
const lum = (h: string) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11;
export const EURO_CLUBS: EuroClub[] = RAW.trim().split('\n').map((l) => {
  const [country, name, short, city, stadium, cap, level, shirt, shirt2, shorts, pattern] = l.split('|') as string[];
  const home: Kit = { shirt: shirt!, shirt2: shirt2!, shorts: shorts!, socks: shirt!, pattern: pattern as Pattern };
  // de visitante: el segundo color si contrasta; si no, blanco o negro
  const alt = Math.abs(lum(shirt!) - lum(shirt2!)) > 60 ? shirt2! : lum(shirt!) > 130 ? '#1b1e27' : '#f4f4f4';
  const away: Kit = { shirt: alt, shirt2: shirt!, shorts: alt, socks: alt, pattern: 'solid' };
  return { country: country!, name: name!, short: short!, city: city!, stadium: stadium!, capacity: Number(cap), level: Number(level), home, away };
});
