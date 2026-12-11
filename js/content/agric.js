// Agricultural Science (JSS 1 - SSS 3).
import { rnd, pick, pad } from './helpers.js';

// Average gestation (pregnancy) lengths taught in school, in days.
const GESTATION = [['cow', 283, '9 months'], ['goat', 150, '5 months'], ['sheep', 150, '5 months'], ['pig (sow)', 114, '3 months, 3 weeks, 3 days'], ['rabbit (doe)', 31, '1 month']];

export default {
  id: 'agric', name: 'Agricultural Science', icon: '🌾', color: '#65a30d',
  topics: [
    {
      id: 'intro', title: 'Agriculture & Its Importance', icon: '🚜', grades: [7, 10],
      learn: 'Agriculture is the cultivation of crops and rearing of animals for human use. It provides food, raw materials for industries, jobs, foreign exchange and income. Subsistence farming feeds the farmer’s family; commercial farming produces for sale.',
      q: [
        ['Farming mainly to feed the farmer and his family is…', ['Subsistence farming', 'Commercial farming', 'Plantation farming', 'Mechanised farming'], ''],
        ['Farming mainly to produce for sale is…', ['Commercial farming', 'Subsistence farming', 'Shifting cultivation', 'Nomadic herding'], ''],
        ['Which is NOT an importance of agriculture?', ['Causing pollution', 'Provision of food', 'Provision of raw materials', 'Employment'], ''],
        ['Clearing a piece of land, farming it for some years, then leaving it to regain fertility is…', ['Shifting cultivation (bush fallowing)', 'Mixed farming', 'Crop rotation', 'Irrigation'], ''],
        ['Growing crops and rearing animals on the same farm is…', ['Mixed farming', 'Mono-cropping', 'Pastoral farming', 'Horticulture'], ''],
        ['Growing two or more crops on the same piece of land at the same time is…', ['Mixed cropping', 'Mono-cropping', 'Crop rotation', 'Bush fallowing'], ''],
        ['The use of machines such as tractors for farming is…', ['Mechanisation', 'Irrigation', 'Fallowing', 'Mulching'], ''],
        ['Supplying water to crops by artificial means is…', ['Irrigation', 'Drainage', 'Mulching', 'Weeding'], ''],
        ['Covering the soil surface with dry grass or leaves to conserve moisture is…', ['Mulching', 'Staking', 'Pruning', 'Thinning'], ''],
      ],
      pairs: [['Mulching', 'Conserves soil moisture'], ['Irrigation', 'Supplies water'], ['Staking', 'Supports climbing crops'], ['Thinning', 'Removes excess seedlings'], ['Pruning', 'Cuts off unwanted branches'], ['Weeding', 'Removes unwanted plants']],
    },
    {
      id: 'soil', title: 'Soil', icon: '🟫', grades: [7, 12],
      learn: 'Soil is made of mineral particles, organic matter (humus), water, air and living organisms. Sandy soil drains fast and holds little water. Clay soil holds water but is poorly aerated. Loamy soil is the best for most crops. NPK fertiliser supplies nitrogen, phosphorus and potassium.',
      q: [
        ['Which soil is best for growing most crops?', ['Loamy soil', 'Sandy soil', 'Clay soil', 'Gravel'], ''],
        ['Which soil has the largest particles and drains fastest?', ['Sandy soil', 'Clay soil', 'Loamy soil', 'Silt'], ''],
        ['Which soil holds the most water and can become waterlogged?', ['Clay soil', 'Sandy soil', 'Loamy soil', 'Gravel'], ''],
        ['Decayed plant and animal remains in the soil are called…', ['Humus', 'Gravel', 'Silt', 'Bedrock'], ''],
        ['The process by which rocks break down to form soil is…', ['Weathering', 'Erosion', 'Leaching', 'Irrigation'], ''],
        ['The washing away of topsoil by water or wind is…', ['Erosion', 'Weathering', 'Mulching', 'Fallowing'], ''],
        ['The washing down of soil nutrients beyond the reach of plant roots is…', ['Leaching', 'Erosion', 'Weathering', 'Liming'], ''],
        ['In NPK fertiliser, “K” stands for…', ['Potassium', 'Calcium', 'Krypton', 'Carbon'], ''],
        ['In NPK fertiliser, “N” stands for…', ['Nitrogen', 'Neon', 'Sodium', 'Nickel'], ''],
        ['Which nutrient mainly promotes leafy green growth?', ['Nitrogen', 'Phosphorus', 'Potassium', 'Calcium'], ''],
        ['Adding lime to the soil is mainly done to…', ['reduce soil acidity', 'increase acidity', 'kill all soil organisms', 'add nitrogen'], ''],
        ['Which organism is called the “farmer’s friend” because it improves soil aeration?', ['Earthworm', 'Termite', 'Rat', 'Grasshopper'], ''],
      ],
      groups: { 'Organic manure': ['Farmyard manure', 'Compost', 'Poultry droppings', 'Green manure'], 'Inorganic fertilisers': ['NPK 15-15-15', 'Urea', 'Single superphosphate', 'Muriate of potash'] },
      pairs: [['Sandy soil', 'Drains fast'], ['Clay soil', 'Holds much water'], ['Loamy soil', 'Best for crops'], ['Humus', 'Decayed organic matter'], ['Leaching', 'Nutrients washed down'], ['Erosion', 'Topsoil carried away']],
    },
    {
      id: 'tools', title: 'Farm Tools & Machinery', icon: '🛠️', grades: [7, 10],
      learn: 'Simple farm tools: cutlass (clearing), hoe (tilling, weeding, ridges), rake (levelling), shovel, spade, wheelbarrow (carrying), watering can, sickle (harvesting grass). Machinery: tractor, plough (first tillage), harrow (breaks clods), ridger (makes ridges), planter, harvester.',
      q: [
        ['Which tool is commonly used to clear bushes?', ['Cutlass (machete)', 'Rake', 'Watering can', 'Sickle'], ''],
        ['Which tool is used to make ridges and heaps by hand?', ['Hoe', 'Rake', 'Secateurs', 'Sickle'], ''],
        ['Which implement does the first tillage, turning over the soil?', ['Plough', 'Harrow', 'Ridger', 'Planter'], ''],
        ['Which implement breaks soil clods after ploughing?', ['Harrow', 'Plough', 'Ridger', 'Sprayer'], ''],
        ['Which machine pulls most farm implements?', ['Tractor', 'Harrow', 'Planter', 'Wheelbarrow'], ''],
        ['Which tool is used to carry soil, manure and farm produce over short distances?', ['Wheelbarrow', 'Rake', 'Hoe', 'Secateurs'], ''],
        ['Secateurs are used for…', ['pruning small branches', 'digging holes', 'carrying manure', 'levelling soil'], ''],
        ['A knapsack sprayer is used to…', ['apply pesticides and herbicides', 'harvest crops', 'make ridges', 'water seedlings only'], ''],
        ['Rubbing metal farm tools with oil after use helps to prevent…', ['rusting', 'breaking', 'theft', 'blunting'], ''],
      ],
      pairs: [['Cutlass', 'Clearing'], ['Hoe', 'Making ridges'], ['Rake', 'Levelling soil'], ['Plough', 'First tillage'], ['Harrow', 'Breaking clods'], ['Sickle', 'Cutting grass'], ['Wheelbarrow', 'Carrying loads']],
    },
    {
      id: 'crops', title: 'Crop Production', icon: '🌽', grades: [7, 12],
      learn: 'Crops can be grouped by use: cereals (maize, rice, millet, sorghum), legumes (beans, groundnut, soybean), roots and tubers (yam, cassava, cocoyam), beverages (cocoa, coffee, tea), oil crops (oil palm, groundnut), fibre crops (cotton, jute). Legumes fix nitrogen in the soil.',
      q: [
        ['Which of these is a cereal crop?', ['Maize', 'Cassava', 'Cowpea', 'Cocoa'], ''],
        ['Which of these is a legume?', ['Groundnut', 'Rice', 'Yam', 'Cotton'], ''],
        ['Which of these is a beverage crop?', ['Cocoa', 'Cassava', 'Millet', 'Cotton'], ''],
        ['Which crop is grown mainly for fibre?', ['Cotton', 'Cocoa', 'Rice', 'Yam'], ''],
        ['Legumes improve soil fertility because their root nodules…', ['fix atmospheric nitrogen', 'release oxygen', 'kill weeds', 'store water'], ''],
        ['Growing different crops on the same land in a planned order each season is…', ['Crop rotation', 'Mixed cropping', 'Shifting cultivation', 'Monoculture'], ''],
        ['Yam is propagated mainly by…', ['setts (pieces of tuber)', 'seeds', 'stem cuttings', 'grafting'], ''],
        ['Cassava is propagated mainly by…', ['stem cuttings', 'seeds', 'tubers', 'suckers'], ''],
        ['Plantain and banana are propagated mainly by…', ['suckers', 'seeds', 'stem cuttings', 'leaves'], ''],
        ['The maize stem borer is an example of a…', ['pest', 'disease', 'weed', 'fertiliser'], ''],
        ['Weevils mainly attack…', ['stored grains like beans and maize', 'growing yam leaves', 'cattle', 'fish ponds'], ''],
        ['Which chemical is used to kill weeds?', ['Herbicide', 'Insecticide', 'Fungicide', 'Rodenticide'], ''],
      ],
      groups: { Cereals: ['Maize', 'Rice', 'Millet', 'Sorghum', 'Wheat'], Legumes: ['Cowpea', 'Groundnut', 'Soybean', 'Bambara nut'], 'Roots & tubers': ['Yam', 'Cassava', 'Cocoyam', 'Sweet potato'] },
      pairs: [['Herbicide', 'Kills weeds'], ['Insecticide', 'Kills insects'], ['Fungicide', 'Kills fungi'], ['Rodenticide', 'Kills rats'], ['Nematicide', 'Kills nematodes']],
    },
    {
      id: 'animals', title: 'Animal Husbandry', icon: '🐄', grades: [7, 12],
      learn: 'Ruminants (cattle, goats, sheep) chew the cud and have a four-chambered stomach. Non-ruminants include pigs, poultry and rabbits. Nigerian breeds: White Fulani and Muturu cattle, West African Dwarf and Red Sokoto goats, Yankasa sheep. Chicken eggs hatch in 21 days.',
      gen() {
        const [a, d, txt] = pick(GESTATION);
        return { q: `About how long is the gestation period of a ${a}?`, a: txt, w: GESTATION.map((g) => g[2]).filter((x) => x !== txt).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 3), e: `A ${a} carries its young for about ${d} days (${txt}).` };
      },
      q: [
        ['Which of these animals is a ruminant?', ['Goat', 'Pig', 'Chicken', 'Rabbit'], ''],
        ['How many compartments does a ruminant’s stomach have?', ['4', '1', '2', '3'], 'Rumen, reticulum, omasum and abomasum.'],
        ['The incubation period of chicken eggs is about…', ['21 days', '7 days', '28 days', '42 days'], ''],
        ['White Fulani is a breed of…', ['cattle', 'goat', 'sheep', 'pig'], ''],
        ['Red Sokoto is a breed of…', ['goat', 'cattle', 'poultry', 'rabbit'], ''],
        ['Newcastle disease mainly attacks…', ['poultry', 'cattle', 'goats', 'fish'], ''],
        ['Coccidiosis in poultry is caused by a…', ['protozoan', 'virus', 'worm', 'mineral deficiency'], ''],
        ['The young of a goat is called a…', ['kid', 'calf', 'lamb', 'piglet'], ''],
        ['The young of a cow is called a…', ['calf', 'kid', 'foal', 'kitten'], ''],
        ['An adult female pig that has given birth is called a…', ['sow', 'boar', 'gilt', 'ewe'], ''],
        ['Rearing fish in ponds is called…', ['Aquaculture (fish farming)', 'Apiculture', 'Sericulture', 'Horticulture'], ''],
        ['Keeping bees for honey is called…', ['Apiculture', 'Aquaculture', 'Pisciculture', 'Viticulture'], ''],
        ['Keeping poultry birds in a house with wood shavings on the floor is the…', ['deep litter system', 'battery cage system', 'free range system', 'paddock system'], ''],
      ],
      groups: { Ruminants: ['Cattle', 'Goat', 'Sheep'], 'Non-ruminants': ['Pig', 'Chicken', 'Rabbit', 'Turkey'] },
      pairs: [['Goat', 'Kid'], ['Cow', 'Calf'], ['Sheep', 'Lamb'], ['Pig', 'Piglet'], ['Hen', 'Chick'], ['Rabbit', 'Kit (bunny)']],
      words: [['CATTLE', 'Cows, bulls and oxen'], ['POULTRY', 'Domestic birds like chickens'], ['FODDER', 'Plant food for livestock'], ['HATCHERY', 'Where eggs are incubated']],
    },
    {
      id: 'economics', title: 'Farm Economics', icon: '📈', grades: [10, 12],
      learn: 'Profit = total revenue − total cost. Fixed costs (land rent, equipment) do not change with output; variable costs (seeds, feed, fertiliser) do. Agricultural financing sources include banks, cooperatives, the Bank of Agriculture and government schemes.',
      gen() {
        const crates = rnd(20, 120); const price = pick([2500, 3000, 3500, 4000, 4500]); const cost = crates * price - pick([-1, 1]) * rnd(5, 40) * 1000;
        const rev = crates * price; const p = rev - cost;
        const N = (n) => (n < 0 ? '−₦' : '₦') + Math.abs(n).toLocaleString('en-NG');
        return { q: `A poultry farmer sold ${crates} crates of eggs at ₦${price.toLocaleString('en-NG')} per crate. Total cost of production was ₦${cost.toLocaleString('en-NG')}. Did the farmer make a profit or a loss, and how much?`, a: p >= 0 ? N(p) + ' profit' : N(-p) + ' loss', w: pad(p, [-p, rev, rev + cost], { step: 1000 }).map((x) => (x >= 0 ? N(x) + ' profit' : N(-x) + ' loss')), e: `Revenue = ${crates} × ₦${price.toLocaleString('en-NG')} = ₦${rev.toLocaleString('en-NG')}. Revenue − cost = ₦${rev.toLocaleString('en-NG')} − ₦${cost.toLocaleString('en-NG')} = ${p >= 0 ? N(p) + ' profit' : N(-p) + ' loss'}` };
      },
      q: [
        ['Which of these is a fixed cost on a farm?', ['Rent on land', 'Fertiliser', 'Seeds', 'Animal feed'], ''],
        ['Which of these is a variable cost?', ['Animal feed', 'Land rent', 'Cost of a tractor', 'Farm building'], ''],
        ['A group of farmers who pool resources to help one another is a…', ['cooperative society', 'limited company', 'trade union', 'cartel'], ''],
        ['Keeping written records of farm activities helps the farmer to…', ['know whether the farm is making profit or loss', 'avoid paying any tax', 'stop pests', 'increase rainfall'], ''],
        ['Agricultural extension workers mainly…', ['teach farmers new and improved methods', 'buy all farm produce', 'make laws for farmers', 'collect land rent'], ''],
      ],
    },
  ],
};
