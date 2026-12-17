"""Rebuild scope, test evidence and links between physical model slots."""
# A tool may be placeable before all of its effects exist. Housing levels
# and compound parts never get counted as extra construction commands.
TOOLS = {
 95:('hades','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 94:('dionysus','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 93:('hephaestus','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 92:('athena','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 91:('hermes','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 90:('aphrodite','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 89:('ares','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 88:('artemis','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 87:('apollo','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 86:('demeter','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 85:('poseidon','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 84:('zeus','Partial','Place the supplied sanctuary plan, then provide materials, artisans and road access. Divine favors are partial.','defense'),
 56:('guild','Partial','Guilds send artisans to build sanctuary stages. Construction timing and task order are approximate.','industry defense'),
 125:('hall','Partial','Heroes check their requirements before answering a summons. The original Theseus exercise also supports recall and combat. The exercises offer twelve quests and two sizes of statue. Campaign triggers remain open.','theseus defense'),
 136:('wharf','Partial','Road deliveries supply two wood and two armor for a trireme. Patrol, attack and repairs use local waters. Foreign expeditions remain open.','defense'),
 132:('tower','Partial','Place over four wall tiles. Staffed towers can fire on approaching soldiers. Wall patrol behavior is approximate.','defense'),
 131:('gate','Partial','Two flanking towers and a central passage rotate together. The older Theseus exercise keeps a one-tile gate.','theseus defense'),
 130:('wall','Partial','Adjacent walls join. Double thickness supports Towers. Breach timing is approximate.','theseus defense'),
 2:('house','Partial','Common housing can progress from Hut to Townhouse in the sandbox. Appeal, culture, food, water and household goods affect growth. Timing is approximate.','settlement housing residential'),
 9:('elite','Partial','Build an elite plot in an appealing neighborhood. Residents need culture and household goods to advance from Residence to Estate. Local companies can muster at standards. Foreign deployments remain open.','residential'),
 28:('road','Playable','Connected paving, two-leg dragging, road routing and clearance work. Exact bend selection needs comparison.','check interaction'),
 31:('wheat','Partial','Staffed fields grow on meadow and send wheat by cart in July. Wheat can also supply Horse Ranches. Delivery priorities are approximate.','husbandry distribution'),
 32:('onion','Partial','Meadow fields produce onions in April. Staffing and time planted affect the harvest. Delivery priorities are approximate.','husbandry'),
 33:('carrot','Partial','Meadow fields produce carrots in April. Staffing and time planted affect the harvest. Delivery priorities are approximate.','husbandry'),
 35:('vine','Partial','Growers tend meadow vines and pick grapes from October. A Winery can make wine from the harvest. Tending intervals are approximate.','husbandry industry'),
 36:('olive','Partial','Growers prune trees and harvest olives from January. An Olive Press can turn the harvest into oil. Tending intervals are approximate.','husbandry industry'),
 37:('grower','Partial','Growers travel off road to prune and harvest. Carts supply workshops and storage. Dispatch timing and routes are approximate.','husbandry industry'),
 39:('goat','Playable','New cities support eight goats per Dairy on meadow. Grazing and milking times are estimates. Earlier street replays keep four per Dairy.','services minotaur'),
 40:('sheep','Partial','A Carding Shed allows sheep on meadow. Shepherds collect wool. Grazing and shearing intervals are approximate.','husbandry'),
 41:('carder','Partial','Shepherds return with wool and carts deliver fleece to a Storehouse. Dispatch timing is approximate.','husbandry'),
 42:('dairy','Playable','Workers visit goats and send cheese carts. Staffing ratios and delivery choices are estimates.','services'),
 44:('fishery','Partial','A staffed Fishery on a straight coast builds a boat and sends it to fishing grounds. The sandbox supplies the fishing grounds.','husbandry'),
 45:('urchin','Partial','Gatherers wade to reachable beds and return to the quay. The sandbox supplies the urchin beds.','husbandry'),
 46:('hunter','Partial','Hunters leave the lodge to track boar and return with meat. The sandbox supplies the boar. Hunting behavior is approximate.','husbandry'),
 48:('mint','Partial','Miners collect silver. The Mint turns 200 units of ore into 100 drachmas for the treasury. Travel times are approximate.','industry'),
 49:('masonry','Partial','Stonecutters quarry marble. An ox team brings back eight slabs for delivery to storage. Travel and dispatch times are approximate.','industry'),
 50:('foundry','Partial','Miners bring back copper. The Foundry supplies bronze to workshops and storage. Delivery priorities are approximate.','industry'),
 51:('timber','Partial','Lumberjacks cut trees and bring wood back to the mill. Forest regrowth is approximate. Wharves consume wood to build ships.','industry'),
 53:('winery','Partial','Workers turn grapes into wine for storage and Wine Vendors. Export priorities and delivery timing remain incomplete.','industry'),
 54:('press','Partial','Workers turn olives into oil for storage and Oil Vendors. Peddlers deliver it to common and elite housing. Delivery priorities are approximate.','industry distribution residential'),
 55:('studio','Partial','Artists cast one sculpture from four loads of bronze. A piece takes up one full Storehouse bay. Export priorities remain incomplete.','industry'),
 57:('granary','Partial','Sets orders and limits for each food. Deliverymen fetch or empty stock and food vendors collect supplies. Routes and priorities are approximate.','services supplies husbandry distribution'),
 58:('store','Partial','Eight bays hold up to 32 loads, including workshop supplies and finished goods. Orders govern deliveries, retrieval and emptying. Route timing is approximate.','supplies theseus husbandry industry distribution'),
 60:('pier','Partial','A coastal trading partner sends ships to a road-connected Pier. The sandbox route and ship timing are approximations.','distribution'),
 62:('post','Partial','Two overland partners support orders, annual limits, caravans and cash. Caravan timing and capacity are approximate.','trade distribution'),
 63:('agora','Partial','Places three stalls beside six straight road tiles. Peddlers serve households from stocked stalls. Patrol choices are approximate.','services supplies distribution'),
 64:('great','Partial','Six stalls flank a central road. Peddlers supply common and elite homes. Coverage and restocking priorities are approximate.','distribution residential'),
 68:('food','Playable','Buyers collect available foods and peddlers supply homes. Service choices use estimated priorities.','services supplies distribution'),
 69:('fleece','Playable','Buys stored fleece and supplies homes. The sandbox also allows local production at a Carding Shed.','housing supplies husbandry distribution'),
 70:('oil','Partial','Oil Vendors stock the Agora. Peddlers supply common and elite homes. Consumption timing is approximate.','distribution residential'),
 71:('wine','Partial','Wine Vendors collect wine for peddlers to take to elite households. Consumption timing is approximate.','supplies distribution residential'),
 72:('arms','Partial','An Arms Vendor collects armor for elite homes. Local companies can muster at standards. Foreign deployments remain open.','distribution residential'),
 73:('horse','Partial','A Horse Trainer collects horses directly from the ranch for elite homes. Equipped Estates contribute horsemen.','distribution residential'),
 74:('fountain','Playable','Water bearers visit homes and water affects housing. Route and coverage durations are estimates.','services'),
 76:('infirmary','Playable','Healers visit homes and improve hygiene. Access lasts six months. Food, population and coverage affect plague risk. Patrol routes are estimated.','safety'),
 77:('college','Playable','Trains philosophers who walk to a Podium. Training intervals are estimates.','culture festival'),
 78:('drama','Playable','Actors travel to a staffed Theater. Training intervals are estimates.','culture'),
 79:('gym','Partial','Athletes provide local culture. The Gymnasium also trains competitors for a staffed Stadium. Training and patrol timing are approximate.','residential'),
 80:('stadium','Partial','A competitor from a Gymnasium enables athletic coverage and supports elite housing. A staffed Stadium can host the Olympian Games after a win. Hosting and parade timing are approximate.','residential'),
 81:('podium','Playable','A philosopher triggers a performance and roaming culture service. Timing is approximate.','culture'),
 82:('theater','Playable','Actors trigger performances and coverage. Stage alignment and service duration need comparison.','culture'),
 117:('palace','Partial','The Palace enables Tax Offices and adds appeal. It counts toward the requirements for Theseus. Local companies can muster at standards. Foreign deployments remain open.','theseus residential'),
 121:('maintenance','Playable','Superintendents reduce fire and damage risk and respond to fires. Unattended structures can burn or collapse. Spread direction and response timing are approximate.','safety services'),
 122:('tax','Partial','Clerks register nearby households for monthly taxation. Tax rates and housing affect revenue. Clerk routes are approximate.','residential'),
 123:('block','Partial','Roaming walkers turn around and destination walkers can cross. The sandbox charges nothing. The original Mortal price is 3 drachmas.','services culture'),
 124:('watch','Partial','Watchmen patrol, lower crime risk and intercept troublemakers. Sentiment is approximate. Theft and vandalism against elite homes remain open.','safety'),
 133:('ranch','Partial','Workers feed wheat to horses in the corral. Trainers collect horses for elite homes. Equipped Estates contribute horsemen.','distribution residential'),
 135:('armory','Partial','Smiths make armor from bronze and send it to storage. Arms Vendors collect it for elite households. Local companies can muster at standards. Foreign deployments remain open.','industry distribution residential'),
 15:('flowers','Playable','Flower Gardens increase appeal over three tiles.','festival theseus residential'),
 16:('gazebo','Playable','An open pavilion. Adds appeal in a six-tile radius on Mortal. Available in both Athens episodes.','festival'),
 17:('maze','Playable','A square of clipped hedges. Needs nine clear tiles and no workers.','festival'),
 18:('pond','Playable','A four-tile-square pond improves nearby housing appeal.','festival'),
 118:('avenue','Partial','Drag along an existing road to plant a verge. R reverses the side. Buildings across the verge keep street access. Junction styling is approximate.','festival'),
 119:('monument','Partial','Awards unlock free monuments. Demolition forfeits a placed award. Quest completion unlocks a statue. More campaign triggers remain open.','festival'),
 126:('boulevard','Partial','Drag along a road with two clear sides. Both planted edges preserve street access. Junction styling is approximate.','festival'),
 127:('bench','Playable','A one-tile seat that improves appeal without staff or road access.','festival'),
 128:('park','Playable','Drag over open land to create larger gardens. Individual tiles can be removed.','festival theseus residential'),
 129:('column','Playable','A Doric Column joins neighboring columns with arches.','festival theseus residential'),
 145:('ionic','Playable','An Ionic Column joins neighboring columns with arches.','festival'),
 146:('corinthian','Playable','A Corinthian Column joins neighboring columns with arches.','festival'),
}
SCOPE={
 120:'Road construction exists on land. Water crossings are absent.',
}
# Internal components, labels and construction tools are different things.
PARTS={59:'Storehouse bay',61:'Pier building',65:'Agora road',66:'Empty stall',
       115:'Oracle',116:'Altar',134:'Ranch house',169:'Rubble'}
PART_STATUS={59:'Bays show stored loads.',65:'The occupied strip stays passable to travelers.',
             66:'Vendor placement checks vacant stalls.',169:'Damage leaves inspectable, clearable rubble.'}
GROUPS=[
 ('Housing',range(2,15)),('Roads',[28,118,120,123,126]),('Husbandry',range(30,47)),
 ('Industry',range(47,57)),('Distribution',range(57,74)),('Hygiene & safety',[74,76,121,124]),
 ('Culture',range(77,83)),('Administration',[117,122]),('Mythology',[*range(83,117),125]),
 ('Military',[*range(130,137),164]),('Aesthetics',[*range(15,26),119,127,128,129,145,146,*range(148,153)]),
 ('Hippodrome',[199,201]),('Science',range(202,208)),('Industry',[211,212,213]),
 ('Husbandry',[214,216,217,220]),('Distribution',[215])]
def kind(i,name):
 if name.startswith('BUILD_MAP_'):return 'Editor'
 if 'SUBMENU' in name:return 'Menu'
 if name=='UNUSED' or i in (0,147):return 'Reserved'
 if i in (1,29):return 'Control'
 if i in PARTS:return 'Component'
 if i in (*range(3,9),*range(10,15)):return 'Housing stage'
 if i==164:return 'Variant'
 return 'Construction'

def phase(i):
 if i in (74,76,121,124):return 15
 if i in (28,120,123,*range(30,47)):return 16
 if 47<=i<=56 or i==135:return 17
 if 57<=i<=73 or i==133:return 18
 if i in (*range(2,15),79,80,117,122):return 19
 if i in (*range(15,26),77,78,81,82,118,119,126,127,128,129,145,146):return 20
 return 21

def more():
 out={}
 def add(i,needs,effect,links,source):
  out[i]=dict(needs=needs,effect=effect,links=links,source=source)
 def basic(i,needs,effect,links,topic):
  add(i,needs,effect,links,'Zeus manual · '+topic)
 basic(28,'A continuous route across clear land.','Connects immigrants, buildings, buyers and destinations to the city network.',[2,123,120],'Roads')
 basic(74,'Road and available workers.','Water bearers pass houses and refresh water access for housing development.',[2,4,123],'Fountain')
 basic(76,'Staff and an accessible road through inhabited streets.','Healers maintain hygiene. Food and recent healer visits are both relevant to disease risk.',[2,68,123],'Infirmary, pp. 84–85')
 basic(121,'Staff and a road past the buildings to be serviced.','Superintendents reduce building risks and respond to threats of fire and collapse.',[28,123,169],'Maintenance Office')
 basic(124,'Staff and a road past homes in areas with unrest.','Watchmen patrol, lower the chance of an outlaw emerging and respond to trouble.',[2,123],'Preventing Unrest, p. 88')
 basic(77,'Staff and a road to a Podium.','Trains philosophers and dispatches them to a performance venue.',[81,28],'Philosophy')
 basic(81,'Staff and an incoming philosopher from a College.','Hosts a talk and sends roaming philosophers to provide culture.',[77,2,123],'Philosophy')
 basic(78,'Staff and a road to a Theater.','Trains actors and sends them to a Theater.',[82,28],'Drama')
 basic(82,'Staff and actors arriving from a Drama School.','Hosts a performance and sends roaming actors to nearby homes.',[78,2,123],'Drama')
 basic(79,'Staff and road access. A Stadium enables competitors.','Athletes give local instruction. Competitors travel to a Stadium.',[80,2,123],'Athletics')
 basic(80,'One per city. Requires road access, workers and trained competitors from a Gymnasium.','Hosts competitions and contributes to the games and elite development.',[79,14],'Athletics')
 basic(117,'One per city. Leave six by nine clear tiles and road access.','Supports administration, taxation, companies and defense. Theseus needs it near his Hall.',[122,132,125,9],'Palace')
 basic(122,'A Palace, staff and roads leading to homes.','Tax collectors visit houses to bring tax revenue to the treasury.',[2,9,117,123],'Taxes')
 basic(123,'An existing road tile.','Turns back roaming walkers while allowing travelers with a destination to pass.',[28,74,121,124],'Roadblocks')
 basic(120,'A suitable water crossing between usable banks.','Extends the road network across water. Check specific bank constraints during implementation.',[28],'Water Crossings')
 basic(125,'A qualifying threat or quest, permission and a connected Hall. Theseus needs a nearby Palace, appeal above 60, wall protection, 32 marble and 16 wine.','Summons the selected hero after the requirements are met. Theseus pursues the Minotaur.',[117,130,131,58,49,53,128],'Heroes, pp. 130–131 and saved hero data')
 basic(130,'A line of clear land. Leave a gate for roads.','Forms a defensive barrier and supports towers and the Hall protection check.',[131,132,125],'Fortifications')
 basic(131,'A road through the defensive perimeter.','Allows friendly traffic through the wall while maintaining enclosure.',[130,28,125],'Fortifications')
 basic(132,'A 2 by 2 section of Wall, Palace, connecting road and available workers.','Staffed towers support the defense of the surrounding wall.',[130,131,117],'Fortifications')
 basic(118,'An existing road and clear space on one side.','Adds a decorated verge while preserving access to the road.',[28,126],'Aesthetics')
 basic(126,'An existing road with both sides clear.','Decorates both verges while preserving access to the road.',[28,118],'Aesthetics')
 basic(119,'A commemorative award earned through a qualifying achievement or event.','Places an awarded monument that raises local appeal. Removal forfeits the award.',[2,9],'Commemorative Monuments')
 for i in [*range(15,26),127,128,129,145,146,*range(148,153)]:
  columns=i in (129,145,146)
  add(i,'Clear land for the entire footprint. No worker supply required.',
      'Raises appeal nearby.'+(' Adjacent columns can form arches.' if columns else ''),
      [2,9,125] + ([v for v in (129,145,146) if v!=i] if columns else []),
      'Zeus manual · Aesthetics and building models' if i in (15,16,17,18,127,128,129,145,146) else 'Game text group 137 and building models')
 for i in [115,116]:
  basic(i,'Part of a sanctuary layout.','Provides an oracle consultation point.' if i==115 else 'Supports offerings at the sanctuary.',[84,87] if i==115 else [84,85,86,87],'Sanctuaries')
 basic(169,'A collapsed or destroyed structure.','Clear the affected tiles before placing a replacement building.',[121],'Maintenance Office')
 def pos(i,needs,effect,links,pages):
  add(i,needs,effect,links,'Poseidon manual · '+pages)
 pos(164,'A straight shoreline, workers, wood and armor.','The Atlantean wharf supports a frigate and an optional orichalc upgrade. The model slot has no independent cost or size. Its runtime mapping needs verification.',[136,51,135,211],'pp. 15–18')
 pos(199,'Complete a closed circuit and connect it by road to a Horse Ranch.','Handlers collect horses so races can start. Crosswalks let citizens traverse the circuit.',[133,201],'pp. 13–15')
 pos(201,'A straight track section with open ground or road on both sides.','Provides a crossing for road traffic through the Hippodrome.',[28,199],'pp. 14–15')
 pos(202,'Road access and staff.','Scholars roam to spread knowledge to nearby houses.',[2,123],'p. 10')
 pos(203,'Staff and astronomers from a University on the same road network.','Astronomers leave the Observatory to teach neighboring homes.',[204,2],'pp. 10–11')
 pos(204,'Roads, workers and an Observatory or Museum destination.','Trains astronomers and curators for the two venues.',[203,207],'pp. 10–12')
 pos(205,'Roads, workers and inventors sent from a Workshop.','Inventors share their discoveries with neighboring households.',[206,2],'p. 11')
 pos(206,'Road and workers with a route to a Laboratory.','Trains inventors and sends them to a Laboratory.',[205],'p. 11')
 pos(207,'One Museum per city, staffed and connected to a University.','Curators prepare exhibits and spread scientific knowledge.',[204,14],'p. 12')
 pos(211,'Staff, road and access to orichalc ore.','Processes ore and sends orichalc to storage, trade or eligible users.',[219,58,60,62,132,164],'p. 9')
 pos(212,'Timber deliveries and a road to a Horse Ranch for the hostler.','Produces horse-drawn chariots for a Chariot Vendor.',[51,58,133,215],'p. 18')
 pos(213,'Workers, road access and a black marble quarry.','Delivers black marble to storage or export facilities.',[218,58,60,62,100],'p. 9')
 pos(214,'Workers, road and orange trees within tending distance.','Tenders grow and harvest oranges for the food supply.',[217,57,68],'p. 8')
 pos(215,'A free stall and a route to a Chariot Factory.','Collects chariots and supplies eligible residences.',[63,64,212,9],'pp. 18–19')
 pos(216,'Road, available workers and nearby cattle on meadow.','Handlers raise cattle for meat and replenish the herd.',[220,57,68],'pp. 7–8')
 pos(217,'Meadow near an Orange Tenders’ Lodge.','Produces oranges when tended and harvested.',[214,57],'p. 8')
 pos(220,'A Corral and suitable meadow.','Provides a herd for the Corral and its meat supply.',[216],'p. 7')
 return out
