// English Studies / English Language: Basic 1 - SSS 3.
import { rnd, pick, shuffle } from './helpers.js';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// [base, simple past, past participle] — only verbs whose regular "-ed" form is clearly wrong.
const IRREGULAR = [
  ['go', 'went', 'gone'], ['eat', 'ate', 'eaten'], ['see', 'saw', 'seen'], ['write', 'wrote', 'written'],
  ['sing', 'sang', 'sung'], ['take', 'took', 'taken'], ['swim', 'swam', 'swum'], ['drink', 'drank', 'drunk'],
  ['speak', 'spoke', 'spoken'], ['drive', 'drove', 'driven'], ['give', 'gave', 'given'], ['know', 'knew', 'known'],
  ['fly', 'flew', 'flown'], ['begin', 'began', 'begun'], ['break', 'broke', 'broken'], ['choose', 'chose', 'chosen'],
  ['fall', 'fell', 'fallen'], ['forget', 'forgot', 'forgotten'], ['hide', 'hid', 'hidden'], ['ride', 'rode', 'ridden'],
  ['shake', 'shook', 'shaken'], ['steal', 'stole', 'stolen'], ['throw', 'threw', 'thrown'], ['wear', 'wore', 'worn'],
  ['run', 'ran', 'run'], ['come', 'came', 'come'], ['buy', 'bought', 'bought'], ['bring', 'brought', 'brought'],
  ['catch', 'caught', 'caught'], ['teach', 'taught', 'taught'], ['think', 'thought', 'thought'], ['sleep', 'slept', 'slept'],
  ['feel', 'felt', 'felt'], ['find', 'found', 'found'], ['keep', 'kept', 'kept'],
  ['lose', 'lost', 'lost'], ['meet', 'met', 'met'], ['sell', 'sold', 'sold'], ['send', 'sent', 'sent'],
  ['sit', 'sat', 'sat'], ['stand', 'stood', 'stood'], ['tell', 'told', 'told'], ['win', 'won', 'won'],
  ['grow', 'grew', 'grown'], ['draw', 'drew', 'drawn'], ['blow', 'blew', 'blown'],
];
const edForm = (v) => (v.endsWith('e') ? v + 'd' : /[^aeiou][aeiou][bdgmnpt]$/.test(v) && v.length <= 4 ? v + v.slice(-1) + 'ed' : v + 'ed');
const sForm = (v) => (/(s|sh|ch|x|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's');

// [singular, plural, wrong1, wrong2]
const PLURALS = [
  ['child', 'children', 'childs', 'childrens'], ['mouse', 'mice', 'mouses', 'mices'], ['tooth', 'teeth', 'tooths', 'teeths'],
  ['foot', 'feet', 'foots', 'feets'], ['man', 'men', 'mans', 'mens'], ['woman', 'women', 'womans', 'womens'],
  ['box', 'boxes', 'boxs', 'boxies'], ['baby', 'babies', 'babys', 'babyes'], ['knife', 'knives', 'knifes', 'knifies'],
  ['leaf', 'leaves', 'leafs', 'leafes'], ['wife', 'wives', 'wifes', 'wifies'], ['tomato', 'tomatoes', 'tomatos', 'tomatoies'],
  ['potato', 'potatoes', 'potatos', 'potatoies'], ['bus', 'buses', 'buss', 'busies'], ['church', 'churches', 'churchs', 'churchies'],
  ['city', 'cities', 'citys', 'cityes'], ['lady', 'ladies', 'ladys', 'ladyes'], ['goose', 'geese', 'gooses', 'geeses'],
  ['sheep', 'sheep', 'sheeps', 'sheepes'], ['ox', 'oxen', 'oxes', 'oxs'], ['dish', 'dishes', 'dishs', 'dishies'],
  ['loaf', 'loaves', 'loafs', 'loafes'], ['glass', 'glasses', 'glasss', 'glassies'],
];

// [adjective, comparative, superlative, wrong comparative]
const COMPARE = [
  ['big', 'bigger', 'biggest', 'more big'], ['tall', 'taller', 'tallest', 'more tall'], ['good', 'better', 'best', 'gooder'],
  ['bad', 'worse', 'worst', 'badder'], ['happy', 'happier', 'happiest', 'more happier'], ['beautiful', 'more beautiful', 'most beautiful', 'beautifuller'],
  ['many', 'more', 'most', 'manier'], ['hot', 'hotter', 'hottest', 'hoter'],
  ['easy', 'easier', 'easiest', 'easyer'], ['fast', 'faster', 'fastest', 'more fast'], ['careful', 'more careful', 'most careful', 'carefuller'],
  ['heavy', 'heavier', 'heaviest', 'heavyer'], ['small', 'smaller', 'smallest', 'more small'], ['intelligent', 'more intelligent', 'most intelligent', 'intelligenter'],
];

const topics = [
  {
    id: 'alphabet', title: 'The Alphabet', icon: '🔤', grades: [1, 2],
    learn: 'There are 26 letters in the English alphabet. Five are vowels: A, E, I, O, U. The other 21 are consonants.',
    gen() {
      const t = rnd(0, 2);
      const i = rnd(1, 24);
      if (t === 0) return { q: `Which letter comes just after ${ABC[i]}?`, a: ABC[i + 1], w: shuffle([ABC[i - 1], ABC[i + 2] || 'A', ABC[(i + 5) % 26]]), e: `${ABC[i - 1]}, ${ABC[i]}, ${ABC[i + 1]}…`, big: false };
      if (t === 1) return { q: `Which letter comes just before ${ABC[i]}?`, a: ABC[i - 1], w: shuffle([ABC[i + 1], ABC[(i + 2) % 26], ABC[(i + 7) % 26]]), e: `${ABC[i - 1]} comes before ${ABC[i]}.` };
      const v = pick('AEIOU'.split(''));
      const cons = shuffle('BCDFGHJKLMNPRSTVWZ'.split('')).slice(0, 3);
      return { q: 'Which of these letters is a vowel?', a: v, w: cons, e: 'The vowels are A, E, I, O and U.' };
    },
    q: [
      ['How many letters are in the English alphabet?', ['26', '24', '20', '28'], ''],
      ['How many vowels are in the English alphabet?', ['5', '6', '4', '21'], 'A, E, I, O, U'],
      ['Which word comes first in alphabetical order?', ['apple', 'banana', 'mango', 'orange'], 'A comes before B, M and O.'],
      ['Which word comes last in alphabetical order?', ['yam', 'egg', 'rice', 'beans'], 'Y comes after B, E and R.'],
    ],
    groups: { Vowels: ['A', 'E', 'I', 'O', 'U'], Consonants: ['B', 'D', 'F', 'K', 'M', 'S', 'T', 'Z'] },
    words: [['CAT', 'A pet that says “meow”'], ['DOG', 'A pet that barks'], ['BALL', 'A round toy you kick or throw'], ['BOOK', 'You read it'], ['SUN', 'It shines in the day'], ['FISH', 'It swims in water']],
  },
  {
    id: 'nouns', title: 'Naming Words (Nouns)', icon: '🏷️', grades: [1, 4],
    learn: 'A noun is a naming word: the name of a person, animal, place or thing. Proper nouns (like Lagos, Musa, Monday) begin with a capital letter.',
    q: [
      ['Which of these is a noun?', ['table', 'run', 'happy', 'quickly'], 'A table is a thing, so “table” is a noun.'],
      ['Which of these is the name of a place?', ['Kano', 'Musa', 'Monday', 'goat'], ''],
      ['In “The goat is eating grass”, which word names an animal?', ['goat', 'eating', 'is', 'the'], ''],
      ['Which of these is a proper noun?', ['Abuja', 'city', 'river', 'school'], 'Proper nouns are special names and begin with a capital letter.'],
      ['Which of these is a common noun?', ['teacher', 'Ngozi', 'Lagos', 'Friday'], ''],
      ['Which of these should begin with a capital letter?', ['nigeria', 'house', 'chair', 'pencil'], 'Nigeria is the name of our country, a proper noun.'],
      ['In “Tunde kicked the ball”, the nouns are…', ['Tunde and ball', 'kicked and ball', 'Tunde and kicked', 'the and ball'], ''],
      ['A group of words that names a person is a…', ['Noun', 'Verb', 'Adjective', 'Adverb'], ''],
    ],
    groups: { 'Proper nouns': ['Lagos', 'Chiamaka', 'Monday', 'River Niger', 'Abuja', 'December'], 'Common nouns': ['city', 'girl', 'day', 'river', 'teacher', 'month'] },
    words: [['NOUN', 'A naming word'], ['PLACE', 'Lagos and Kano are names of a ___'], ['TEACHER', 'The person who teaches you in class'], ['SCHOOL', 'Where pupils go to learn'], ['MARKET', 'Where people buy and sell']],
  },
  {
    id: 'plurals', title: 'Singular & Plural', icon: '👥', grades: [1, 5],
    learn: 'Most nouns add -s (cat → cats). Words ending in s, sh, ch, x and many in o add -es (box → boxes). Some are special: child → children, tooth → teeth, sheep → sheep.',
    gen() {
      const [s, p, w1, w2] = pick(PLURALS);
      if (Math.random() < 0.8 || s === p) return { q: `What is the plural of “${s}”?`, a: p, w: [...new Set([w1, w2, s === p ? s + 's' + 'es' : s, s + 'en'])].filter((x) => x !== p).slice(0, 3), e: `One ${s}, many ${p}.` };
      return { q: `What is the singular of “${p}”?`, a: s, w: [p.replace(/s$/, ''), w1, p + 's'].filter((x) => x !== s), e: `One ${s}, many ${p}.` };
    },
    pairs: [['child', 'children'], ['mouse', 'mice'], ['tooth', 'teeth'], ['foot', 'feet'], ['man', 'men'], ['knife', 'knives'], ['baby', 'babies'], ['box', 'boxes'], ['goose', 'geese'], ['ox', 'oxen']],
  },
  {
    id: 'opposites', title: 'Opposites', icon: '🔄', grades: [1, 4],
    learn: 'Opposites (antonyms) are words with opposite meanings, like big and small, hot and cold.',
    q: [
      ['What is the opposite of “big”?', ['small', 'large', 'tall', 'fat'], ''],
      ['What is the opposite of “hot”?', ['cold', 'warm', 'dry', 'wet'], ''],
      ['What is the opposite of “happy”?', ['sad', 'glad', 'kind', 'good'], ''],
      ['What is the opposite of “early”?', ['late', 'soon', 'first', 'fast'], ''],
      ['What is the opposite of “rich”?', ['poor', 'wealthy', 'strong', 'kind'], ''],
      ['What is the opposite of “full”?', ['empty', 'heavy', 'large', 'filled'], ''],
      ['What is the opposite of “clean”?', ['dirty', 'neat', 'tidy', 'clear'], ''],
      ['What is the opposite of “strong”?', ['weak', 'big', 'tall', 'hard'], ''],
      ['What is the opposite of “buy”?', ['sell', 'pay', 'get', 'take'], ''],
      ['What is the opposite of “day”?', ['night', 'morning', 'noon', 'week'], ''],
      ['What is the opposite of “young”?', ['old', 'new', 'small', 'short'], ''],
      ['What is the opposite of “open”?', ['shut', 'wide', 'free', 'out'], ''],
    ],
    pairs: [['big', 'small'], ['hot', 'cold'], ['tall', 'short'], ['happy', 'sad'], ['fast', 'slow'], ['wet', 'dry'], ['up', 'down'], ['heavy', 'light'], ['come', 'go'], ['give', 'take']],
    words: [['COLD', 'Opposite of hot'], ['SMALL', 'Opposite of big'], ['NIGHT', 'Opposite of day'], ['EMPTY', 'Opposite of full'], ['WEAK', 'Opposite of strong'], ['LATE', 'Opposite of early']],
  },
  {
    id: 'verbs', title: 'Action Words & Past Tense', icon: '🏃', grades: [2, 6],
    learn: 'A verb is an action or doing word (run, eat, write). Many verbs add -ed for the past (play → played), but some are irregular: go → went, eat → ate, buy → bought.',
    gen() {
      const [b, p, pp] = pick(IRREGULAR);
      const wrong = [edForm(b), pp !== p ? pp : sForm(b), b].filter((x) => x !== p);
      return { q: `What is the past tense of “${b}”?`, a: p, w: [...new Set(wrong)].concat([sForm(b)]).filter((x, i, a) => a.indexOf(x) === i && x !== p).slice(0, 3), e: `Today I ${b}; yesterday I ${p}.` };
    },
    q: [
      ['Which of these is an action word (verb)?', ['jump', 'chair', 'blue', 'happy'], ''],
      ['In “The baby cried loudly”, which word is the verb?', ['cried', 'baby', 'loudly', 'the'], ''],
      ['Choose the correct verb: “Birds ___ in the sky.”', ['fly', 'flies', 'flying', 'flew to'], 'Birds (plural) fly.'],
      ['Choose the correct verb: “She ___ to school every day.”', ['walks', 'walk', 'walking', 'walken'], 'She (one person) walks.'],
    ],
    groups: { 'Action words (verbs)': ['run', 'eat', 'write', 'sing', 'jump', 'cook', 'read'], 'Naming words (nouns)': ['house', 'goat', 'pencil', 'Emeka', 'school', 'yam', 'river'] },
    pairs: [['go', 'went'], ['eat', 'ate'], ['buy', 'bought'], ['see', 'saw'], ['write', 'wrote'], ['teach', 'taught'], ['sing', 'sang'], ['swim', 'swam']],
  },
  {
    id: 'adjectives', title: 'Describing Words (Adjectives)', icon: '🎨', grades: [2, 6],
    learn: 'An adjective describes a noun: a red car, a tall man. To compare two things add -er or use “more” (bigger, more beautiful); for three or more use -est or “most”.',
    gen() {
      const [a, c, s, w] = pick(COMPARE);
      if (Math.random() < 0.5) return { q: `What is the comparative form of “${a}” (used to compare two things)?`, a: c, w: [w, s, a], e: `We compare two things with the comparative: ${a} → ${c}.` };
      return { q: `What is the superlative form of “${a}”?`, a: s, w: [c, w, s.startsWith('most') ? a + 'est' : 'most ' + a], e: `${a} → ${c} → ${s}` };
    },
    q: [
      ['In “The tall boy ran fast”, which word is an adjective?', ['tall', 'boy', 'ran', 'fast'], '“Tall” describes the boy.'],
      ['Which word describes the noun in “a sweet mango”?', ['sweet', 'mango', 'a', 'eat'], ''],
      ['Which of these is an adjective?', ['beautiful', 'beauty', 'beautifully', 'beautify'], ''],
    ],
    groups: { 'Describing words': ['red', 'tall', 'sweet', 'happy', 'heavy', 'clever'], 'Action words': ['run', 'cook', 'sing', 'climb', 'read', 'swim'] },
  },
  {
    id: 'pronouns', title: 'Pronouns', icon: '👉', grades: [2, 6],
    learn: 'A pronoun takes the place of a noun: I, you, he, she, it, we, they, me, him, her, us, them.',
    q: [
      ['“Ngozi is my friend. ___ lives in Enugu.”', ['She', 'He', 'They', 'It'], 'Use “she” for a girl or woman.'],
      ['“Musa and I are classmates. ___ sit together.”', ['We', 'They', 'Us', 'He'], '“Musa and I” = we.'],
      ['“The goats are hungry. Please feed ___.”', ['them', 'they', 'it', 'their'], '“Them” is the object form of “they”.'],
      ['“Give the book to ___.” (the speaker)', ['me', 'I', 'mine', 'myself'], ''],
      ['“This pen belongs to Tunde. It is ___.”', ['his', 'him', 'he', 'hers'], ''],
      ['“The dog wagged ___ tail.”', ['its', "it's", 'their', 'his own'], '“Its” shows ownership; “it’s” means “it is”.'],
      ['Which of these is a pronoun?', ['they', 'Lagos', 'goat', 'blue'], ''],
      ['“Between you and ___, this is a secret.”', ['me', 'I', 'myself', 'mine'], 'After a preposition (between) we use the object pronoun: me.'],
    ],
    pairs: [['I', 'me'], ['he', 'him'], ['she', 'her'], ['we', 'us'], ['they', 'them'], ['who', 'whom']],
  },
  {
    id: 'punctuation', title: 'Punctuation & Capitals', icon: '❗', grades: [2, 7],
    learn: 'A sentence begins with a capital letter and ends with a full stop (.), question mark (?) or exclamation mark (!). Commas separate items in a list.',
    q: [
      ['Which mark ends a question?', ['Question mark (?)', 'Full stop (.)', 'Comma (,)', 'Colon (:)'], ''],
      ['Which sentence is written correctly?', ['My name is Ada.', 'my name is Ada.', 'My name is ada.', 'my name is ada'], 'A sentence starts with a capital letter, names start with capitals, and it ends with a full stop.'],
      ['Which mark shows strong feeling, as in “What a goal___”?', ['Exclamation mark (!)', 'Full stop (.)', 'Comma (,)', 'Question mark (?)'], ''],
      ['Which mark separates items in a list: “rice, beans, yam and plantain”?', ['Comma', 'Full stop', 'Apostrophe', 'Hyphen'], ''],
      ['Which is correct?', ["the boy's bag", "the boys bag's", "the boy,s bag", "the boys' bag's"], 'An apostrophe + s shows that something belongs to one person.'],
      ["What does the apostrophe show in “don't”?", ['A missing letter', 'Ownership', 'A question', 'A list'], "“Don’t” = do not; the apostrophe replaces the o."],
      ['Which word should always have a capital letter?', ['Monday', 'today', 'morning', 'week'], 'Days of the week are proper nouns.'],
      ['Which is correctly punctuated?', ['Where are you going?', 'Where are you going.', 'where are you going?', 'Where are you going!'], ''],
    ],
    pairs: [['.', 'Full stop'], ['?', 'Question mark'], ['!', 'Exclamation mark'], [',', 'Comma'], ["'", 'Apostrophe'], [':', 'Colon']],
  },
  {
    id: 'spelling', title: 'Spelling Bee', icon: '🐝', grades: [3, 12],
    learn: 'Tips: “i before e except after c” (believe, receive). Watch double letters: necessary (one c, two s), address (two d, two s), committee (two m, two t, two e).',
    q: [
      ['Which word is spelt correctly?', ['beautiful', 'beautifull', 'beutiful', 'beatiful'], ''],
      ['Which word is spelt correctly?', ['February', 'Febuary', 'Februery', 'Febrary'], ''],
      ['Which word is spelt correctly?', ['Wednesday', 'Wensday', 'Wednsday', 'Wenesday'], ''],
      ['Which word is spelt correctly?', ['receive', 'recieve', 'receeve', 'riceive'], 'i before e except after c.'],
      ['Which word is spelt correctly?', ['necessary', 'neccessary', 'necessery', 'nessecary'], 'One c, two s.'],
      ['Which word is spelt correctly?', ['separate', 'seperate', 'separete', 'seprate'], 'There is “a rat” in sep-a-rate.'],
      ['Which word is spelt correctly?', ['tomorrow', 'tommorow', 'tomorow', 'tommorrow'], 'One m, two r.'],
      ['Which word is spelt correctly?', ['friend', 'freind', 'frend', 'friemd'], ''],
      ['Which word is spelt correctly?', ['believe', 'beleive', 'belive', 'beleave'], ''],
      ['Which word is spelt correctly?', ['address', 'adress', 'addres', 'adddress'], ''],
      ['Which word is spelt correctly?', ['government', 'goverment', 'governmant', 'govenment'], ''],
      ['Which word is spelt correctly?', ['environment', 'enviroment', 'envirnoment', 'environmant'], ''],
      ['Which word is spelt correctly?', ['knowledge', 'knowlege', 'knoledge', 'nowledge'], ''],
      ['Which word is spelt correctly?', ['committee', 'commitee', 'comittee', 'committe'], 'Double m, double t, double e.'],
      ['Which word is spelt correctly?', ['accommodation', 'accomodation', 'acommodation', 'accommodasion'], 'Double c and double m.'],
      ['Which word is spelt correctly?', ['embarrass', 'embarass', 'embbarass', 'embarras'], 'Double r and double s.'],
      ['Which word is spelt correctly?', ['occurrence', 'occurence', 'ocurrence', 'occurrance'], ''],
      ['Which word is spelt correctly?', ['business', 'buisness', 'busness', 'bussiness'], ''],
    ],
    words: [['SCHOOL', 'Where you learn'], ['FRIEND', 'Someone you like and trust'], ['BECAUSE', 'A word that gives a reason'], ['PEOPLE', 'More than one person'], ['NIGERIA', 'Our country'], ['TEACHER', 'Person who teaches'], ['ELEPHANT', 'A very big animal with a trunk'], ['HOSPITAL', 'Where sick people are treated'], ['LIBRARY', 'A room full of books'], ['NECESSARY', 'Needed; must be done']],
  },
  {
    id: 'prepositions', title: 'Prepositions', icon: '📍', grades: [3, 9],
    learn: 'Prepositions show position or link words: in, on, at, under, between, among, of, for. We say “on Monday”, “in 2015”, “at 8 o’clock”, “between two people” and “among many”.',
    q: [
      ['“We have English lessons ___ Monday.”', ['on', 'in', 'at', 'by'], 'Use “on” with days.'],
      ['“I was born ___ 2015.”', ['in', 'on', 'at', 'by'], 'Use “in” with years and months.'],
      ['“The class starts ___ 8 o’clock.”', ['at', 'in', 'on', 'for'], 'Use “at” with clock times.'],
      ['“Share the orange ___ the two boys.”', ['between', 'among', 'inside', 'within'], '“Between” is used for two.'],
      ['“Share the sweets ___ all the pupils in the class.”', ['among', 'between', 'inside', 'with'], '“Among” is used for more than two.'],
      ['“Kola is good ___ Mathematics.”', ['at', 'in', 'on', 'for'], 'We say “good at” a subject.'],
      ['“She is afraid ___ dogs.”', ['of', 'from', 'with', 'for'], ''],
      ['“He is interested ___ football.”', ['in', 'on', 'at', 'for'], ''],
      ['“The teacher was angry ___ the noisy pupils.”', ['with', 'on', 'for', 'at about'], 'We are angry with a person.'],
      ['“This gift is different ___ that one.”', ['from', 'with', 'on', 'of'], ''],
      ['“He insisted ___ seeing the principal.”', ['on', 'in', 'at', 'for'], ''],
      ['“The thief was accused ___ stealing a phone.”', ['of', 'for', 'with', 'on'], ''],
    ],
  },
  {
    id: 'synonyms', title: 'Words with Similar Meanings', icon: '🤝', grades: [4, 9],
    learn: 'Synonyms are words with the same or nearly the same meaning: big – large, begin – start, quick – fast.',
    q: [
      ['Choose the word nearest in meaning to “big”.', ['large', 'tiny', 'short', 'thin'], ''],
      ['Choose the word nearest in meaning to “begin”.', ['start', 'end', 'stop', 'finish'], ''],
      ['Choose the word nearest in meaning to “quick”.', ['fast', 'slow', 'lazy', 'late'], ''],
      ['Choose the word nearest in meaning to “glad”.', ['happy', 'sad', 'angry', 'tired'], ''],
      ['Choose the word nearest in meaning to “wealthy”.', ['rich', 'poor', 'kind', 'proud'], ''],
      ['Choose the word nearest in meaning to “clever”.', ['intelligent', 'foolish', 'careless', 'slow'], ''],
      ['Choose the word nearest in meaning to “purchase”.', ['buy', 'sell', 'borrow', 'lend'], ''],
      ['Choose the word nearest in meaning to “finish”.', ['complete', 'start', 'begin', 'open'], ''],
      ['Choose the word nearest in meaning to “shout”.', ['yell', 'whisper', 'listen', 'mumble'], ''],
      ['Choose the word nearest in meaning to “brave”.', ['courageous', 'fearful', 'timid', 'weak'], ''],
    ],
    pairs: [['big', 'large'], ['start', 'begin'], ['quick', 'fast'], ['glad', 'happy'], ['rich', 'wealthy'], ['buy', 'purchase'], ['end', 'finish'], ['little', 'small']],
  },
  {
    id: 'partsofspeech', title: 'Parts of Speech', icon: '🧩', grades: [6, 10],
    learn: 'The eight parts of speech: noun, pronoun, verb, adjective, adverb, preposition, conjunction and interjection. An adverb tells how, when or where (quickly, yesterday, here).',
    q: [
      ['In “She sings beautifully”, “beautifully” is…', ['an adverb', 'an adjective', 'a verb', 'a noun'], 'It tells us how she sings.'],
      ['In “Ada and Chidi went home”, “and” is…', ['a conjunction', 'a preposition', 'a pronoun', 'an adverb'], 'Conjunctions join words or clauses.'],
      ['In “Wow! We won”, “Wow” is…', ['an interjection', 'a conjunction', 'a noun', 'an adverb'], 'Interjections express sudden feeling.'],
      ['In “The cat is under the table”, “under” is…', ['a preposition', 'an adverb', 'a conjunction', 'an adjective'], ''],
      ['In “They arrived yesterday”, “yesterday” is…', ['an adverb', 'a noun', 'a verb', 'a preposition'], 'It tells us when they arrived.'],
      ['How many parts of speech are there in English?', ['8', '6', '10', '5'], ''],
      ['In “The happy children danced”, “happy” is…', ['an adjective', 'an adverb', 'a noun', 'a verb'], ''],
      ['Which of these is a conjunction?', ['but', 'quickly', 'under', 'they'], ''],
      ['In “Honesty is the best policy”, “Honesty” is…', ['an abstract noun', 'a proper noun', 'an adjective', 'a verb'], 'Abstract nouns name ideas or qualities we cannot touch.'],
      ['In “He ran fast”, “fast” is…', ['an adverb', 'an adjective', 'a noun', 'a preposition'], 'It tells us how he ran.'],
    ],
    groups: { Nouns: ['honesty', 'Kaduna', 'teacher', 'happiness'], Verbs: ['run', 'think', 'build', 'write'], Adjectives: ['tall', 'brilliant', 'green', 'noisy'], Adverbs: ['quickly', 'softly', 'yesterday', 'always'] },
    pairs: [['Noun', 'Names a person, place or thing'], ['Verb', 'Shows action or being'], ['Adjective', 'Describes a noun'], ['Adverb', 'Tells how, when or where'], ['Conjunction', 'Joins words or clauses'], ['Interjection', 'Shows sudden feeling'], ['Preposition', 'Shows position or relation'], ['Pronoun', 'Replaces a noun']],
  },
  {
    id: 'tenses', title: 'Tenses', icon: '⏳', grades: [6, 10],
    learn: 'Simple present: She goes. Present continuous: She is going. Simple past: She went. Present perfect: She has gone. Past continuous: She was going. Future: She will go.',
    q: [
      ['“She ___ to school every day.”', ['goes', 'go', 'going', 'gone'], 'A habit uses the simple present; with “she” add -es.'],
      ['“They ___ football when the rain started.”', ['were playing', 'are playing', 'have played', 'play'], 'An action in progress in the past: past continuous.'],
      ['“I ___ my homework already.”', ['have done', 'do', 'am doing', 'will do'], '“Already” goes with the present perfect.'],
      ['“He ___ in Lagos since 2010.”', ['has lived', 'lives', 'is living', 'lived'], '“Since” + a point in time goes with the present perfect.'],
      ['“Look! The baby ___.”', ['is sleeping', 'sleeps', 'slept', 'has slept'], '“Look!” shows something happening now: present continuous.'],
      ['“By the time we arrived, the film ___.”', ['had started', 'has started', 'starts', 'is starting'], 'An action completed before another past action: past perfect.'],
      ['“Tomorrow, we ___ our grandparents.”', ['will visit', 'visited', 'have visited', 'were visiting'], ''],
      ['“Water ___ at 100 °C.”', ['boils', 'is boiling', 'boiled', 'has boiled'], 'General truths use the simple present.'],
      ['“If I ___ you, I would study harder.”', ['were', 'am', 'was being', 'will be'], 'Imaginary conditions use “were”.'],
      ['“If it rains, we ___ indoors.”', ['will stay', 'would stay', 'stayed', 'had stayed'], 'First conditional: if + present, will + verb.'],
    ],
  },
  {
    id: 'concord', title: 'Concord (Agreement)', icon: '🤝', grades: [7, 12],
    learn: 'The verb must agree with its subject. Singular subject → singular verb (The boy runs). “Each”, “every”, “everybody” and “one of…” take singular verbs. With “neither…nor” and “either…or”, the verb agrees with the nearer subject.',
    q: [
      ['“Each of the boys ___ a book.”', ['has', 'have', 'are having', 'were having'], '“Each” is singular.'],
      ['“Neither the teacher nor the students ___ present.”', ['were', 'was', 'is', 'has been'], 'The verb agrees with the nearer subject, “students”.'],
      ['“The news ___ good.”', ['is', 'are', 'were', 'have been'], '“News” is an uncountable noun and takes a singular verb.'],
      ['“Mathematics ___ my favourite subject.”', ['is', 'are', 'were', 'have been'], 'Subjects like Mathematics and Physics are singular.'],
      ['“One of the students ___ absent today.”', ['is', 'are', 'were', 'have been'], 'The subject is “one”, which is singular.'],
      ['“Everybody ___ happy with the result.”', ['is', 'are', 'were', 'have been'], ''],
      ['“The scissors ___ very sharp.”', ['are', 'is', 'was', 'has been'], '“Scissors” is always plural.'],
      ['“Either John or his friends ___ coming.”', ['are', 'is', 'was', 'has been'], 'The nearer subject, “friends”, is plural.'],
      ['“Bread and butter ___ my favourite breakfast.”', ['is', 'are', 'were', 'have been'], 'Two nouns forming one idea take a singular verb.'],
      ['“The furniture in the hall ___ new.”', ['is', 'are', 'were', 'have been'], '“Furniture” is uncountable.'],
      ['“Two hundred naira ___ not enough for the book.”', ['is', 'are', 'were', 'have been'], 'An amount of money is treated as one sum.'],
      ['“The boy, together with his parents, ___ travelling today.”', ['is', 'are', 'were', 'have been'], '“Together with…” does not change the subject, “the boy”.'],
      ['“The cattle ___ grazing in the field.”', ['are', 'is', 'was', 'has been'], '“Cattle” is a plural noun.'],
    ],
  },
  {
    id: 'voice', title: 'Active & Passive Voice', icon: '🔁', grades: [8, 11],
    learn: 'Active: the subject does the action (Ada wrote the letter). Passive: the subject receives it (The letter was written by Ada). Form the passive with “be” + past participle.',
    q: [
      ['Change to passive: “The boy kicked the ball.”', ['The ball was kicked by the boy.', 'The ball is kicked by the boy.', 'The boy was kicked by the ball.', 'The ball kicked the boy.'], ''],
      ['Change to passive: “Ada writes a letter.”', ['A letter is written by Ada.', 'A letter was written by Ada.', 'A letter has written Ada.', 'Ada is written by a letter.'], ''],
      ['Change to passive: “They are building a house.”', ['A house is being built by them.', 'A house was built by them.', 'A house is built by them.', 'A house has been building.'], ''],
      ['Change to passive: “The teacher has marked the scripts.”', ['The scripts have been marked by the teacher.', 'The scripts were marked by the teacher.', 'The scripts are marked by the teacher.', 'The scripts had marked the teacher.'], ''],
      ['“The thief was caught by the police” is in the…', ['Passive voice', 'Active voice', 'Future tense', 'Imperative mood'], ''],
      ['Change to active: “The cake was eaten by Musa.”', ['Musa ate the cake.', 'Musa eats the cake.', 'The cake ate Musa.', 'Musa has been eaten.'], ''],
    ],
  },
  {
    id: 'figures', title: 'Figures of Speech', icon: '🎭', grades: [8, 12],
    learn: 'Simile compares with “like” or “as”. Metaphor compares directly. Personification gives human qualities to things. Hyperbole exaggerates. Onomatopoeia imitates sounds. Alliteration repeats first consonant sounds.',
    q: [
      ['“As brave as a lion” is an example of…', ['Simile', 'Metaphor', 'Personification', 'Hyperbole'], 'It compares using “as”.'],
      ['“The classroom was a zoo” is an example of…', ['Metaphor', 'Simile', 'Onomatopoeia', 'Alliteration'], 'A direct comparison without “like” or “as”.'],
      ['“The wind whispered through the trees” is an example of…', ['Personification', 'Simile', 'Hyperbole', 'Irony'], 'The wind is given a human action (whispering).'],
      ['“I have told you a million times!” is an example of…', ['Hyperbole', 'Metaphor', 'Euphemism', 'Simile'], 'It is a deliberate exaggeration.'],
      ['“The bees buzzed” uses…', ['Onomatopoeia', 'Metaphor', 'Oxymoron', 'Irony'], '“Buzz” imitates the sound.'],
      ['“Peter Piper picked a peck of pickled peppers” uses…', ['Alliteration', 'Simile', 'Hyperbole', 'Personification'], 'Repetition of the “p” sound.'],
      ['“Bitter-sweet” and “deafening silence” are examples of…', ['Oxymoron', 'Simile', 'Hyperbole', 'Litotes'], 'Two opposite ideas side by side.'],
      ['Saying “he passed away” instead of “he died” is…', ['Euphemism', 'Hyperbole', 'Irony', 'Metaphor'], 'A mild way of saying something unpleasant.'],
      ['A fire station burning down is an example of…', ['Irony', 'Simile', 'Alliteration', 'Onomatopoeia'], 'The opposite of what is expected happens.'],
      ['“He runs like a cheetah” is an example of…', ['Simile', 'Metaphor', 'Personification', 'Paradox'], ''],
    ],
    pairs: [['Simile', 'Comparison with like/as'], ['Metaphor', 'Direct comparison'], ['Personification', 'Human qualities to things'], ['Hyperbole', 'Deliberate exaggeration'], ['Onomatopoeia', 'Word imitating a sound'], ['Alliteration', 'Repeated first consonant sound'], ['Oxymoron', 'Opposite words together'], ['Euphemism', 'Mild word for something harsh']],
  },
  {
    id: 'idioms', title: 'Idioms', icon: '💬', grades: [8, 12],
    learn: 'An idiom is an expression whose meaning is different from the meaning of its separate words, e.g. “a piece of cake” means “very easy”.',
    q: [
      ['“To let the cat out of the bag” means to…', ['reveal a secret', 'free an animal', 'go shopping', 'be very angry'], ''],
      ['“The exam was a piece of cake” means the exam was…', ['very easy', 'very sweet', 'very short', 'very difficult'], ''],
      ['“To bury the hatchet” means to…', ['make peace', 'hide a weapon', 'dig a farm', 'start a fight'], ''],
      ['“She burnt the midnight oil before the exam” means she…', ['studied late into the night', 'cooked at night', 'wasted fuel', 'slept early'], ''],
      ['“To take to one’s heels” means to…', ['run away', 'walk slowly', 'dance', 'wear shoes'], ''],
      ['“Once in a blue moon” means…', ['very rarely', 'every night', 'every month', 'at full moon'], ''],
      ['“He is the black sheep of the family” means he…', ['brings shame to the family', 'is the youngest', 'is the favourite', 'looks after the animals'], ''],
      ['“Stop beating about the bush” means…', ['come to the point', 'stop clearing the farm', 'stop hunting', 'stop fighting'], ''],
      ['“A bone of contention” is…', ['a subject of disagreement', 'a broken bone', 'a gift for a dog', 'a peace offering'], ''],
      ['“You have hit the nail on the head” means you…', ['are exactly right', 'have hurt yourself', 'are a carpenter', 'are wrong'], ''],
      ['“The new stadium became a white elephant” means it…', ['cost a lot but was of little use', 'was painted white', 'housed animals', 'was very popular'], ''],
      ['“To pull someone’s leg” means to…', ['tease or joke with them', 'hurt them', 'help them walk', 'trip them'], ''],
    ],
    pairs: [['A piece of cake', 'Very easy'], ['Bury the hatchet', 'Make peace'], ['Take to one’s heels', 'Run away'], ['Once in a blue moon', 'Very rarely'], ['Black sheep', 'Disgrace to a group'], ['White elephant', 'Costly but useless'], ['Wet blanket', 'One who spoils fun'], ['Burn the midnight oil', 'Work late into the night']],
  },
  {
    id: 'letters', title: 'Letter Writing', icon: '✉️', grades: [6, 12],
    learn: 'A formal letter has two addresses (yours and the receiver’s), a title, “Dear Sir/Madam” and ends with “Yours faithfully”. An informal letter has only your address, a friendly greeting and ends with e.g. “Yours sincerely” or “Your loving son”.',
    q: [
      ['How many addresses does a formal letter have?', ['Two', 'One', 'Three', 'None'], 'The writer’s address and the receiver’s address.'],
      ['How many addresses does an informal letter (to a friend) have?', ['One', 'Two', 'Three', 'None'], 'Only the writer’s address.'],
      ['A formal letter that begins “Dear Sir” should end with…', ['Yours faithfully', 'Yours lovingly', 'Your friend', 'Cheers'], ''],
      ['Which part of a formal letter states what the letter is about?', ['The title (heading)', 'The salutation', 'The complimentary close', 'The address'], ''],
      ['“Dear Sir” in a letter is called the…', ['Salutation', 'Subscription', 'Title', 'Body'], ''],
      ['A letter to your friend about your holiday is…', ['An informal letter', 'A formal letter', 'A semi-formal letter', 'An application letter'], ''],
      ['A letter to your principal asking for permission is…', ['A formal letter', 'An informal letter', 'A friendly letter', 'A note'], ''],
      ['Where is the writer’s address placed in a letter?', ['Top right-hand corner', 'Bottom left', 'Middle of the page', 'After the signature'], ''],
    ],
    groups: { 'Formal letter': ['Two addresses', 'A title', 'Dear Sir', 'Yours faithfully', 'Official language'], 'Informal letter': ['One address', 'No title', 'Dear Ada', 'Your loving friend', 'Friendly language'] },
  },
  {
    id: 'oral', title: 'Oral English: Sounds & Stress', icon: '🗣️', grades: [9, 12],
    learn: 'Some letters are silent: k in “knife”, w in “write”, b in “lamb”. Two-syllable words used as nouns are often stressed on the first syllable (a REcord), but as verbs on the second (to reCORD).',
    q: [
      ['Which letter is silent in “knife”?', ['k', 'n', 'f', 'e only'], ''],
      ['Which letter is silent in “lamb”?', ['b', 'l', 'm', 'a'], ''],
      ['Which letter is silent in “hour”?', ['h', 'o', 'u', 'r'], ''],
      ['Which letter is silent in “listen”?', ['t', 's', 'l', 'n'], ''],
      ['Which letter is silent in “psalm”?', ['p', 's', 'm', 'a'], ''],
      ['Which letter is silent in “island”?', ['s', 'l', 'd', 'n'], ''],
      ['Which letter is silent in “wrong”?', ['w', 'r', 'g', 'n'], ''],
      ['Which letter is silent in “debt”?', ['b', 'd', 't', 'e'], ''],
      ['Which letter is silent in “autumn”?', ['n (the last letter)', 'a', 't', 'u'], ''],
      ['When “record” is used as a verb (to record), which syllable is stressed?', ['The second: re-CORD', 'The first: RE-cord', 'Both equally', 'Neither'], ''],
      ['When “present” is used as a noun (a gift), which syllable is stressed?', ['The first: PRE-sent', 'The second: pre-SENT', 'Both equally', 'Neither'], ''],
      ['Which word rhymes with “cake”?', ['lake', 'cat', 'kick', 'back'], ''],
      ['Which word has the same vowel sound as “seat”?', ['feet', 'sit', 'set', 'sat'], ''],
      ['In “photograph”, which letters make the /f/ sound?', ['ph', 'gr', 'ot', 'ap'], ''],
    ],
    groups: { 'Silent k': ['knife', 'knee', 'know', 'knock'], 'Silent b': ['lamb', 'climb', 'comb', 'thumb'], 'Silent w': ['write', 'wrong', 'answer', 'wrist'] },
  },
  {
    id: 'lexis', title: 'Lexis: Synonyms & Antonyms', icon: '📚', grades: [10, 12],
    learn: 'In WAEC-style lexis questions, choose the option nearest in meaning (synonym) or opposite in meaning (antonym) to the word in the sentence.',
    q: [
      ['Choose the word OPPOSITE in meaning to “abundant”: Food was abundant during the festival.', ['scarce', 'plenty', 'sufficient', 'delicious'], ''],
      ['Choose the word NEAREST in meaning to “candid”: She gave a candid opinion.', ['frank', 'secret', 'rude', 'careless'], ''],
      ['Choose the word NEAREST in meaning to “obsolete”: That machine is obsolete.', ['outdated', 'modern', 'expensive', 'broken'], ''],
      ['Choose the word NEAREST in meaning to “diligent”: Ada is a diligent student.', ['hardworking', 'lazy', 'brilliant', 'quiet'], ''],
      ['Choose the word OPPOSITE in meaning to “temporary”: He got a temporary job.', ['permanent', 'short', 'brief', 'part-time'], ''],
      ['Choose the word OPPOSITE in meaning to “hostile”: The crowd was hostile.', ['friendly', 'angry', 'large', 'noisy'], ''],
      ['Choose the word NEAREST in meaning to “reluctant”: He was reluctant to leave.', ['unwilling', 'eager', 'happy', 'quick'], ''],
      ['Choose the word OPPOSITE in meaning to “generous”: The chief is generous.', ['stingy', 'kind', 'wealthy', 'humble'], ''],
      ['Choose the word OPPOSITE in meaning to “humble”: The champion remained humble.', ['arrogant', 'modest', 'gentle', 'calm'], ''],
      ['Choose the word NEAREST in meaning to “commence”: The exam will commence at 9 a.m.', ['begin', 'end', 'continue', 'pause'], ''],
      ['Choose the word NEAREST in meaning to “affluent”: They live in an affluent area.', ['wealthy', 'poor', 'crowded', 'quiet'], ''],
      ['Choose the word OPPOSITE in meaning to “optimistic”: She is optimistic about the result.', ['pessimistic', 'hopeful', 'confident', 'cheerful'], ''],
      ['Choose the word OPPOSITE in meaning to “conceal”: Do not conceal the truth.', ['reveal', 'hide', 'cover', 'bury'], ''],
      ['Choose the word NEAREST in meaning to “vacant”: The seat is vacant.', ['empty', 'occupied', 'broken', 'reserved'], ''],
      ['Choose the word OPPOSITE in meaning to “deteriorate”: His health began to deteriorate.', ['improve', 'worsen', 'decline', 'fail'], ''],
    ],
    pairs: [['abundant', 'plentiful'], ['candid', 'frank'], ['diligent', 'hardworking'], ['obsolete', 'outdated'], ['commence', 'begin'], ['affluent', 'wealthy'], ['reluctant', 'unwilling'], ['vacant', 'empty']],
  },
  {
    id: 'tags', title: 'Question Tags', icon: '❓', grades: [9, 12],
    learn: 'A positive statement takes a negative tag (She is coming, isn’t she?). A negative statement takes a positive tag (You don’t like rice, do you?). Special: “I am…, aren’t I?” and “Let’s…, shall we?”',
    q: [
      ['“She is coming, ___?”', ["isn't she", 'is she', "doesn't she", "wasn't she"], ''],
      ['“They have finished, ___?”', ["haven't they", 'have they', "didn't they", "aren't they"], ''],
      ['“He can swim, ___?”', ["can't he", 'can he', "doesn't he", "isn't he"], ''],
      ['“You don’t like rice, ___?”', ['do you', "don't you", 'are you', 'did you'], ''],
      ['“Let’s go to the field, ___?”', ['shall we', "won't we", "don't we", 'do we'], ''],
      ['“I am your friend, ___?”', ["aren't I", "amn't I", 'am I', "isn't I"], ''],
      ['“Nobody came to the party, ___?”', ['did they', "didn't they", 'did he', "didn't he"], '“Nobody” is negative and uses “they” in the tag.'],
      ['“He went home early, ___?”', ["didn't he", 'did he', "wasn't he", "hasn't he"], ''],
      ['“There is a problem, ___?”', ["isn't there", "isn't it", 'is there', "wasn't it"], ''],
      ['“She rarely eats meat, ___?”', ['does she', "doesn't she", 'is she', "isn't she"], '“Rarely” makes the statement negative.'],
    ],
  },
  {
    id: 'literature', title: 'Literature: Terms & Authors', icon: '📖', grades: [9, 12],
    learn: 'The three genres of literature are prose, drama and poetry. Key terms: plot (sequence of events), setting (time and place), theme (main idea), protagonist (main character).',
    q: [
      ['The three genres of literature are…', ['Prose, drama and poetry', 'Novel, story and play', 'Poem, song and dance', 'Fiction, fact and film'], ''],
      ['The main character in a story is called the…', ['Protagonist', 'Antagonist', 'Narrator', 'Audience'], ''],
      ['The character who opposes the main character is the…', ['Antagonist', 'Protagonist', 'Hero', 'Chorus'], ''],
      ['The time and place in which a story happens is its…', ['Setting', 'Plot', 'Theme', 'Style'], ''],
      ['A poem of fourteen lines is called a…', ['Sonnet', 'Haiku', 'Couplet', 'Ballad'], ''],
      ['A poem that mourns the dead is called an…', ['Elegy', 'Ode', 'Epic', 'Ballad'], ''],
      ['Two consecutive lines of poetry that rhyme form a…', ['Couplet', 'Quatrain', 'Stanza of six', 'Sonnet'], ''],
      ['Going back in a story to show earlier events is called…', ['Flashback', 'Foreshadowing', 'Suspense', 'Climax'], ''],
      ['Who wrote “Things Fall Apart”?', ['Chinua Achebe', 'Wole Soyinka', 'Chimamanda Ngozi Adichie', 'Ola Rotimi'], 'Published in 1958.'],
      ['Who wrote the play “The Lion and the Jewel”?', ['Wole Soyinka', 'Chinua Achebe', 'Elechi Amadi', 'Flora Nwapa'], ''],
      ['In 1986, who became the first African to win the Nobel Prize in Literature?', ['Wole Soyinka', 'Chinua Achebe', 'Ngugi wa Thiong’o', 'Cyprian Ekwensi'], ''],
      ['Who wrote “The Gods Are Not to Blame”?', ['Ola Rotimi', 'Wole Soyinka', 'J. P. Clark', 'Zulu Sofola'], ''],
      ['Who wrote “Purple Hibiscus”?', ['Chimamanda Ngozi Adichie', 'Buchi Emecheta', 'Flora Nwapa', 'Sefi Atta'], ''],
      ['A play that ends sadly, usually with the downfall of the hero, is a…', ['Tragedy', 'Comedy', 'Farce', 'Satire'], ''],
      ['Writing that uses humour to criticise people or society is…', ['Satire', 'Elegy', 'Tragedy', 'Epic'], ''],
    ],
    pairs: [['Things Fall Apart', 'Chinua Achebe'], ['The Lion and the Jewel', 'Wole Soyinka'], ['Purple Hibiscus', 'Chimamanda Adichie'], ['The Concubine', 'Elechi Amadi'], ['Efuru', 'Flora Nwapa'], ['The Gods Are Not to Blame', 'Ola Rotimi'], ['Sonnet', '14-line poem'], ['Elegy', 'Poem mourning the dead']],
    words: [['PLOT', 'The sequence of events in a story'], ['THEME', 'The main idea of a literary work'], ['SETTING', 'Time and place of a story'], ['STANZA', 'A group of lines in a poem'], ['PROSE', 'Ordinary written language, not verse'], ['DRAMA', 'Literature written to be acted']],
  },
];

export default {
  id: 'english', name: 'English', icon: '📖', color: '#e5484d',
  note: 'English Studies (Basic) · English Language (JSS/SSS).',
  topics,
};
