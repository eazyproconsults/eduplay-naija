// Social & Citizenship Studies (Basic 1 - JSS 3).
import { pick, shuffle } from './helpers.js';

// All 36 states, their capitals and geopolitical zones.
export const STATES = [
  ['Abia', 'Umuahia', 'South East'], ['Adamawa', 'Yola', 'North East'], ['Akwa Ibom', 'Uyo', 'South South'],
  ['Anambra', 'Awka', 'South East'], ['Bauchi', 'Bauchi', 'North East'], ['Bayelsa', 'Yenagoa', 'South South'],
  ['Benue', 'Makurdi', 'North Central'], ['Borno', 'Maiduguri', 'North East'], ['Cross River', 'Calabar', 'South South'],
  ['Delta', 'Asaba', 'South South'], ['Ebonyi', 'Abakaliki', 'South East'], ['Edo', 'Benin City', 'South South'],
  ['Ekiti', 'Ado-Ekiti', 'South West'], ['Enugu', 'Enugu', 'South East'], ['Gombe', 'Gombe', 'North East'],
  ['Imo', 'Owerri', 'South East'], ['Jigawa', 'Dutse', 'North West'], ['Kaduna', 'Kaduna', 'North West'],
  ['Kano', 'Kano', 'North West'], ['Katsina', 'Katsina', 'North West'], ['Kebbi', 'Birnin Kebbi', 'North West'],
  ['Kogi', 'Lokoja', 'North Central'], ['Kwara', 'Ilorin', 'North Central'], ['Lagos', 'Ikeja', 'South West'],
  ['Nasarawa', 'Lafia', 'North Central'], ['Niger', 'Minna', 'North Central'], ['Ogun', 'Abeokuta', 'South West'],
  ['Ondo', 'Akure', 'South West'], ['Osun', 'Osogbo', 'South West'], ['Oyo', 'Ibadan', 'South West'],
  ['Plateau', 'Jos', 'North Central'], ['Rivers', 'Port Harcourt', 'South South'], ['Sokoto', 'Sokoto', 'North West'],
  ['Taraba', 'Jalingo', 'North East'], ['Yobe', 'Damaturu', 'North East'], ['Zamfara', 'Gusau', 'North West'],
];
const ZONES = ['North Central', 'North East', 'North West', 'South East', 'South South', 'South West'];
const byZone = (z) => STATES.filter((s) => s[2] === z).map((s) => s[0]);

