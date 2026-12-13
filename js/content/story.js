// Story mode: every subject is a world with a guide, and every topic is a chapter of the journey.
// Each chapter has three quests (see QUESTS); clearing all three earns a crown 👑 for that chapter.
// {name} is the player's name.

export const WORLDS = {
  math: {
    world: 'Numberland', guide: '🐢', guideName: 'Ijapa the Tortoise',
    intro: [
      'Welcome to Numberland, {name}! I am Ijapa the Tortoise. Slow, yes, but never wrong with numbers.',
      'The Number Ninja has scrambled every sum in the land. Markets cannot count their money and clocks have stopped.',
      'Clear each chapter, collect your crowns, and together we will face the Ninja at the end of the road!',
    ],
    places: ['Abacus Gate', 'Counting Market', 'Zuma Rock Steps', 'Times-Table Tower', 'Fraction Farm', 'Shape Gardens', 'Algebra Bridge', 'Measuring Mill', 'Percent Port', 'Number River'],
  },
  english: {
    world: 'Wordland', guide: '🦜', guideName: 'Aroko the Parrot',
    intro: [
      'Squawk! Hello {name}, I am Aroko the Parrot, keeper of every word in Wordland.',
      'A sneaky Word Thief has stolen the letters from our books. Stories have no endings and letters have no greetings!',
      'Win back the words chapter by chapter, and the libraries of Wordland will sing again.',
    ],
    places: ['Alphabet Avenue', 'Noun Village', 'Verb Valley', 'Spelling Springs', 'Grammar Grove', 'Punctuation Pier', 'Idiom Island', 'Poetry Palace', 'Library Hill', 'Storyteller’s Square'],
  },
  basicsci: {
    world: 'Discovery Forest', guide: '🦉', guideName: 'Professor Owiwi',
    intro: [
      'Hoo-hoo! Welcome, {name}. I am Professor Owiwi, the wise owl of Discovery Forest.',
      'Strange things are happening: plants are wilting, the weather is confused and the machines have stopped.',
      'Explore each part of the forest with me, solve its mysteries, and earn a crown for every chapter.',
    ],
    places: ['Living Things Meadow', 'Senses Cave', 'Animal Watering Hole', 'Greenhouse Glade', 'Healthy Food Hut', 'Weather Hill', 'Matter Lake', 'Energy Falls', 'Star-Gazer Tower', 'Machine Workshop'],
  },
  social: {
    world: 'Unity Village', guide: '👵🏾', guideName: 'Iya Agba the Storyteller',
    intro: [
      'Come and sit, {name}. I am Iya Agba, and I have told stories under this tree for many years.',
      'Our village has forgotten how to live together. Families quarrel and people have forgotten our states and customs.',
      'Each chapter you finish brings Unity Village closer together. Shall we begin?',
    ],
    places: ['Family Compound', 'Village Square', 'Festival Grounds', 'State House', 'Market Road', 'Unity Bridge', 'Town Hall', 'Elders’ Tree'],
  },
  history: {
    world: 'The Time River', guide: '🦅', guideName: 'Ugo the Eagle',
    intro: [
      'Greetings, {name}! I am Ugo the Eagle. From the sky I can see all of Nigeria’s past.',
      'The Time River has flooded and the great stories of our kingdoms and heroes are being washed away.',
      'Sail down the river with me, rescue each story, and keep our history alive.',
    ],
    places: ['Nok Hills', 'Ife Courtyard', 'Benin Palace', 'Oyo Plains', 'Kanem-Bornu Desert', 'Lagos Harbour', 'Independence Square', 'Abuja Gate'],
  },
  digital: {
    world: 'Cyber City', guide: '🤖', guideName: 'Robo-Bayo',
    intro: [
      'Beep boop! Hello {name}. I am Robo-Bayo, the helper robot of Cyber City.',
      'A computer virus has crashed the city: screens are blank and the internet is full of tricks.',
      'Fix the city one chapter at a time. Every crown you earn reboots another district!',
    ],
    places: ['Hardware Hub', 'Software Street', 'Shortcut Station', 'Data Docks', 'Safe-Net Plaza', 'Code Castle', 'Museum of Machines'],
  },
  intsci: {
    world: 'Science Island', guide: '🧑🏾‍🔬', guideName: 'Dr. Ada',
    intro: [
      'Welcome to Science Island, {name}! I am Dr. Ada, and this island is my laboratory.',
      'An accident in the lab has mixed up everything: cells, forces, light and even the food chains.',
      'Run the experiments in each chapter with me and put the island back in order.',
    ],
    places: ['Life Lab', 'Cell Cove', 'Matter Mines', 'Body Bay', 'Ecology Reef', 'Health Harbour', 'Force Field', 'Light House'],
  },
  basictech: {
    world: 'Workshop Valley', guide: '👷🏾', guideName: 'Engineer Musa',
    intro: [
      'Hard hat on, {name}! I am Engineer Musa, chief builder of Workshop Valley.',
      'A great storm has broken our bridges and machines. We need someone who knows tools and safety.',
      'Finish each chapter and we will rebuild the valley, plank by plank.',
    ],
    places: ['Safety Gate', 'Tool Shed', 'Materials Yard', 'Drawing Office', 'Power Station', 'Repair Garage'],
  },
  business: {
    world: 'Market Square', guide: '🧑🏾‍💼', guideName: 'Madam Bisi the Trader',
    intro: [
      'Ah, {name}, welcome to my market! I am Madam Bisi, and I have traded here for thirty years.',
      'But the market is in a mess: records are lost, money is miscounted and customers are confused.',
      'Help me put each stall in order, and one day you will run your own business!',
    ],
    places: ['The Office', 'Trade Row', 'Money Counter', 'Bookkeeper’s Desk', 'Typing Pool', 'Company House'],
  },
  agric: {
    world: 'Green Farmlands', guide: '👨🏾‍🌾', guideName: 'Farmer Ike',
    intro: [
      'Good morning, {name}! I am Farmer Ike. These farmlands feed the whole town.',
      'This season the soil is tired, pests are everywhere and the animals are hungry.',
      'Work the farm with me, chapter by chapter, and we will have the best harvest ever.',
    ],
    places: ['Farm Gate', 'Soil Field', 'Tool Barn', 'Crop Rows', 'Animal Pen', 'Harvest Hall'],
  },
  biology: {
    world: 'The Life Jungle', guide: '🦎', guideName: 'Agama the Lizard',
    intro: [
      'Nod nod! Welcome, {name}. I am Agama the Lizard, and the Life Jungle is my home.',
      'Something is wrong: living things are losing their names, their cells and their food.',
      'Explore the jungle with me and restore the balance of life, one chapter at a time.',
    ],
    places: ['Naming Tree', 'Cell City', 'Feeding Grounds', 'River of Blood and Sap', 'Ecosystem Clearing', 'Gene Garden', 'Flower Field'],
  },
  chemistry: {
    world: 'Element Labs', guide: '👩🏾‍🔬', guideName: 'Professor Zainab',
    intro: [
      'Goggles on, {name}! I am Professor Zainab, head of the Element Labs.',
      'The elements have escaped their places in the periodic table and the reactions have gone wild!',
      'Bring order back to each lab. Every crown proves you are a true chemist.',
    ],
    places: ['Atom Hall', 'Periodic Tower', 'Bonding Bridge', 'Acid & Base Pools', 'Carbon Corridor', 'Mole Room', 'Reaction Chamber'],
  },
  physics: {
    world: 'Force Mountains', guide: '🧑🏾‍🚀', guideName: 'Captain Volt',
    intro: [
      'Ready for launch, {name}? I am Captain Volt, explorer of the Force Mountains.',
      'The mountain power station has failed: no light, no heat, and the waves have gone silent.',
      'Climb with me, master each force, and switch the power back on!',
    ],
    places: ['Units Camp', 'Motion Slope', 'Wave Canyon', 'Heat Springs', 'Electric Peak', 'Light Ridge'],
  },
  economics: {
    world: 'Naira Kingdom', guide: '👨🏾‍💼', guideName: 'Chief Obi',
    intro: [
      'Welcome to Naira Kingdom, {name}. I am Chief Obi, adviser to the king.',
      'Prices are rising, factories are idle and nobody understands why. The king needs a wise economist.',
      'Study each chapter with me and help the kingdom grow rich and fair.',
    ],
    places: ['Scarcity Gate', 'Market Hall', 'National Treasury', 'Oil Fields', 'Central Bank'],
  },
  civic: {
    world: 'Citizens’ Court', guide: '👩🏾‍⚖️', guideName: 'Judge Halima',
    intro: [
      'Order in court! Welcome, {name}. I am Judge Halima.',
      'Our town has forgotten its rights, its duties and its heritage. Wrongdoers are getting away.',
      'Each chapter you clear makes our town fairer and safer. Will you be a model citizen?',
    ],
    places: ['Citizenship Hall', 'Rights Chamber', 'Integrity Office', 'Heritage Museum', 'Town Square'],
  },
};

