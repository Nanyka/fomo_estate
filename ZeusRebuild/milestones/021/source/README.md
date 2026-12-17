# Zeus Rebuild

Open **[Play Zeus](city.html)** to start from the main menu. Use **[Compare the opening](index.html#compare/latest/title)** to put the browser screens beside your original Windows captures. The game runs locally from this folder. It uses new JavaScript and graphics, audio and campaign data decoded from your supplied game. It runs without Zeus.exe, eZeus, Wine, the old lab, a server or a network connection.

## Build 021 · Military facilities, sanctuaries and heroes

[Defend the Palace](city.html#siege) or [watch the one-minute preview](defense-021.mp4). Press **P** to run. The first attackers arrive after four seconds. Leave automatic defense on for the first attempt. Reload the exercise, turn off automatic defense and stand down the tower guards to see the walls breached. **G** opens the current report.

These seven practice cities are available from **File**. Each starts paused. Changing exercises resets the city. The first Athens episode keeps its construction restrictions and scripted invasions.

| Practice city | What to try |
| --- | --- |
| [Palace companies](city.html#army) | Click a flag or choose a company in **G → Military**. Click open ground to muster and move the company. Use **Shift** to select additional flags. Turn the ranks or change tactics. Right-click or press **Esc** to clear the selection. |
| [Defend the city](city.html#siege) | Watch the tower guards and soldiers engage the attackers. A successful defense earns a Victory Monument. |
| [Trireme Wharf](city.html#fleet) | Click the wharf. Two loads of wood and two of armor arrive from storage. With 100 workers the ship launches about a minute into this exercise. Try **Patrol**, click a water tile, or choose **Sea raid** and **Attack**. **Repair** recalls a damaged ship. |
| [Build a sanctuary](city.html#temples) | Follow the artisans and ox carts building Hermes’ Refuge. Press **G** to see the current stage, materials still needed and any delay. |
| [Prayers and patronage](city.html#blessings) | Inspect Ares’ Fortress or the Oracle of Apollo. Ask for a blessing. Look for priests collecting offerings and two companies of Sparti available at the Palace. |
| [Heroes and monsters](city.html#champions) | Start with Achilles and Hector. **Choose duel** restarts the exercise with a different pair. Each match starts with a resident hero and an opponent near the Hall. |
| [Quests of the gods](city.html#quest) | Send Jason to recover the Golden Fleece. Dismiss both messages when he returns. Press **0 → Monuments** and choose the Marble Statue. To start another example, close the Hall panel and choose a different hero or quest under Mythology. |

### Build and command

In the [sandbox](city.html#sandbox), **9** opens Military. A Palace supplies standards for up to twenty companies. Occupied homes supply recruits, with armor and horses determining the forces from elite housing. A company can have up to eight soldiers. Casualties can cost residents and equipment. Use **Ctrl + 1–5** to store a selection and **Alt + 1–5** to recall it. These shortcuts last for the current city.

Drag Wall twice to make two adjacent rows. A [Tower](city.html#sandbox/tower) needs a 2 × 2 section of wall and a staffed road connection to the Palace. A [Gatehouse](city.html#sandbox/gate) has a central passage and a tower on each side. Press **R** or **T** to turn it. The [Wharf shortcut](city.html#sandbox/wharf) opens a supplied coastal district. Place it where the road meets the sea.

**8** opens Mythology. Select a sanctuary, rotate with **R** and press **M** over the map to pin or release the footprint while scrolling. Inventory shortcuts such as [Zeus’ Stronghold](city.html#sandbox/zeus) supply marble for the platform. More materials and an Artisans’ Guild are needed to finish construction. Four sites are allowed in free play. Priests seek goats or sheep first, then food from a granary. Prolonged shortages suspend favor. The prayer panel shows when another request can be made.

Select a hero before placing a Hall. Inspect the Hall for five requirements and the summons. Stored goods are deducted once. Heroes can return, patrol and leave for quests. The [Theseus exercise](city.html#theseus) starts with the required goods in storage, ready for you to issue the summons. The duel and quest exercises skip that preparation.

### Evidence and limits

The [figure importer](tools/forces.py) reads all five difficulty tables. The [military art](tools/warart.py), [sanctuary layouts](tools/shrineart.py), [deity poses](tools/godart.py), [Hall requirements, messages and combat poses](tools/champions.py) come from the supplied local game. The [military](tests/military.cjs), [sanctuary](tests/shrines.cjs), [hero](tests/champions.cjs) and [page](tests/defense.cjs) tests use the browser simulation and Canvas renderer. The preview is silent and speeds up several sequences. The 26 historical comparison screens cover earlier scenes. These seven exercises still need a side-by-side comparison with the running original.

- Combat resolution, formation spacing, route choices, automatic mobilization and breach timing are approximations. Sea raids and land assaults are local exercises. Capturing the Palace ends an assault. Overseas expeditions, occupation and tribute remain open.
- Construction stages, delivery quantities after the foundation, offerings, prayers and benefits use estimated rules. Divine combat, individual curses and some blessings remain open.
- One active Hall is supported. Six Greek heroes and the expansion heroes Atalanta and Bellerophon have sixteen matched fights. Shared pursuit and combat use sampled animation frames. Individual monster attacks and aquatic movement remain open.
- Twelve quest records are selectable. The off-map interval is two game months. Free play awards a bronze statue and the prepared exercise gives a marble statue. Campaign-specific quest assignments, gift selection and later campaign episodes remain open.

## Build 020 · Culture, civic amenities, awards and decoration

[Host the Olympian Games](city.html#games) or [watch the 54-second preview](culture-020.mp4). Press **P** to run at normal speed. The prepared city has already won the right to host. Watch the visitors arrive at the Stadium. After about 43 seconds, press **G → Messages** for the result. Choose **Monuments → Athlete** and place the prize in the open square just left of the Stadium. The test layout and starting random seed make this win repeatable. Removing the Stadium before the opening cancels the event.

| Practice city | What to try |
| --- | --- |
| [Performers](city.html#performers) | Watch a College send a philosopher to a Podium and a Drama School send an actor to a Theater. Inspect a venue or walker. Press **G** and choose a venue to see its coverage. |
| [Panhellenic Games](city.html#games) | Watch the procession, compare the four disciplines and read the announcements. **G** opens the Culture report. |
| [Gardens and columns](city.html#gardens) | Press **0**. Drag different styles of columns together to make arches. Clear a single Park tile to see the gardens regroup. |
| [Avenues and Boulevards](city.html#avenues) | Follow the philosopher and water carrier along the center of the road. Use **0 → See appeal** or **G → See appeal** to inspect the planted edges. |
| [Commemorative gifts](city.html#awards) | This example has four monuments on the map and five gifts available. Press **G** to choose a gift. Place it for free and press **Z** to undo the placement. Demolishing a monument forfeits the gift permanently. |

### Culture and civic services

**7** opens Culture. Use the scroll for the College and Podium, the masks for Drama School and Theater, and the athletic buttons for the Gymnasium and Stadium. Press **R** or **T** to turn the Stadium before placing it. The Culture report counts the residents reached by each service. The four individual views show how recently a household received a visit. **See all culture** shows its combined culture score. **Space** toggles the last view.

At full staffing, Colleges and Drama Schools train every nine game days. Gymnasiums send athletes out every five. A performer arriving at a staffed venue starts a 32-day performance. Destination walkers can pass roadblocks and provide culture on their way. Roaming walkers turn back at roadblocks. A visit covers homes within two tiles for 96 days. Fountain visits to occupied common homes now last the same six months. The earlier comparison scenes retain their recorded service rules.

The Games run in the sandbox. The opening Athens scenario disables them. The executable schedules the Olympian Games in 800 BC, Isthmian in 799, Nemean in 798 and Pythian in 797, then repeats the cycle. This order follows the supplied executable where the manual reverses the last two. Philosophy, athletics and drama determine standings. Winning the Olympian Games gives the city a chance to host four years later with a working Stadium.

### Construction and awards

- **0 → Beautification** offers Parks, Doric, Ionic and Corinthian Columns, Avenues and Boulevards. Drag Parks to form larger gardens. An Avenue needs an existing road and one clear side. Press **R** or **T** to switch sides. A Boulevard needs two clear sides. Drag along the center road to lay multiple sections. Planted edges preserve access to the road for households and workplaces.
- **0 → Recreational Areas** offers a Bench, Flower Garden, Gazebo, Hedge Maze and animated Fish Pond. The Athens opening has direct Park and Gazebo buttons. Prices and appeal use the selected difficulty.
- **0 → Monuments** shows available and placed awards. The construction icon appears when a gift is available. The city earns Population Monuments at 1,000, 2,000, 5,000, 10,000, 15,000, 20,000 and 25,000 residents. Happiness requires more than 80 sentiment for 60 consecutive months. Games wins award Athlete or Scholar monuments. Saving Athens from an invasion awards Victory and defeating the Minotaur with Theseus awards a Heroic Figure.

The [decoration importer](tools/festart.py) and [Games messages](tools/gamewords.py) use the supplied local game files. [Venue tests](tests/coverage.cjs) and [Games and construction tests](tests/festival.cjs) run the simulation, scaled page controls and Canvas renderer. The 26 historical comparison screens cover earlier scenes. The five new districts still need side-by-side checks against the running original. Walker turn choices, the separate contest random sequence, visitor speed, the morale effect of culture, some road junctions and report layouts are approximations. The simulation records standing gained from Games, but individual diplomatic relationships, founding colonies and conquest are still pending. The gifts exercise supplies examples for events outside the playable campaign.

## Build 019 · Housing, appeal and taxes

Open the [elite district](city.html#elite) or [watch the 51-second preview](housing-019.mp4). Press **P** to run. Follow the family moving in beside the Palace. Give the peddler about 20 seconds to bring the household its supplies, then right-click the home to inspect its level, culture, goods and tax registration.

The five districts below start paused. They have residents, goods and services in place so you can test one change at a time. Open **File** to switch districts. Switching resets the current city.

| District | Try this |
| --- | --- |
| [Common housing](city.html#housing) | Watch the roofs change as homes grow. Press **G** for counts by housing level. Right-click a home to see what it needs. |
| [Appeal](city.html#appeal) | Open **0 → Beautification → Park** and drag a three-tile-wide strip behind the houses. Watch the paving and homes change. Press **Z** to undo and watch families leave as capacity falls. **Space** toggles the overlay. |
| [Elite housing](city.html#elite) | Watch the Residence become a Mansion, Manor and Estate. Check the home for deliveries of armor, wine and horses. |
| [Palace](city.html#palace) | Right-click the Palace or a Tax Office. Press **G** to change the rate and compare monthly income with taxes missed. |
| [Tax collection](city.html#taxes) | Follow the clerks from three offices. Pillars show where registration is current. Watch the treasury at the turn of the month, about 18 seconds after starting at normal speed. |

### How homes grow

The [sandbox](city.html#sandbox) and playable Athens episode now use housing rules from all five supplied difficulty tables. In the opening episode, select **0** and drag Parks to help Hovels reach Homestead level. Elite housing, athletic buildings and Palace administration are available separately in the sandbox. The comparison scenes, including [Homesteads](city.html#homesteads), retain their earlier rules.

Press **1** for Population, **6** for Administration and **7** for Culture. These are the minimum upgrade conditions on Mortal. Each row keeps the earlier requirements for its housing class.

| Home | Capacity | Appeal | Culture | New requirement |
| --- | ---: | ---: | ---: | --- |
| Hut | 8 | — | 0 | Road access for settlers |
| Shack | 16 | −10 | 0 | Food |
| Hovel | 24 | 0 | 15 | Water |
| Homestead | 32 | 10 | 15 | Fleece |
| Tenement | 40 | 10 | 35 | More culture |
| Apartment | 48 | 20 | 35 | Olive oil |
| Townhouse | 60 | 30 | 45 | More culture |
| Residence | 6 | 46 | 50 | Food, fleece and olive oil. Private water supply. |
| Mansion | 10 | 56 | 60 | Armor |
| Manor | 16 | 66 | 70 | Wine |
| Estate | 20 | 76 | 80 | Horses and a visit from a Stadium competitor |

- Nearby buildings affect appeal with distance. Each home uses its best tile and receives 10 more points if it borders water. Paving changes with appeal. If a home fails its current requirements for three daily checks, or ten for an elite home, it drops a level. Excess residents leave. An abandoned elite home can attract another family.
- A [4 × 4 elite plot](city.html#sandbox/elite) costs 150 drachmas and takes 200 food, 100 fleece and 100 olive oil from storage on placement. Try the open site between the Agora and the row of columns. Elite residents pay taxes and contribute no workers. Households consume food monthly and required fleece, oil and wine twice a month.
- A philosopher provides 15 culture, an athlete 20, an actor 25 and a competitor 20. An active Stadium adds 10 across the city. Place a [Gymnasium](city.html#sandbox/gym) to train athletes and supply the [Stadium](city.html#sandbox/stadium). Press **T** to turn the 5 × 10 Stadium before placing it. Only one Stadium can operate in a city.

### How taxes reach the treasury

Build one Palace and connect it to the entrance road. Place [Tax Offices](city.html#sandbox/tax) on roads near housing. Each needs eight workers. Clerks register households within two tiles for 50 game days. The report shows coverage and projected revenue. The seven rates are 0%, 3%, 7%, 9%, 11%, 15% and 20%. Normal is 9%.

At month-end the city multiplies residents by the housing tax factor and the rate, rounding down common and elite receipts separately. On Mortal, common factors are 1 or 2 and the elite factor is 18. The household inspection includes an appeal bonus in its year-to-date estimate. The treasury uses the class totals without that bonus. Removing the Palace stops new collections.

[Residential rules](tools/residential.py) and [art conversion](tools/homeart.py) read the supplied local game files. The [tests](tests/residential.cjs) exercise the simulation, scaled page controls and Canvas rendering. Historical comparisons cover 26 earlier screens. The new districts still need side-by-side checks of arrival timing, walker routes, sprite positions and panel layouts against the running original. Build 020 adds Games and commemorative awards. Military deployment remains open.

## Build 018 · Distribution

[Open the Grand Agora](city.html#market) or [watch the 48-second preview](distribution-018.mp4). Press **P** to run. Watch the vendors leave the Agora, collect goods and return with their assistants. Right-click any stall to see all six inventories. After about 25 seconds, inspect the large residence between the Agora and the ranch to see what the peddler delivered.

Each practice district starts paused with residents, initial stock and connected workplaces. Choose **File** to start a fresh district. Switching discards the current city.

| District | What to try |
| --- | --- |
| [Storage orders](city.html#storage) | The first Granary sends out onions. The other collects six loads of carrots. Watch the two Storehouses move timber and fleece. Change an order before the delivery arrives. |
| [Grand Agora](city.html#market) | Stop purchases at one stall. Press **4** and choose **See Distribution**. Green icons show household supplies. Flashing red marks a shortage. |
| [Land trade](city.html#caravans) | Check the two Trading Posts for deliveries of wheat and oil. After about a minute, caravans exchange them for cash and bring in fish and wine. Press **G** to see prices and visit a partner. |
| [Harbor trade](city.html#harbor) | Follow the ship to the Pier. The first call brings wheat and marble from Odessos. Inspect the shore office for stock, orders and annual totals. |
| [Horse Trainer](city.html#ranch) | Follow the trainer to the corral. Inspect the ranch for its herd and wheat. Hungry horses die and a shortage of staff reduces the herd the ranch can support. |

### Give orders

- Right-click a Granary or Storehouse. Click a good’s order to cycle through **Accept**, **Get**, **Empty** and **Don't Accept**. The arrows set the maximum number of loads. **Refuse all** stops incoming deliveries. Get and Empty require at least half the normal staff. A Get cart can cross clear land to shorten its trip. It leaves another building’s Get stock alone.
- Press **D** to check local inventory and active imports and exports. Click a stockpiling button to reserve the good. This stops new vendor purchases, industrial use, construction deliveries and sales. Peddlers can still sell goods already at their stalls. Once a load reaches an export bay, it stays reserved for traders even if you stop selling.
- Press **4** in the [sandbox](city.html#sandbox). Choose **Trade**, then select a partner. A [Trading Post](city.html#sandbox/post) needs road access. A [Pier](city.html#sandbox/pier) needs a straight shore with a clear shipping channel and space for a four-by-four office and bays beside a road. **Go to coast** moves the camera to the eastern shore. Right-click the post or Pier to enable individual orders and adjust limits. **Trade prices** shows 17 prices. Choose **More** to cycle through partners, then click a built facility’s city name to visit it.
- Choose **4 → Agoras**. Leave six straight road tiles and two clear rows on one side for a Common Agora or both sides for a [Grand Agora](city.html#sandbox/great). Place vendors in separate stalls. Food comes from Granaries and imports. Fleece, oil, wine and armor come from Storehouses and imports. Horse Trainers go directly to a [Horse Ranch](city.html#sandbox/ranch) built from **9 → Military Workshops**. Supply it with wheat and leave space for the corral.

### Evidence and limits

The [trade importer](tools/distribution.py) reads costs, labor, prices, partner goods and annual quotas from the supplied model files and Kleon save. The game loads the converted graphics and records locally. The manual’s Distribution chapter and the supplied program’s rules informed storage, purchasing and cargo limits. In active cities each caravan can exchange up to eight loads each way and each ship up to twelve. Food vendors collect up to eight loads and other vendors up to four. A cargo assistant unloads one load at a time.

The practice map unlocks four partners. Athens retains its dated offers and two land partners. Build 019 replaced the prepared elite customer in the market and ranch exercises with an occupied home that can change level. Timing, route choice, peddler coverage, household consumption, ship traffic and some sprite positions are approximations. Imports stop when the treasury cannot pay. The 26 historical screens cover earlier scenes. The [distribution tests](tests/distribution.cjs), [shipping tests](tests/sea.cjs) and preview use the game scripts with simulated page controls and Canvas. They do not establish frame accuracy against a native playthrough of these districts.

## Build 017 · Industry

[Play Wine and olive oil](city.html#industry) or [watch the 37-second preview](industry-017.mp4). Press **P** to run. The two workshops start partway through their first batches. Look for carts taking wine and oil to the Storehouse in the first ten seconds. Press **D** to check stocks.

| District | What to try |
| --- | --- |
| [Wine and olive oil](city.html#industry) | Follow the growers as they harvest grapes and olives. A full crew turns one load of fruit into one load of wine or oil in two months. |
| [Silver and copper](city.html#mining) | Inspect a miner or a deposit. The Mint credits the treasury with 100 drachmas per 200 units of silver. The Foundry supplies bronze. |
| [Wood and marble](city.html#materials) | Watch a lumberjack fell a tree. An ox team brings a block from the quarry to the Masonry Shop. The shop cuts eight loads of marble from the block. |
| [Armor and sculpture](city.html#workshops) | An Armory uses one load of bronze per load of armor. A Sculpture Studio needs four loads per piece. One sculpture occupies a full storage bay. |
| [Artisans](city.html#artisans) | Follow the artisan to the Hermes platform. A Storehouse starts with the materials for eight construction stages. Hold back wood in Distribution to stop work after the first stage, then release it to resume. |

**File** opens fresh districts. Switching scenes resets the city. Each exercise supplies a road, workers and workplaces. The fruit and bronze workshops have starting stock and partially completed batches. The preview shows the city canvas at normal speed with cuts between scenes and time skips for quarrying and construction.

### Build a supply chain

1. Open the [empty sandbox](city.html#sandbox). Place homes along the entrance road with **H**, then press **P** to let residents arrive. Provide a Maintenance Office and enough housing for the workers.
2. Press **3** to open Industry. Choose **Raw Materials**, **Workshops** or the Artisans’ Guild. The map shortcuts keep the selected tool active. **See industry** highlights workplaces and warnings. Cancel a tool with **Escape** before inspecting a worker or building.
3. For wine or oil, use **2** to plant vines or olive trees on meadow and build a Growers’ Lodge. Connect a Winery or Olive Press to the same road. Growers can deliver directly or use a Storehouse. The Foundry supplies bronze workshops in the same way.
4. Use **4** to build a Storehouse. Inspect it to choose which goods to accept. Stockpiling through **D** reserves supplies from new workshop deliveries, vendors, exports and construction. Goods already in workshops can still be processed.
5. Open **Workforce** from the Industry panel or press **G** in an Industry district. Click a priority to cycle through Normal, High and Low. Click **Shut down** to release an industry's workers. If the nearest Armory takes all the bronze, try suspending it until a sculpture is cast.

### Evidence and limits

The supplied model tables and graphics provide the nine building costs, staffing levels, footprints, animation sequences, resource icons and 1,744 figure and cart poses. The [industry importer](tools/industry.py) records the production thresholds from the supplied edition. The [regression tests](tests/industry.cjs) exercise placement, deliveries, worker shortages, capacity, recovery after interrupted trips and the city page controls. The 26 historical comparison views cover earlier gameplay. They do not measure these five districts against a native playthrough.

The opening Athens campaign keeps its original restrictions. The sandbox adds mineral locations and a quarry layout taken from a supplied tutorial, and uses the existing Athens forest. The workforce panel, worker routes, harvesting and regrowth timing, delivery choices and some animation positions are approximations. The [Hermes exercise](city.html#artisans) uses the supplied plan on a prepared platform with a modeled construction sequence. Sanctuary placement and divine benefits remain open. Build 018 adds Oil and Arms Vendors. All nine additions are rated **Partial** in the [inventory](buildings.html).

## Build 016 · Husbandry

[Play the fields](city.html#farms) or [watch the 29-second gameplay preview](husbandry-016.mp4). Press **P** to run. **File** opens any of the five practice districts. Each starts with workers, a connected road and storage. Fields and orchards begin near harvest. The flock has a mix of wool levels and the boat is nearly complete. The preview uses the city page's canvas at normal speed with cuts between districts.

| District | What to watch |
| --- | --- |
| [Wheat and vegetables](city.html#farms) | Carrots and onions come in during April. The wheat follows in July. Carts take food to the Granary. |
| [Grapes and olives](city.html#orchards) | Growers prune plants and pick grapes from October and olives from January. Unpicked fruit expires after three months. |
| [Sheep and fleece](city.html#flocks) | Shepherds shear sheep and carry wool to the Carding Shed. Carts deliver fleece to the Storehouse. |
| [Fish and urchins](city.html#fishing) | Follow the newly built boat to the fishing grounds. The gatherer stays in the shallows, dives, then returns to the quay. |
| [Boar hunting](city.html#hunting) | Hunters track boar, face charges and carry their catch back to the lodge. The herd replenishes over time. |

### Build from scratch

1. Open the [empty sandbox](city.html#sandbox). Press **2** for Husbandry. **Go to meadow**, **Go to shore** and **Go to boar** are sandbox navigation shortcuts. They keep the selected tool active. **H** selects housing and **R** selects roads.
2. Build homes along the existing road. Connect workplaces, storage and a Maintenance Office to the same network. Press **P** to let residents arrive. Right-click a workplace to check staffing and production. Use **Options** to speed up the calendar.
3. Place a [Wheat Farm](city.html#sandbox/wheat) on clear ground with purple flowers in its 3 × 3 footprint. A fully staffed field grows eight loads in a year. Planting late or employing fewer than ten workers lowers the yield. Drag to lay out multiple fields.
4. Drag vines or olive trees over meadow near a Growers’ Lodge. Plants need no road. A Carding Shed makes room for up to eight sheep. New sheep start with 50% wool and gain nine percentage points a month. New cities also allow eight goats per Dairy. The older street replays retain their four-per-Dairy allocation to keep the recorded routes stable.
5. Fisheries and Urchin Quays face the water automatically on a straight coast. The land side needs road access. Quays need a route through shallow water to an urchin bed. Hunting Lodges work best near the herd.
6. Press **D** to check stocks. Use a Granary and Food Vendor for food, or a Storehouse and Fleece Vendor for fleece. Storehouses take grapes and olives. Enable wheat explicitly to deliver it to a Storehouse. An enabled export order at a connected post has priority over local storage unless you stockpile that good.

### Evidence and limits

The supplied model files, text and graphics provide prices, job counts, labels, buildings, growing stages and directed figures. The harvest calendar comes from the supplied executable at import time. The game page runs independently. The [tests](tests/husbandry.cjs) cover the eleven tools, both harvest and distribution, lost access, undo, storage limits and menu interaction.

The opening Athens map has no boar, fishing or urchin points. The sandbox and five districts use added resource locations. Routing, grazing, breeding, combat decisions, worker scheduling and some animation anchors are approximations. The comparison history tracks the same 26 previously recorded views. It does not measure the new districts against a native playthrough. All eleven tools are marked **Partial**. Build 017 adds olive pressing and winemaking. Horse Ranch deliveries remain open.

## Build 015 · Hygiene and safety

[Play the safety district](city.html#safety) or [watch the 18-second preview](safety-015.mp4). All four exercises start paused. Press **P** to run. Inspect a home, worker or service building with no tool selected. Press **G** in these exercises to see coverage, staffing and incidents. In the campaign, **G** still opens goals.

| Exercise | What to try |
| --- | --- |
| [Patrols](city.html#safety) | Select **See hygiene**. Follow the healer and watch the columns grow as homes receive care. The cheese symbol marks a household that ate well last month. |
| [Fire](city.html#fire) | Select **Go to site** and resume. Watch a superintendent respond. Restart and clear the Maintenance Office before resuming to see an unattended fire. |
| [Quarantine](city.html#plague) | Inspect either affected house. Services continue during isolation. After two months, new families can move in again. |
| [Unrest](city.html#unrest) | Select **See unrest**. Watchmen reduce risk as they pass homes and can stop troublemakers they encounter. |

These are prepared practice cities. The street starts with 13 occupied Shacks and food. The exercises seed a fire, two infections or a history of unrest. No event is added to the opening campaign. The silent video records the same game canvas with simulated inputs.

### Build 015 overlay correction

[View the corrected unrest pillars](pillars-015.png). The live build draws columns at the depth of the leftmost tile of each building. The capital, shaft and pedestal use the original interface offsets and ten height levels. Hazard and unrest columns use white for levels 0–4, yellow for 5–6, orange for 7–8 and red for 9–10. An empty pedestal is level zero. The archived 015 snapshot predates this correction.

### Playing Athens

Press **5** for Hygiene/Safety. On Mortal, the [Infirmary](city.html#sandbox/infirmary) occupies 4 × 4 tiles, costs 56 drachmas and needs 11 workers. The [Watchpost](city.html#sandbox/watch) occupies 2 × 2, costs 32 and needs six workers. The [Maintenance Office](city.html#sandbox/maintenance) occupies 2 × 2, costs 16 and needs five workers. Place them beside a road connected to the city's entrance and provide enough residents to fill the jobs. Patrols turn back at roadblocks. A superintendent responding to a fire can cross them.

Use the magnifying glass in the Hygiene/Safety tab or choose **Help → Hygiene and safety** for the city report. Press **Tab** to switch between the radar and a local summary. Select **See hazards** to find buildings with high fire or damage risk. Tall red columns indicate urgent problems. A collapsed building leaves rubble and closes the undo history. Use **Clear Land** before rebuilding. Remote farms and districts on the far side of the road network may need another Maintenance Office.

### Evidence and limits

The five model files provide prices, staffing, fire and damage increments, crime increments and risk reduction. The game text supplies inspection messages, risk descriptions and walker remarks. The graphics importer reads the buildings, animated staff, directional walkers, fire and disease effects from the supplied local game. The browser uses only the generated data and project code.

- The original game visits a 5 × 5 area around each passing worker. Healer coverage starts at 96 service intervals and falls by one per interval. Superintendents reduce both hazards by 50 per affected footprint tile. Watchmen reduce crime by 50 per occupied home tile.
- The scheduler maps 16 service intervals to each 800-tick month. The model checks damage before fire. Risk above 800 calls for attention. At 1,000, damage causes immediate collapse and fire starts a timed emergency.
- Population, residents fed and healer access determine the hygiene target. The original population bonuses, plague probability bands, difficulty-dependent loss rates and crime thresholds are imported from the supplied tables. Plague removes residents and suspends new arrivals to affected homes for two months. Crime growth starts after the city reaches 350 people.
- Routes, staff allocation, incident targeting, responder timing, fire spread direction, the random sequence, meal accounting and some panel layouts are approximations. Sentiment now includes employment, food, debt and tax policy. The sandbox also models cultural coverage and victories at home. Wages, military absence, theft and vandalism against elite homes remain unfinished. The 26 older comparison screens do not measure the new exercises.

## Building inventory

Open the [building inventory](buildings.html) or select **File → Building inventory** in the city. Search by name, commodity or model slot. Select a row to compare its role, requirements, original model values, Athens permissions and current implementation. Follow related records to trace a supply chain. **Try in sandbox** starts a fresh test with that tool selected. The [CSV](buildings.csv) contains all 221 records with the ten building fields for each of the five difficulties.

| Scope | Choices | Playable | Partial | Icon only | Missing |
| --- | ---: | ---: | ---: | ---: | ---: |
| Zeus | 81 | 21 | 59 | 0 | 1 |
| Poseidon | 46 | 0 | 0 | 0 | 46 |

These are construction choices, including roads, animals, trees, vendor stalls, decorative variants and named sanctuary layouts. The remaining 94 records cover housing stages, compound parts, menus, editor entries, controls, unused slots and an alternate wharf label. A playable rating means the central action works. A partial rating means the tool is usable with known omissions. Neither rating establishes exact behavior. The **Review** field assigns the next planned area of work.

### What the opening permits

- [Infirmary](buildings.html#76) and [Watchpost](buildings.html#124) are allowed in both original Athens parent-city episodes. Both controls now place working buildings in the opening and the sandbox. Athens and the sandbox support Gazebos and dragging Parks.
- [Wheat Farm](buildings.html#31), [Sheep](buildings.html#40), [Carding Shed](buildings.html#41), [Olive Tree](buildings.html#36) and [Growers’ Lodge](buildings.html#37) are available in the sandbox and practice districts. The local production table in both episodes offers cheese only. A merchant can bring in [fleece](buildings.html#69) without unlocking sheep. The existence of a commodity in a storehouse does not establish a working domestic industry.
- The [Trading Post](buildings.html#62) and [Pier](buildings.html#60) share a permission. Each still needs a suitable trading partner. Athens has two land partners. The sandbox also has two sea partners. The [Palace](buildings.html#117) and [Hero’s Hall](buildings.html#125) are locked in the original opening. The second parent-city scenario permits them, subject to city and event conditions. That scenario is currently reference data.
- The rebuild offers 20 construction tools in the starting Athens menus. Trade, fleece and earned monuments unlock later. Another 57 tools can be exercised separately. The roadblock currently costs zero in the rebuild and 3 drachmas in the Mortal table. Water Crossing is the remaining missing Zeus construction choice.

### Try a building

Open the [sandbox](city.html#sandbox) or select **File → Building sandbox**. This fresh Athens map starts with its original roads, 100,000 drachmas, Mortal prices and four trading partners. Press **P** to run or pause, **G** for sandbox help and **Z** to undo a placement. Switching scenes resets the current city. Inventory links open a new tab so the current game can stay open.

1. [Start with housing](city.html#sandbox/house). Drag a row along the road and resume. Add a Fountain with road access and wait for immigrants to arrive and take jobs.
2. [Test a Dairy](city.html#sandbox/dairy). Place it near the road and meadow, then select goats under Husbandry. The herd needs a Dairy within reach.
3. [Build a Common Agora](city.html#sandbox/agora) beside six straight road tiles. Put vendors on vacant stalls. They still need workers, stock and routes to deliver goods.

All 80 implemented tools use the city's existing placement and simulation rules. The empty sandbox has no scheduled invasions, campaign objectives or free cargo. The Elite Housing and Tax Office inventory shortcuts open a prepared city with supplies and a Palace. The [Monument shortcut](city.html#sandbox/monument) starts with one Population Monument to place. Use the [Theseus exercise](city.html#theseus) for a prepared Hall, supplies and the monster encounter. Reopening the sandbox resets it.

### Inventory sources

The inventory matches five model tables by physical position against text group 28. Each table prints 10 on the Foundry row. Slot 10 is Abandoned Residence and the Foundry is slot 50. Both the printed ID and physical slot are preserved. Base dimensions and image groups come from the supplied executable's static tables. The preview may show one section of a compound or a shared field sprite. The fallback is labeled as a category icon. Layout bounds for large monuments come from their supplied layout files.

The Athens permission checks use the first two scenario records, local production, myth records and live conditions. The importer cross-checks the first record against three supplied Kleon saves. A campaign permission is separate from the current browser menu and from live city conditions. The detailed notes identify manual sections and references. Timing, path choice, material quantities and exact placement conditions still need gameplay comparisons.

## Start Athens through the Ages

1. Click **Play Zeus**. Type or paste a leader name or click **Choose name** for one of the 84 names in the supplied roster. Select **Continue**.
2. Select **Adventures**. Choose **Athens through the Ages** on the third row and click **Begin Adventure**. The ten entries have descriptions. Only Athens opens a playable city.
3. Listen to the **Unlikely Beginnings** briefing. Use the arrows to select a difficulty and click **To the city**. The default is Beginner. The five price tables charge 10, 15, 20, 25 and 30 drachmas per housing plot from Beginner to Olympian. Difficulty also affects how far the Minotaur can see walkers. Housing and tax rules also use the selected difficulty. Some other systems still use the Mortal model.
4. You start in February 800 BC with 15,000 drachmas. Press **P** to pause or resume, **Tab** to switch between Population and the radar, and **M** to toggle sound. Drag the terrain to find the road. Press **H**, then drag parallel to the road to lay multiple plots. Right-click to leave the tool. Press **Z** to undo.
5. The green checkmark or **G** opens Episode Goals. Choose **Briefing** there to read your orders again without restarting. Thermopylai and Marathon send letters in April and July of 800 BC. The message scroll lets you read them again. **File → Main menu** leaves the city. Names, construction and messages last only for this session. Reloading starts a fresh scene.

You can also use **Enter** for the main action, **3** to select Athens on the adventure list and **Escape** to go back. [Direct city entry](city.html#athens) skips the briefing and uses Kleon on Beginner. [The Culture district](city.html#culture) is a separate demonstration with an established population.

## Knossos and the Minotaur

[Try the Knossos decision](city.html#knossos) or choose **File → Knossos invasion**. The July 800 BC letter is still open as August begins. The city clock waits for a decision. Pay 525 drachmas to see Marathon’s letter, then dismiss it to read the receipt. Open the message scroll to reread the decision. Rereading a letter cannot spend money. An unaffordable payment leaves the decision open.

[Find the Minotaur](city.html#minotaur) or choose **File → Minotaur in city**. Click **Go to site of event** to center the view on the creature. The red bull in the sidebar finds it again. The two shortcuts start separate reconstructions with 160 residents and estimated household assignments. To play through the complete sequence in one city, start in [Athens](city.html#athens).

The dated letters, payment amounts, creature location and animation frames come from the supplied game, saves and captures. The clock follows the visible calendar in that run. It can be a month ahead of the letter date. In the second year the March warning appears in April. The April demand for 75 drachmas and the May receipt appear in May 799 BC.

The recorded player paid both times. **Fight** uses an estimated defense of one per eight residents living in hovels or better. Confirming surrender or losing the first defense ends the episode. Losing the second changes the city’s status. Victory Monuments now become available when the city repels or pays off invaders. Tactical combat and recurring tribute remain unfinished.

### The Minotaur in the meadow

[Open the Minotaur encounter](city.html#encounter) in a new tab and press **P**. You can also choose **File → Minotaur encounter** to replace the current city with this exercise. Three huts, a Dairy and a goat are deliberately exposed along a road. With no intervention the population falls from 184 to 160 as the Minotaur destroys the huts and the Dairy. [View four frames of this encounter](minotaur-012.png).

* Right-click the Minotaur to check losses. Click the red bull or press **8** and choose **Minotaur** to center the view.
* Right-click rubble to see the former building. Select **Clear Land**, clear each affected tile and rebuild. Destruction closes the undo history. Later construction can still be undone.
* The normal [Athens episode](city.html#athens) starts without this farm. Its resident Minotaur patrols the western meadow and returns home. An empty meadow can stay quiet for the whole episode. The recorded College collapse predates the creature. Fire and spontaneous collapse are separate systems and remain unfinished.

The Athens adventure sets aggression to passive. Local checks still run. Walkers and livestock have priority. The five difficulty tables give them detection ranges of 3, 5, 5, 6 and 8 tiles. Building searches use a variable radius of 2 to 5 tiles from the building origin. Nearby targets draw a close attack. A bolt aimed at a more distant walker can miss or hit a different target. Lost carriers take their cargo with them. A destroyed workplace loses its jobs and a destroyed house loses its residents and pending arrivals.

Two saves supply one outward and one returning route. The game retraces the missing halves, then picks new local destinations. The attack and casting frames, dust, sounds and five-bit transparency come from the supplied data. The random sequence, exact timing and choice among nearby targets are reconstructions. The original recordings show the creature patrolling but do not show this destruction sequence. A casualty counts as a job, group or animal. Displaced residents leave the population count without individual departure animations.

### Theseus and the Minotaur

[Start the hunt](city.html#duel) and press **P**. The camera follows Theseus from his Hall into the meadow. When the Minotaur falls, the view stays on the battlefield until the victory letter appears. [Watch the 22-second preview](theseus-013.mp4) recorded from the new game.

The Hall and Palace are disabled in the original opening episode. Both become available in the next Athens parent-city episode, *Breaking the Bonds*. Build 013 provides a separate exercise on the Athens map with a prepared district, 232 residents and stocked warehouses. It uses the returning city's permissions for these buildings. It does not play the full chapter or require a previous save. Open each exercise in a new tab to keep another city running.

1. [Build the Hall](city.html#hall) to start at the original notification. Close the letter, choose the Hero’s Hall button on the **Mythology** tab and select Theseus. Place the rear corner of the Hall at the top of the empty square between the gardens. Right-click it to read the requirements. The Hall has a 4 × 4 footprint and costs no drachmas.
2. [Send for Theseus](city.html#theseus) starts with the completed Hall open. The checks use a Palace nearby, appeal above 60, a protective ring of walls and a Gatehouse, 32 slabs of marble and 16 amphorae of wine. The Hall also needs a connected road. Try clearing part of the wall, then inspect the Hall again. **Z** undoes a removal. The Administration, Military and Aesthetics tabs offer the Palace, walls, Gatehouse, gardens and columns in this exercise.
3. **Send For Theseus** consumes the required goods once and starts the clock. His arrival takes one to three changes of month. Close his arrival letter or choose **Go to site of event**. He travels from the entrance through the Agora and Gatehouse, enters the Hall, then hunts the Minotaur. Use **Options → Four times speed** to shorten the journey. Dragging stops camera tracking. Press **8** and choose **Theseus** to find him again. **See immortals** hides ordinary buildings and travelers.
4. The Minotaur turns away from other targets at close range. The matched pair fight automatically on adjacent tiles. A countdown starting at 300 determines the outcome. The Minotaur falls, remains visible for 128 simulation ticks, then disappears. The original victory letter and music follow. Theseus patrols the roads and returns to his Hall.

The Hall, statue, brazier, poses, sounds, message text, requirement table and campaign permissions come from the supplied game. The district layout and camera tracking are specific to this exercise. Placement of the Hall panel, sprite alignment, exact route choices, attack synchronization, wall graphics and patrol behavior still need a native recording for comparison. This earlier exercise retains the one-tile gate. Build 021 adds a rotating gate, hero selection and quests in separate exercises. The 26 archived comparisons cover earlier scenes. No original duel video was available for a visual score.

## Complete Unlikely Beginnings

**[Try Homesteads](city.html#homesteads)** or reload the current build and choose **File → Homesteads**. This exercise starts in February 799 BC with 480 people in 20 hovels, 15 loads of fleece and 12 loads of fish. Select **Set aside** on each of the first two lines and confirm each shipment. Choose **To the city**. The Agora distributes the remaining fleece and families move into the new space. With both shipments set aside at the start, the exercise now ends in April 799 BC, about 38 seconds at normal speed. Individual unloading delays the new arrivals past the March check. Press **G** to see how many people qualify. The clock stops while the panel is open.

For a new city, start from the main menu. One route through the first episode is as follows.

1. Build at least 16 homes with road access. Each Homestead holds 32 residents. The tested route uses 20 lots on two sides of a road with a three-tile-wide strip of Parks behind each row. This layout won in July 799 BC with 544 qualifying residents on Mortal. Connect fountains, a College and a Podium. Supply food through Dairies with goats, a Granary and a Common Agora with a Food Vendor. Provide Maintenance Offices for the neighborhood, the northern road and the distant meadow. The tested route uses four offices.
2. Place a Storehouse beside a road and connect a Trading Post for Thermopylai after its April letter. Right-click the post to start buying fish. Press **D** and stockpile fish so the Agora leaves the shipment available. In **G**, select **Set aside** once 12 baskets are available. Stop stockpiling fish if you want to feed the district with later imports.
3. Reserve 600 drachmas for the two Knossos demands to follow the recorded route. When Thermopylai offers fleece in November, enable buying it. Open **4 → Agoras** and put a Fleece Vendor on an empty stall in your existing Agora. A buyer collects fleece and the peddler takes it to nearby hovels. Right-click a home to see its supplies and what it needs. Keep buying until you can set aside 12 skeins for the colony.
4. The episode checks for both shipments and 500 residents of qualifying homes at the turn of the month. Empty beds do not count. The victory panel uses the first episode’s text and narration. **To the city** returns to the same city for continued play. There is no transition to episode two yet.

**Storage controls** are available by right-clicking a Granary or Storehouse. Click each order to cycle through Accept, Get, Empty and Don't Accept. A Storehouse has eight bays with up to four loads of one commodity per bay. Right-click a vendor to stop or resume purchases. Press **D** and choose which goods to stockpile. This blocks new purchases by vendors and exports. Goods already at an Agora may still reach homes. **Set aside** permanently removes a full shipment from city stocks.

The supplied tutorial save has 13 Homesteads carrying six to eight fleece units. The historical Homesteads exercise keeps its earlier eight-unit cap, refill at four units and monthly fleece consumption. The playable Athens episode uses the Build 019 rules. Delivery priorities, staffing, worker positions, the layout of the new dialogs and eligibility of uncommitted goods at a Trading Post for colony shipments still need comparison with a running original. Wine can reach a vendor but has no household consumers in this episode model.

The title movie, Poseidon, editor, custom adventures, tutorials and save slots are unavailable. The three Open Play entries use a shared painting because their illustration identifiers are zero. Logo timing and some later Population panel messages are estimates.

## Trade with Thermopylai and Marathon

[Try the Trading Post](city.html#orders) or start it from **File → Trade orders**. This separate February 799 BC demonstration starts with 160 residents. The checkmark at the bottom right of the orders panel closes it. Press **P** to pause while building, then **R** for roads. Place one road tile in the gap between the highway and the left side of the blue tower. Right-click to leave road mode. Right-click a storage bay to confirm road access and staff. Close the orders and press **P** to resume.

At normal speed the first pair of merchants should arrive within 25 seconds if you connect the road immediately. The two purchases together cost 192 drachmas. Check the annual counts to see both loads of fish and both loads of fleece, even after food leaves for the Granary. An open order panel suspends the simulation.

* In a new Athens game use **4 → Trade** in Distribution after receiving the April letter. Place one four-by-four post per partner. Fish is available from Thermopylai. The July letter brings Marathon. A November notification adds fleece to Thermopylai.
* Click the buying or selling button beside a commodity to change the order. The arrows adjust the stock limit by one load. Imported goods cost money on arrival. The fifteen storage bays each hold up to four loads of one commodity. Annual trade totals restart in January. A post needs both workers and a road connected to the entry point.
* Imported fish and wheat can feed the district. Workers move food to a Granary or a Food Vendor. Turn on selling for wheat at Thermopylai or fleece at Marathon to transfer goods between the posts. A conflicting order prompts you to stop the previous purchase or sale. A Storehouse can accept wine and fleece.

The supplied manual covers trade on pages 74 and 76–80. The January and May saves establish a 135-tile route, a pair of merchants 17 tiles apart, and two pack animals trailing each merchant by 23 steps each. The historical Trade orders demonstration retains a 2,210-tick interval and two loads per merchant for comparison. The campaign and sandbox use the new cargo rules. Departure times, handling of mixed orders and re-export dates remain estimates. Marathon’s rows come from the campaign and saves. Connected deliveries have been tested in the browser independently of the unconnected original recordings.

[Compare the trade screen](index.html#compare/008/orders). The 512 × 400 orders panel in the February comparison matches every recorded pixel. The complete window includes additional differences in the terrain, housing overlay, radar and notices. The collapsed College is reconstructed from the saved terrain flags and the original rubble sprites. The cause of the collapse remains unverified.

## Play the Culture district

The [live district](city.html#culture) starts with 160 residents, food on its way from the Granary, and a working College and Podium. Watch the philosopher walk down the road while a peddler takes cheese to the houses. Seven huts become shacks and then hovels. The first upgrades finish around 12 seconds into the demonstration at normal speed. The new vacancies let additional families move in. Click a building or right-click its base with no tool selected to inspect it.

* Open **Culture** with **7**. Click the scroll for **College** and **Podium** or the masks for **Drama School** and **Theater**. Schools and venues need workers and a road connection. Performers travel to a venue first. Performers leaving a working venue bring culture to homes along the route.
* Click **See philosophers**, **See actors** or **See all culture** to see covered homes. Press **Space** to toggle the last special view. **Tab** switches between the radar and census. **1** through **0** and **-** select the eleven tabs.
* Drag the map, use the arrows or click the radar to navigate. **Ctrl + F1** through **Ctrl + F4** store locations for this session. The matching function key returns to a saved view if your browser passes it through to the page.
* **P** pauses and resumes. Click **Options** for speed. **H** selects housing and **R** selects roads. Drag to lay multiple plots or road tiles. **Escape** or right-click cancels a tool. **Z** undoes a build, roadblock or removal. Roadblocks turn roaming walkers back. A person heading for a specific destination can pass through.
* **File** changes scenes and discards current edits. [Opening terrain](city.html#entry) starts with an empty city. [Philosophy menu](city.html#philosophy) and [College and Podium](city.html#venues) are paused March reconstructions from the supplied recordings. The open menu temporarily hides the pause banner. Press **P** to run.
* [The building lab](play.html#culture) keeps its earlier controls, including **P** for pan, **Space** for pause, a full palette, and a **Follow** button. It shares the simulation with the city screen.

### Evidence and limits

The Mortal model supplies the prices, staff counts and the hovel requirements of food, water and 15 culture, with room for 24 people. The supplied manual describes the distinction between destination and roaming walkers on page 30, training and performance on pages 105–110 and key bindings on page 190. The March captures show 74 people, 14,288 Dr before construction and 14,214 Dr afterward. Individual March occupancies are estimates. The running example combines the later food-delivery scene with the March building locations.

One recent culture visit counts as 15 points here. Walker choices, service duration, the upgrade delay, theater animation placement and the grace period before a downgrade remain estimates. Clear Land removes player structures or added pavement. Clearing and roadblocks are free in this build. The interface covers the tested categories and a subset of the original advisors. The menus, alerts and information panels have working subsets or simplified equivalents. Camera rotation, the world map, housing beyond Homestead, further events, tactical battles, the next episode and save/load remain unfinished. The comparison page loads the captures. The two playable pages use only the decoded game data and new code.

## Feed the district

Start with **[Food delivery](play.html#delivery)**. The vendor and assistant are returning with cheese. A peddler leaves the Agora and serves the houses along the road. Watch the seven huts nearest the market turn into shacks. Select **Shacks** to return to the housing street, then click a home in Pan mode or right-click it for food, water and occupancy. **Space** pauses or resumes time. **Reset** replays the selected scene.

* [Granary pickup](play.html#supply) begins earlier. The buyer is partway along the 53-tile walk to a Granary holding 100 units of cheese. Use **Follow** to track deliveries. Drag the map to stop tracking.
* [Western dairy](play.html#dairy) shows the goats and goatherds. A loaded cart uses a 192-tile road route to the Granary. The numbers above the map show cheese stored at the Dairies, Granaries and Agoras. Select a location to visit it. Cheese in transit appears with the courier.
* Select **Agora** and **Stop buying food** to suspend new purchases. The peddler can still distribute existing stock. **Resume buying food** makes the vendor look for more.
* [Place goats](play.html#pasture) starts paused with a single Dairy. Choose flowering meadow tiles. For a working district you also need occupied homes and a road connecting the Dairy, Granary and Agora. Put a Food Vendor on one of the Agora’s three paved stalls. Fountains send out water bearers. A Maintenance Office sends a superintendent.

### What comes from the original

The January Athens save supplies the 20 occupied homes, building and goat locations, Granary inventory, and buyer’s position and destination. The replay rebuilds the relevant street and omits unrelated buildings, campaign events and finances. The starting treasury uses the reconstructed building costs. Food delivery advances this setup by 25 simulated seconds so the vendor is close to home. This is a working simulation and the clock does not reproduce the original month-by-month chronology.

The Mortal model specifies building prices, job counts, eight residents per hut and sixteen per shack. The manual describes the roles of the food vendor, peddler and water bearers on pages 30, 70–73 and 91. The May save identifies exactly which seven homes became shacks. The tests compare the simulated homes to that list. The delivery code decides which houses receive food from their location along the street.

Staff allocation, grazing, milk production, cart loading, patrol range, consumption, portions, timing and the grace period before a hungry shack reverts to a hut are estimates. The first shipment gives six occupied huts 16 units each and a seventh 4. Excess residents are removed on downgrade. The district without culture stops at shacks. Building collapse is not simulated.

## Inspect road traffic

Open [Behind Dairy roofs](city.html#roofs) or [Along the street](city.html#street). Both start paused. Press **P** to resume and reload to replay. The first places three Dairies in front of a road. Watch the goatherds pass behind the roof ridges. The second runs the food district until a water bearer and a peddler pass between the homes. Both examples run the normal simulation.

The renderer sorts raised buildings, walkers and animals by position on the ground. It draws paving and vacant plots first. Each walking animation uses a contact point estimated from its shadow across a full stride in each direction. The northeast immigrant group and merchant caravan use offsets measured in the original recordings. Companions, assistants and cart pushers follow the preceding road segments around turns. The tests check the visible pixels at the roofline and the center of the shadow over a stride on both street diagonals.

## Watch the first families

Open **[First arrivals](play.html#arrivals)**. The live test starts on the three vacant plots saved in Athens. Families enter from the southwest, travel along the road and turn onto a plot. Population increases only when they reach home. **Reset** replays the test. **Follow** centers the camera on travelers. Pan to stop following. **Space** pauses or resumes time and the speed button cycles through 1×, 2× and 4×. Hover over a plot to inspect occupancy.

The [First arrivals comparison](index.html#compare/latest/arrivals) and [Occupied huts comparison](index.html#compare/latest/huts) use the original game recording at two moments. The live camera includes a longer stretch of the entry road. The comparison crops show the same area in both images.

| Seconds in the recorded test | Population | What to look for |
| --- | --- | --- |
| 11.2 | 0 | Three carts with companions approach the plots. |
| 12.2 | 8 | Two huts stand beside the road. |
| 14.9 | 12 | All three plots have huts. |
| 23.3 | 20 | Two more groups have arrived. |
| 28.0 | 24 | Each hut houses eight people. |

The browser uses the supplied save’s entry and plot coordinates and the Mortal model’s hut capacity. The walking cycle has 12 frames in eight directions for each of the two sprites. Timing and cart spacing were calibrated against the three-plot recording. Other layouts use shortest road paths and estimated departure times. Larger batches use an estimated mix of party sizes based on a later Athens save.

## Compare

1. Choose a checkpoint. Build 012 includes 26 comparisons. [Minotaur patrol](index.html#compare/012/patrol) measures one 170 × 170 pose and meadow. [Inspect the ruins](index.html#compare/012/rubble) measures the 464 × 256 information panel. Build 011 includes 24 comparisons. [Knossos](index.html#compare/011/knossos) and [Minotaur](index.html#compare/011/minotaur) measure just the 832 × 240 letter panels. Build 009 pairs 22 views, including [Storehouse preview](index.html#compare/009/store), [Agoras menu](index.html#compare/009/agoras) and [Trade orders](index.html#compare/009/orders). The six views added in Build 007 are [Main menu](index.html#compare/007/title), [Leader registration](index.html#compare/007/leader), [Adventure menu](index.html#compare/007/menu), [Campaign selection](index.html#compare/007/campaign), [Briefing](index.html#compare/007/briefing) and [Enter Athens](index.html#compare/007/athens). A hollow dot and **Ref** indicate a native recording without a browser comparison for that build.
2. Select **Side by side**, **Wipe** or **Difference**. The first two let you inspect shapes and color. The last shows black for identical pixels. Select **Full frame** for the complete original screen, including the interface.
3. Choose a build to see how the same test changed. The [Progress view](index.html#progress) lists all results and links back to each image pair.
4. Choose **Open screen** or **Open map** to try the latest code. The comparison images are frozen snapshots. Editing the interactive map leaves those snapshots unchanged.

## Try a placement in the building lab

Open [Road mode](play.html#road) or press **R**. Click clear ground for one tile or drag to lay a stretch. Each new tile costs 2 Dr. Existing roads connect at no extra cost. A red preview means the whole route is blocked or unaffordable. Press **Z** to undo one click or an entire drag. Press **P** or select **Pan map** and drag to move the camera. Arrow keys move the map while a build tool is selected.

Open [play.html](play.html) and select **Empty street**. Drag Common Housing parallel to the diagonal road, starting from the upper right and moving toward the lower left. Ten plots cost 150 Dr on Mortal. Release to place them. A road must connect the plots to the southwest entrance before families set out. The housing and market comparison presets start paused. Use Esc or right-click during a drag to cancel and Z to undo.

**Market district** shows a Trading Post with fifteen empty storage bays and a Common Agora with a Food Vendor. To build an Agora, select the first stall tile of a two-tile-deep strip beside six straight road tiles. Select Food Vendor and then one of the three paved areas. Switching views or reloading discards edits. No previous save slots are used.

The construction and time controls belong to the test interface. A street or district starts from explicit coordinates and test actions.

## Files and measurement

| Location | Role |
| --- | --- |
| [reference](reference/) | Twenty-three original Windows screenshots and two unedited frames from the three-plot recording. The opening, arrivals, district, supply, events, threats and culture files list their checksums and those of the native save and sprite sources. The origin file lists checksums of the screenshots, executable, campaign, model and sprite sheets. The camera file stores numeric camera and calendar fields from six original saves. |
| [data](data/) | The decoded 228 × 228 Athens map, terrain, building, interface, lettering and walker atlases, arrival and district data, five sets of construction prices, the ten adventure descriptions, menu artwork, Athens briefing and victory narration, button sound, trade routes, inventory and housing data. |
| [src](src/) | New front end, map projection, placement, simulation, interaction and comparison code. The interactive page never reads the screenshots. |
| [milestones](milestones/) | A dated description, renderer source, measured browser images, counts and file hashes for each build. Build 001 is the first render from this project. Build 002 adds the interactive test page. Build 003 adds roads and separates map navigation from construction. Build 004 adds families, huts and two comparisons. Build 005 adds food and water services, shacks and three building comparisons. Build 006 adds the city interface, two culture service chains, hovels and two full-window comparisons. Build 007 connects the five opening screens to a new city and adds two dated letters. Build 008 adds merchants, regional trade and the orders comparison. Build 009 adds the Storehouse, vendor stalls, Homesteads, colony shipments, the first victory and two full-window comparisons. Build 010 corrects road alignment and roof occlusion. Build 011 adds the Knossos decisions, the Minotaur patrol and two letter panel comparisons. Build 012 adds local attacks, destruction, an exposed farm exercise and two comparisons. Build 013 adds the Theseus exercise, Hall checks, summons, pursuit, combat and return patrol. Build 014 adds the building inventory, campaign permissions and a separate sandbox. Build 015 adds safety services, patrols, risks, inspections and four practice scenes. Build 016 adds farms, orchards, fleece, coastal gathering, hunting and five practice districts. |
| [tools](tools/) and [tests](tests/) | Import, render, compare, check and record. |

The city page presents a 1024 × 768 canvas. The five opening screens render at 800 × 600 before scaling to this size. The two Culture comparisons, paused Athens entrance and orders comparison cover the full city window. The same entrance recording also supplies the earlier terrain comparison. The map renderer is 838 × 738. Nine comparisons align the origin with (0, 30) on the 1024 × 768 original. For the two population captures the comparison removes the 28-pixel title bar and scales the game window to its native 800 × 600 resolution. It then accounts for the camera offset of 285 pixels horizontally and 45 vertically. Each score is the proportion of pixels within a combined absolute RGB difference of 30 in the indicated region. The exact matches, crop rectangles and counts are in each build’s scores.json. Shared scenes use identical regions across builds. The camera for the opening comes from the adventure file. Other views use coordinates determined from the captured roads and buildings.

The first version draws map tile IDs using eight times the original five-bit color values. The second selects grass variants using the map's variation field and uses two global display curves estimated from the capture palette. Build 003 adds interactive road placement without changing those six reference scenes. The road tool tries the longer axis first and checks the other bend if blocked. This routing has no original recording for comparison yet. These visual measurements use the same reference scenes that guided calibration. Gameplay accuracy needs separate tests. The market scene has no construction foundations. The housing tests omit the original floating cost text. Build 006 extends the grass variation ranges and uses RGB555 masks for previews. Multi-tile grass patches, radar markings and alert text still show differences.

## Development

For verification with Python 3, Node and @napi-rs/canvas, run the following in this folder. The supplied Mac runtime includes the Canvas package. The test scripts use simulated browser controls and Canvas. A separate browser check for Build 007 went from the main menu through leader registration to placing ten plots on Mortal. The test scripts also check the briefing, prices, audio commands, calendar and archived letters. Build 008 was checked in a browser by connecting the opening post and confirming both imports and cash spent. Automated tests cover disconnected roads, re-routing, worker availability, payment, limited storage, annual trade limits, food deliveries and exports. The Build 009 test in `tests/supplies.cjs` builds an empty Athens from ordinary construction commands, trades for both goods and reaches the episode ending. A separate browser playtest used the 480-person Homesteads exercise and confirmed all three goals after the ending.

```sh
sh tools/check.sh
```

Record a new snapshot after changing the implementation with `python3 tools/record.py "Short build title" "Describe the change"`. It uses the next available build number, checks earlier manifests, renders the same scenes and updates the offline history. Each frozen directory stores source files and images. To recreate an old render, copy that build’s source contents and the reference folder into a fresh directory, regenerate data using the matching original files, then run `node tools/measure.cjs` there. Build 001 contains the map renderer only.

Run `python3 -B tools/buildings.py "$GAME" --check` to validate the inventory, preview atlas and CSV against the supplied game folder without writing files. Its save checks use A12entry, autosave_history and A12may799 in Save/Kleon.

The optional import commands below require paths to the supplied game and the original frame directory. The captures and decoded data are already present, so these steps are only for a fresh rebuild. None of the import tools launches the executable.

```sh
python3 tools/inputs.py "$GAME" "$FRAMES"
python3 tools/cameras.py "$GAME"
python3 tools/terrain.py "$GAME"
python3 tools/atlas.py "$GAME"
python3 -B tools/walkers.py "$GAME"
python3 -B tools/interface.py "$GAME"
python3 -B tools/fonts.py "$GAME"
python3 -B tools/frontart.py "$GAME"
python3 -B tools/story.py "$GAME"
python3 -B tools/tradedata.py "$GAME"
python3 -B tools/housing.py "$GAME"
python3 -B tools/goods.py "$GAME"
python3 -B tools/events.py "$GAME" "$CAPTURES/reference12/original"
python3 -B tools/minotaur.py "$GAME" "$CAPTURES/reference12/original"
python3 -B tools/theseus.py "$GAME"
python3 -B tools/heroart.py "$GAME"
python3 -B tools/civic.py "$GAME"
python3 -B tools/buildings.py "$GAME"
python3 -B tools/safety.py "$GAME"
python3 -B tools/safetyart.py "$GAME"
python3 -B tools/husbandry.py "$GAME"
python3 -B tools/cropart.py "$GAME"
python3 -B tools/farmwalk.py "$GAME"
python3 -B tools/industry.py "$GAME"
python3 -B tools/industryart.py "$GAME"
python3 -B tools/industrywalk.py "$GAME"
python3 -B tools/guildart.py "$GAME"
python3 -B tools/distribution.py "$GAME"
python3 -B tools/marketart.py "$GAME"
python3 -B tools/marketwalk.py "$GAME"
python3 -B tools/seaart.py "$GAME"
python3 -B tools/residential.py "$GAME"
python3 -B tools/homeart.py "$GAME"
python3 -B tools/festart.py "$GAME"
python3 -B tools/gamewords.py "$GAME"
python3 -B tools/forces.py "$GAME"
python3 -B tools/warart.py "$GAME"
python3 -B tools/godart.py "$GAME"
python3 -B tools/shrineart.py "$GAME"
python3 -B tools/champions.py "$GAME"
node tools/meadow.cjs "$CAPTURES/reference12/original"
python3 -B tools/supply.py "$GAME" "$CAPTURES/reference12/original"
python3 -B tools/opening.py "$GAME" "$CAPTURES/reference12/original"
python3 -B tools/culture.py "$GAME" "$CAPTURES/reference12/original"
python3 -B tools/arrivals.py "$GAME" "$CAPTURES/reference10/original/run2"
python3 -B tools/district.py "$GAME" "$CAPTURES/reference12/original"
```

The development tools were verified with Node 26 and @napi-rs/canvas 0.1.100. Pixel counts can vary with display color conversion. Raw saves and the original executable stay outside this folder.