export default {
  id: 'social', name: 'Social & Citizenship', icon: '🌍', color: '#f59e0b',
  note: 'Social and Citizenship Studies (Social Studies + Civic Education).',
  topics: [
    {
      id: 'family', title: 'The Family', icon: '👨‍👩‍👧‍👦', grades: [1, 3],
      learn: 'A nuclear family is father, mother and children. An extended family also includes grandparents, uncles, aunts and cousins.',
      q: [
        ['A family made up of father, mother and their children is a…', ['Nuclear family', 'Extended family', 'Village', 'Community'], ''],
        ['A family that includes grandparents, uncles, aunts and cousins is an…', ['Extended family', 'Nuclear family', 'School family', 'Small family'], ''],
        ['Your father’s brother is your…', ['Uncle', 'Cousin', 'Nephew', 'Grandfather'], ''],
        ['Your mother’s sister is your…', ['Aunt', 'Niece', 'Cousin', 'Grandmother'], ''],
        ['The child of your uncle or aunt is your…', ['Cousin', 'Brother', 'Nephew', 'Grandchild'], ''],
        ['Your father’s mother is your…', ['Grandmother', 'Aunt', 'Sister', 'Niece'], ''],
        ['Who is usually the head of a family in Nigeria?', ['Father', 'Baby', 'Visitor', 'Neighbour'], ''],
        ['One duty of children in the family is to…', ['respect and obey their parents', 'fight their siblings', 'waste food', 'stay out late'], ''],
      ],
      pairs: [['Uncle', 'Brother of a parent'], ['Aunt', 'Sister of a parent'], ['Cousin', 'Child of an uncle or aunt'], ['Grandfather', 'Father of a parent'], ['Nephew', 'Son of a brother or sister'], ['Niece', 'Daughter of a brother or sister']],
      words: [['FAMILY', 'Father, mother and children'], ['UNCLE', 'Your father’s brother'], ['AUNT', 'Your mother’s sister'], ['COUSIN', 'Your uncle’s child'], ['PARENTS', 'Father and mother together']],
    },
    {
      id: 'symbols', title: 'National Symbols', icon: '🇳🇬', grades: [1, 9],
      learn: 'Our flag is green-white-green: green for agriculture and natural wealth, white for unity and peace. The coat of arms has an eagle (strength), two horses (dignity), a black shield (fertile soil) with a white wavy Y for the Rivers Niger and Benue. In 2024 the national anthem became “Nigeria, We Hail Thee” again.',
      q: [
        ['What are the colours of the Nigerian flag?', ['Green, white, green', 'Green, red, green', 'White, green, white', 'Green, yellow, green'], ''],
        ['What does the green colour of the Nigerian flag stand for?', ['Agriculture and natural wealth', 'Blood', 'Peace', 'The sky'], ''],
        ['What does the white colour of the Nigerian flag stand for?', ['Unity and peace', 'Wealth', 'Water', 'Agriculture'], ''],
        ['Who designed the Nigerian flag?', ['Michael Taiwo Akinkunmi', 'Herbert Macaulay', 'Nnamdi Azikiwe', 'Lord Lugard'], 'He designed it as a student in 1959.'],
        ['On the coat of arms, the eagle stands for…', ['Strength', 'Peace', 'Rivers', 'Dignity'], ''],
        ['On the coat of arms, the two horses stand for…', ['Dignity', 'Strength', 'Agriculture', 'Rivers'], ''],
        ['The white wavy “Y” on the black shield of the coat of arms stands for…', ['Rivers Niger and Benue', 'Roads', 'Mountains', 'Rail lines'], ''],
        ['What is Nigeria’s national motto?', ['Unity and Faith, Peace and Progress', 'Peace and Freedom', 'One Nation, One Destiny', 'Freedom and Justice'], ''],
        ['Since May 2024, Nigeria’s national anthem is…', ['Nigeria, We Hail Thee', 'Arise, O Compatriots', 'God Bless Nigeria', 'One Nigeria'], 'It was the anthem from 1960 to 1978 and was brought back in 2024.'],
        ['Who wrote the Nigerian National Pledge?', ['Felicia Adebola Adedoyin', 'Lillian Jean Williams', 'Funmilayo Ransome-Kuti', 'Margaret Ekpo'], ''],
        ['What is the name of Nigeria’s currency?', ['Naira', 'Cedi', 'Dollar', 'Pound'], 'The naira replaced the Nigerian pound in 1973.'],
        ['The flowers at the base of the coat of arms are…', ['Costus spectabilis, the national flower', 'Roses', 'Hibiscus', 'Sunflowers'], ''],
      ],
      pairs: [['Eagle', 'Strength'], ['Two horses', 'Dignity'], ['Black shield', 'Fertile soil'], ['White wavy Y', 'Rivers Niger and Benue'], ['Green (flag)', 'Agriculture'], ['White (flag)', 'Unity and peace']],
      words: [['FLAG', 'Green-white-green national symbol'], ['EAGLE', 'The bird on the coat of arms'], ['NAIRA', 'Nigeria’s currency'], ['ANTHEM', 'A national song'], ['PLEDGE', 'A promise to be loyal to Nigeria']],
    },
    {
      id: 'states', title: 'States & Capitals', icon: '🗺️', grades: [3, 9],
      learn: 'Nigeria has 36 states and the Federal Capital Territory (FCT), Abuja. The states are grouped into six geopolitical zones.',
      gen() {
        const t = Math.random();
        if (t < 0.45) {
          const [st, cap] = pick(STATES);
          const others = shuffle(STATES.filter((s) => s[1] !== cap).map((s) => s[1])).slice(0, 3);
          return { q: `What is the capital of ${st} State?`, a: cap, w: others, e: `The capital of ${st} State is ${cap}.` };
        }
        if (t < 0.8) {
          const [st, cap] = pick(STATES.filter((s) => s[0] !== s[1]));
          const others = shuffle(STATES.filter((s) => s[0] !== st).map((s) => s[0])).slice(0, 3);
          return { q: `${cap} is the capital of which state?`, a: st, w: others, e: `${cap} is the capital of ${st} State.` };
        }
        const [st, , z] = pick(STATES);
        return { q: `In which geopolitical zone is ${st} State?`, a: z, w: shuffle(ZONES.filter((x) => x !== z)).slice(0, 3), e: `${st} is in the ${z} zone.` };
      },
      q: [
        ['How many states are in Nigeria?', ['36', '30', '37', '19'], 'There are 36 states plus the FCT.'],
        ['What is the capital of Nigeria?', ['Abuja', 'Lagos', 'Kano', 'Ibadan'], 'Abuja became the capital on 12 December 1991.'],
        ['How many geopolitical zones does Nigeria have?', ['6', '4', '36', '3'], ''],
        ['How many local government areas are in Nigeria?', ['774', '36', '109', '360'], ''],
      ],
      groups: { 'North West': byZone('North West'), 'South West': byZone('South West'), 'South East': byZone('South East'), 'South South': byZone('South South'), 'North East': byZone('North East'), 'North Central': byZone('North Central') },
      pairs: shuffle(STATES.filter((s) => s[0] !== s[1])).slice(0, 10).map((s) => [s[0], s[1]]),
    },
    {
      id: 'culture', title: 'Our Culture & People', icon: '🥁', grades: [2, 9],
      learn: 'Nigeria has over 250 ethnic groups. The three largest are the Hausa, Yoruba and Igbo. Culture is the total way of life of a people: language, food, dress, festivals and beliefs.',
      q: [
        ['The total way of life of a people is called…', ['Culture', 'Government', 'Economy', 'Climate'], ''],
        ['Which are the three largest ethnic groups in Nigeria?', ['Hausa, Yoruba and Igbo', 'Tiv, Ijaw and Nupe', 'Efik, Edo and Kanuri', 'Fulani, Ibibio and Urhobo'], ''],
        ['About how many ethnic groups are in Nigeria?', ['Over 250', 'About 10', 'Exactly 36', 'About 50'], ''],
        ['The Argungu Fishing Festival is held in…', ['Kebbi State', 'Lagos State', 'Rivers State', 'Enugu State'], ''],
        ['The Osun-Osogbo Festival is held in…', ['Osun State', 'Ogun State', 'Kano State', 'Imo State'], ''],
        ['The Eyo Festival is celebrated in…', ['Lagos State', 'Kaduna State', 'Edo State', 'Bauchi State'], ''],
        ['The New Yam Festival (Iri Ji) is mainly celebrated by the…', ['Igbo', 'Hausa', 'Kanuri', 'Fulani'], ''],
        ['The Durbar, with colourful horse riders, is a famous festival in…', ['Northern Nigeria', 'the Niger Delta only', 'Calabar only', 'Lagos only'], ''],
        ['Which state hosts the famous yearly Christmas carnival in December?', ['Cross River State', 'Sokoto State', 'Kwara State', 'Yobe State'], 'The Calabar Carnival.'],
        ['Respecting elders and greeting properly are examples of…', ['Good cultural values', 'Bad habits', 'Laws of physics', 'Sports'], ''],
      ],
      pairs: [['Argungu Festival', 'Kebbi'], ['Osun-Osogbo Festival', 'Osun'], ['Eyo Festival', 'Lagos'], ['Calabar Carnival', 'Cross River'], ['Ofala Festival', 'Anambra'], ['Igue Festival', 'Edo']],
      words: [['CULTURE', 'The total way of life of a people'], ['FESTIVAL', 'A special time of celebration'], ['HAUSA', 'A large ethnic group in the North'], ['YORUBA', 'A large ethnic group in the South West'], ['IGBO', 'A large ethnic group in the South East']],
    },
    {
      id: 'government', title: 'Government', icon: '🏛️', grades: [4, 9],
      learn: 'Government has three arms: the legislature makes laws, the executive carries them out and the judiciary interprets them. Nigeria has three tiers: federal, state and local government.',
      q: [
        ['Which arm of government makes laws?', ['Legislature', 'Executive', 'Judiciary', 'Police'], ''],
        ['Which arm of government carries out (implements) laws?', ['Executive', 'Legislature', 'Judiciary', 'Army'], ''],
        ['Which arm of government interprets laws and settles disputes?', ['Judiciary', 'Executive', 'Legislature', 'Civil service'], ''],
        ['Nigeria’s National Assembly is made up of…', ['the Senate and the House of Representatives', 'the President and Governors', 'the courts', 'the Army and Police'], ''],
        ['How many senators are in the Nigerian Senate?', ['109', '360', '36', '774'], 'Three from each state and one from the FCT.'],
        ['How many members are in the House of Representatives?', ['360', '109', '774', '36'], ''],
        ['The highest court in Nigeria is the…', ['Supreme Court', 'High Court', 'Magistrate Court', 'Customary Court'], ''],
        ['How long is the term of office of the President of Nigeria?', ['4 years', '5 years', '6 years', '2 years'], 'A President can serve at most two terms.'],
        ['Who heads a state government?', ['The Governor', 'The President', 'The Senate President', 'The Chief Judge'], ''],
        ['Who heads a local government?', ['The Chairman', 'The Governor', 'The President', 'The Speaker'], ''],
        ['Which body conducts elections in Nigeria?', ['INEC', 'EFCC', 'NAFDAC', 'FRSC'], 'Independent National Electoral Commission.'],
        ['At what age can a Nigerian citizen vote?', ['18 years', '16 years', '21 years', '25 years'], ''],
      ],
      pairs: [['Legislature', 'Makes laws'], ['Executive', 'Carries out laws'], ['Judiciary', 'Interprets laws'], ['INEC', 'Conducts elections'], ['Governor', 'Heads a state'], ['Senate', '109 members']],
      groups: { 'Legislature': ['Senate', 'House of Representatives', 'State House of Assembly'], 'Executive': ['President', 'Governor', 'Ministers', 'Commissioners'], 'Judiciary': ['Supreme Court', 'Court of Appeal', 'High Court', 'Judges'] },
    },
    {
      id: 'rights', title: 'Rights & Duties of Citizens', icon: '⚖️', grades: [4, 9],
      learn: 'Citizens have rights such as the right to life, dignity, freedom of expression, religion and movement. They also have duties: obeying laws, paying taxes, voting and respecting national symbols.',
      q: [
        ['Which of these is a fundamental human right?', ['Right to life', 'Right to steal', 'Right to cheat in exams', 'Right to break laws'], ''],
        ['Which of these is a duty of a good citizen?', ['Paying taxes', 'Destroying public property', 'Cheating', 'Fighting'], ''],
        ['Voting during elections is both a right and a…', ['civic duty', 'crime', 'punishment', 'game'], ''],
        ['Freedom to say or write your opinion is called freedom of…', ['expression', 'movement', 'religion', 'association'], ''],
        ['The law that protects the rights of children in Nigeria is the…', ['Child Rights Act', 'Land Use Act', 'Electoral Act', 'Police Act'], 'The Child Rights Act was passed in 2003.'],
        ['Which agency fights human trafficking in Nigeria?', ['NAPTIP', 'NAFDAC', 'INEC', 'NDLEA'], 'National Agency for the Prohibition of Trafficking in Persons.'],
        ['Which of these is a responsibility of parents to their children?', ['Providing food, shelter and education', 'Sending them to hawk instead of school', 'Neglecting them', 'Beating them for fun'], ''],
        ['Respecting the national flag and anthem shows…', ['patriotism', 'laziness', 'dishonesty', 'greed'], ''],
      ],
      groups: { 'Rights': ['Right to life', 'Freedom of religion', 'Right to education', 'Freedom of movement', 'Right to fair hearing'], 'Duties': ['Obeying laws', 'Paying taxes', 'Voting', 'Respecting the flag', 'Protecting public property'] },
      words: [['RIGHTS', 'What every citizen is entitled to'], ['DUTY', 'What a citizen must do'], ['VOTE', 'To choose a leader in an election'], ['TAX', 'Money paid to government'], ['CITIZEN', 'A member of a country']],
    },
    {
      id: 'values', title: 'Values & Social Problems', icon: '💎', grades: [3, 9],
      learn: 'Good values include honesty, hard work, respect, tolerance and patriotism. Social problems include drug abuse, cultism, examination malpractice, corruption and human trafficking.',
      q: [
        ['Telling the truth at all times is…', ['Honesty', 'Greed', 'Laziness', 'Pride'], ''],
        ['Which agency fights illegal drugs in Nigeria?', ['NDLEA', 'INEC', 'FRSC', 'NAPTIP'], 'National Drug Law Enforcement Agency.'],
        ['Which agency fights economic and financial crimes?', ['EFCC', 'NAFDAC', 'NYSC', 'INEC'], 'Economic and Financial Crimes Commission.'],
        ['Copying from another candidate during an exam is…', ['Examination malpractice', 'Teamwork', 'Revision', 'Good practice'], ''],
        ['Accepting other people’s beliefs and differences is called…', ['Tolerance', 'Hatred', 'Selfishness', 'Discrimination'], ''],
        ['Love for one’s country is called…', ['Patriotism', 'Corruption', 'Tribalism', 'Laziness'], ''],
        ['Which of these is a dangerous effect of drug abuse?', ['Damage to the brain and body', 'Better health', 'Higher grades', 'More friends who care'], ''],
        ['Giving or taking money to do something wrong is…', ['Bribery', 'Charity', 'Savings', 'Trade'], ''],
        ['Which body regulates food and drugs sold in Nigeria?', ['NAFDAC', 'EFCC', 'INEC', 'NDLEA'], 'National Agency for Food and Drug Administration and Control.'],
      ],
      groups: { 'Good values': ['Honesty', 'Hard work', 'Respect', 'Tolerance', 'Punctuality', 'Kindness'], 'Social problems': ['Cultism', 'Drug abuse', 'Bribery', 'Exam malpractice', 'Child trafficking', 'Vandalism'] },
      pairs: [['NDLEA', 'Fights illegal drugs'], ['EFCC', 'Fights financial crimes'], ['NAFDAC', 'Regulates food and drugs'], ['NAPTIP', 'Fights human trafficking'], ['FRSC', 'Road safety'], ['ICPC', 'Fights corruption in public offices']],
    },
    {
      id: 'road', title: 'Road Safety', icon: '🚦', grades: [1, 6],
      learn: 'Red means stop, amber (yellow) means get ready, green means go. Cross at a zebra crossing: stop, look left, right and left again, and cross when the road is clear. Always wear a seat belt.',
      q: [
        ['What does the red traffic light mean?', ['Stop', 'Go', 'Get ready', 'Speed up'], ''],
        ['What does the green traffic light mean?', ['Go', 'Stop', 'Get ready', 'Turn back'], ''],
        ['What does the amber (yellow) traffic light mean?', ['Get ready / be careful', 'Go fast', 'Park', 'Sleep'], ''],
        ['Where is the safest place to cross the road?', ['At a zebra crossing', 'Between parked cars', 'On a bend', 'Anywhere you like'], ''],
        ['Before crossing the road you should…', ['stop, look both ways and cross when the road is clear', 'run quickly without looking', 'close your eyes and walk', 'play with friends on the road'], 'In Nigeria vehicles drive on the right, so traffic in the nearest lane comes from your left. Look left, right and left again.'],
        ['Which agency is in charge of road safety in Nigeria?', ['FRSC', 'INEC', 'NAFDAC', 'EFCC'], 'Federal Road Safety Corps.'],
        ['What should passengers in a car always wear?', ['A seat belt', 'Sunglasses', 'A helmet', 'Slippers'], ''],
        ['What should a motorcycle rider always wear?', ['A crash helmet', 'A cap', 'A seat belt', 'Headphones'], ''],
      ],
      pairs: [['Red light', 'Stop'], ['Amber light', 'Get ready'], ['Green light', 'Go'], ['Zebra crossing', 'Safe place to cross'], ['FRSC', 'Road safety agency'], ['Seat belt', 'Wear it in a car']],
      words: [['STOP', 'What a red light means'], ['ZEBRA', 'Black-and-white crossing'], ['HELMET', 'Rider’s head protection'], ['TRAFFIC', 'Vehicles moving on the road'], ['SAFETY', 'Being free from danger']],
    },
  ],
};