const BEATS = [
  '{guide} points ahead: “To reach {place}, we must master {topic}. Are you ready?”',
  'A storm has scattered the {topic} scrolls across {place}! Win the quests to collect them.',
  'The gatekeeper of {place} will only open the gate for someone who knows {topic}.',
  'The people of {place} need help with {topic}. Show them what you know!',
  '{guide} whispers: “The boss has hidden a key in {place}. Clear the {topic} quests to find it.”',
  'The bridge to {place} is broken. Every {topic} quest you clear adds a new plank!',
  'A riddle is carved on the wall of {place}. Only a {topic} expert can solve it.',
];

/** The world for a subject (a plain fallback for subjects without one). */
export const worldOf = (s) => WORLDS[s.id] || { world: s.name, guide: s.icon, guideName: 'Your guide', intro: [`Welcome to ${s.name}, {name}!`], places: [s.name] };

/** Chapter number i (0-based): its place and its story line. */
export function chapter(s, t, i) {
  const w = worldOf(s);
  const place = w.places[i % w.places.length];
  const line = BEATS[i % BEATS.length].replace('{guide}', w.guideName).replace('{place}', place).replace(/\{topic\}/g, t.title);
  return { n: i + 1, place, line, title: `Chapter ${i + 1}: ${place}` };
}

/**
 * The three quests of every chapter.
 *  1 Learn    - read the lesson and win a Quiz Battle (earn a star)
 *  2 Practise - win a different kind of game
 *  3 Master   - Quiz Battle on Hard, with 80% or more
 */
export const QUESTS = [
  { n: 1, id: 'learn', name: 'Learn', icon: '📖', goal: 'Read the lesson, then win a Quiz Battle' },
  { n: 2, id: 'practise', name: 'Practise', icon: '🎯', goal: 'Win a different game' },
  { n: 3, id: 'master', name: 'Master', icon: '👑', goal: 'Score 80% or more on Hard' },
];
