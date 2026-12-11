// Chemistry (SSS 1-3).
import { rnd, pick, shuffle, near, pad } from './helpers.js';

const ELEMENTS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'];
const NAMES = ['', 'hydrogen', 'helium', 'lithium', 'beryllium', 'boron', 'carbon', 'nitrogen', 'oxygen', 'fluorine', 'neon', 'sodium', 'magnesium', 'aluminium', 'silicon', 'phosphorus', 'sulphur', 'chlorine', 'argon', 'potassium', 'calcium'];
// Simple shell model used in school for the first 20 elements: 2, 8, 8, 2.
const config = (z) => { const out = []; let left = z; for (const cap of [2, 8, 8, 2]) { if (left <= 0) break; out.push(Math.min(cap, left)); left -= cap; } return out.join(', '); };
const MASS = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, S: 32, Cl: 35.5, K: 39, Ca: 40 };
const COMPOUNDS = [
  ['H₂O', { H: 2, O: 1 }], ['CO₂', { C: 1, O: 2 }], ['NaCl', { Na: 1, Cl: 1 }], ['NH₃', { N: 1, H: 3 }], ['CH₄', { C: 1, H: 4 }],
  ['H₂SO₄', { H: 2, S: 1, O: 4 }], ['CaCO₃', { Ca: 1, C: 1, O: 3 }], ['NaOH', { Na: 1, O: 1, H: 1 }], ['MgO', { Mg: 1, O: 1 }],
  ['HCl', { H: 1, Cl: 1 }], ['KOH', { K: 1, O: 1, H: 1 }], ['C₆H₁₂O₆', { C: 6, H: 12, O: 6 }], ['HNO₃', { H: 1, N: 1, O: 3 }],
];
const molar = (f) => Object.entries(f).reduce((a, [el, n]) => a + MASS[el] * n, 0);
const PREFIX = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
const subN = (n) => (n === 1 ? '' : String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''));

export default {
  id: 'chemistry', name: 'Chemistry', icon: '⚗️', color: '#db2777',
  topics: [
    {
      id: 'atoms', title: 'Atomic Structure', icon: '⚛️', grades: [10, 11],
      learn: 'An atom has protons (+) and neutrons (no charge) in the nucleus, and electrons (−) in shells. Atomic number = number of protons. Mass number = protons + neutrons. Isotopes have the same atomic number but different mass numbers.',
      gen() {
        const t = rnd(0, 2);
        if (t === 0) {
          const z = rnd(3, 20); const correct = config(z);
          const ws = shuffle([z - 1, z + 1, z + 2, z - 2].filter((x) => x >= 1 && x <= 20)).map(config).filter((c) => c !== correct);
          const alt = [config(z).replace(/(\d+)$/, (m) => String(+m + 1)), config(z).split(', ').reverse().join(', ')].filter((c) => c !== correct);
          return { q: `What is the electron configuration of ${NAMES[z]} (atomic number ${z})?`, a: correct, w: [...new Set([...ws, ...alt])].slice(0, 3), e: `Fill shells in order (2, 8, 8, …): ${correct}.` };
        }
        const [sym, z, A] = pick([['Na', 11, 23], ['Mg', 12, 24], ['Al', 13, 27], ['Cl', 17, 35], ['K', 19, 39], ['Ca', 20, 40], ['C', 6, 12], ['O', 8, 16], ['N', 7, 14], ['F', 9, 19], ['P', 15, 31], ['S', 16, 32]]);
        if (t === 1) return { q: `An atom of ${sym} has atomic number ${z} and mass number ${A}. How many neutrons does it have?`, a: A - z, w: pad(A - z, [z, A, A + z], { min: 0 }), e: `Neutrons = mass number − atomic number = ${A} − ${z} = ${A - z}` };
        return { q: `How many electrons are in a neutral atom of ${sym} (atomic number ${z}, mass number ${A})?`, a: z, w: pad(z, [A - z, A, z + 1], { min: 1 }), e: `In a neutral atom, electrons = protons = atomic number = ${z}.` };
      },
      q: [
        ['Which particle has a positive charge?', ['Proton', 'Electron', 'Neutron', 'Photon'], ''],
        ['Which particle has no charge?', ['Neutron', 'Proton', 'Electron', 'Ion'], ''],
        ['The atomic number of an element is the number of…', ['protons', 'neutrons', 'protons plus neutrons', 'shells'], ''],
        ['Atoms of the same element with different numbers of neutrons are called…', ['Isotopes', 'Isomers', 'Allotropes', 'Ions'], ''],
        ['Who proposed that matter is made of indivisible atoms (atomic theory, 1803)?', ['John Dalton', 'J. J. Thomson', 'Ernest Rutherford', 'Niels Bohr'], ''],
        ['Who discovered the electron?', ['J. J. Thomson', 'James Chadwick', 'Ernest Rutherford', 'John Dalton'], ''],
        ['Who discovered the neutron?', ['James Chadwick', 'J. J. Thomson', 'Niels Bohr', 'Henry Moseley'], ''],
        ['The gold-foil experiment that showed atoms have a small dense nucleus was led by…', ['Ernest Rutherford', 'John Dalton', 'Dmitri Mendeleev', 'Robert Boyle'], ''],
      ],
      pairs: [['Proton', 'Positive charge'], ['Electron', 'Negative charge'], ['Neutron', 'No charge'], ['Atomic number', 'Number of protons'], ['Mass number', 'Protons + neutrons'], ['Isotopes', 'Same Z, different mass']],
    },
    {
      id: 'periodic', title: 'Periodic Table & Symbols', icon: '🧱', grades: [10, 12],
      learn: 'Group 1: alkali metals. Group 2: alkaline earth metals. Group 17 (VII): halogens. Group 18 (0): noble gases. The period number equals the number of electron shells. Mendeleev arranged the first widely used periodic table.',
      gen() {
        const z = rnd(1, 20);
        const others = shuffle(ELEMENTS.slice(1).filter((s) => s !== ELEMENTS[z])).slice(0, 3);
        return { q: `What is the chemical symbol for ${NAMES[z]}?`, a: ELEMENTS[z], w: others, e: `${NAMES[z][0].toUpperCase() + NAMES[z].slice(1)}: ${ELEMENTS[z]} (atomic number ${z}).` };
      },
      q: [
        ['Group 1 elements are called…', ['Alkali metals', 'Halogens', 'Noble gases', 'Transition metals'], ''],
        ['Group 17 (VII) elements such as chlorine are called…', ['Halogens', 'Alkali metals', 'Noble gases', 'Metalloids'], ''],
        ['Helium, neon and argon are…', ['Noble (inert) gases', 'Halogens', 'Alkali metals', 'Alkaline earth metals'], ''],
        ['Who is credited with the first widely used periodic table (1869)?', ['Dmitri Mendeleev', 'John Dalton', 'Antoine Lavoisier', 'Michael Faraday'], ''],
        ['The modern periodic table arranges elements in order of increasing…', ['atomic number', 'mass number', 'density', 'melting point'], ''],
        ['Elements in the same group have the same number of…', ['outer (valence) electrons', 'neutrons', 'shells', 'protons'], ''],
        ['The symbol for lead is…', ['Pb', 'Ld', 'Le', 'L'], 'From the Latin “plumbum”.'],
        ['The symbol for mercury is…', ['Hg', 'Me', 'Mr', 'Hy'], ''],
        ['The symbol for silver is…', ['Ag', 'Si', 'Sv', 'Sl'], ''],
        ['Which element is a liquid metal at room temperature?', ['Mercury', 'Iron', 'Sodium', 'Copper'], ''],
      ],
      pairs: [['Pb', 'Lead'], ['Hg', 'Mercury'], ['Ag', 'Silver'], ['Au', 'Gold'], ['Fe', 'Iron'], ['Cu', 'Copper'], ['Sn', 'Tin'], ['Zn', 'Zinc']],
    },
    {
      id: 'bonding', title: 'Chemical Bonding', icon: '🔗', grades: [10, 11],
      learn: 'Ionic (electrovalent) bonds form when electrons are transferred, usually from a metal to a non-metal (NaCl). Covalent bonds form when non-metal atoms share electrons (H₂O, CH₄). Metallic bonds hold metal atoms in a “sea” of electrons.',
      q: [
        ['A bond formed by the transfer of electrons is…', ['Ionic (electrovalent)', 'Covalent', 'Metallic', 'Hydrogen bond'], ''],
        ['A bond formed by sharing pairs of electrons is…', ['Covalent', 'Ionic', 'Metallic', 'Dative only'], ''],
        ['Sodium chloride (NaCl) is held together by…', ['Ionic bonds', 'Covalent bonds', 'Metallic bonds', 'Van der Waals forces only'], ''],
        ['Methane (CH₄) is held together by…', ['Covalent bonds', 'Ionic bonds', 'Metallic bonds', 'Hydrogen bonds'], ''],
        ['A covalent bond in which both shared electrons come from one atom is…', ['Dative (coordinate) covalent', 'Ionic', 'Metallic', 'Polar ionic'], 'The ammonium ion (NH₄⁺) contains one.'],
        ['Ionic compounds usually…', ['have high melting points and conduct electricity when molten', 'are gases at room temperature', 'never dissolve in water', 'have very low melting points'], ''],
        ['Noble gases are unreactive because they have…', ['a full outer shell of electrons', 'no electrons', 'too many protons', 'no neutrons'], ''],
      ],
      groups: { 'Ionic compounds': ['NaCl', 'MgO', 'KBr', 'CaCl₂', 'LiF'], 'Covalent compounds': ['H₂O', 'CO₂', 'CH₄', 'NH₃', 'HCl gas'] },
    },
    {
      id: 'acids', title: 'Acids, Bases & Salts', icon: '🍋', grades: [10, 12],
      learn: 'Acids have pH below 7 and turn blue litmus red. Bases (alkalis) have pH above 7 and turn red litmus blue. pH 7 is neutral. Acid + base → salt + water (neutralisation).',
      q: [
        ['A solution with pH 3 is…', ['acidic', 'alkaline', 'neutral', 'a salt'], ''],
        ['A solution with pH 7 is…', ['neutral', 'acidic', 'alkaline', 'concentrated'], ''],
        ['An acid turns blue litmus paper…', ['red', 'blue', 'green', 'colourless'], ''],
        ['An alkali turns red litmus paper…', ['blue', 'red', 'yellow', 'colourless'], ''],
        ['Acid + base → salt + water is called…', ['Neutralisation', 'Oxidation', 'Hydrolysis', 'Fermentation'], ''],
        ['Which acid is found in vinegar?', ['Ethanoic (acetic) acid', 'Citric acid', 'Hydrochloric acid', 'Sulphuric acid'], ''],
        ['Which acid is found in lemons and oranges?', ['Citric acid', 'Lactic acid', 'Nitric acid', 'Ethanoic acid'], ''],
        ['The acid produced in the human stomach is…', ['Hydrochloric acid', 'Sulphuric acid', 'Nitric acid', 'Carbonic acid'], ''],
        ['Phenolphthalein indicator turns ___ in an alkali.', ['pink', 'blue', 'red then green', 'yellow'], ''],
        ['Sodium hydroxide is commonly called…', ['caustic soda', 'baking soda', 'washing soda', 'quicklime'], ''],
        ['Milk of magnesia (magnesium hydroxide) is used as an…', ['antacid for indigestion', 'acid for cleaning', 'insecticide', 'explosive'], ''],
        ['The gas given off when a metal like zinc reacts with dilute hydrochloric acid is…', ['Hydrogen', 'Oxygen', 'Carbon dioxide', 'Chlorine'], ''],
      ],
      groups: { Acids: ['Vinegar', 'Lemon juice', 'Sour milk', 'Stomach acid', 'Soft drinks'], Bases: ['Caustic soda', 'Milk of magnesia', 'Soap solution', 'Wood ash solution', 'Ammonia solution'] },
      pairs: [['Vinegar', 'Ethanoic acid'], ['Lemon', 'Citric acid'], ['Sour milk', 'Lactic acid'], ['Stomach', 'Hydrochloric acid'], ['Caustic soda', 'Sodium hydroxide'], ['Slaked lime', 'Calcium hydroxide']],
    },
    {
      id: 'mole', title: 'The Mole Concept', icon: '⚖️', grades: [10, 12],
      learn: 'Molar mass = sum of relative atomic masses (H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, S = 32, Cl = 35.5, K = 39, Ca = 40). Number of moles = mass ÷ molar mass. One mole contains 6.02 × 10²³ particles (Avogadro’s number).',
      gen() {
        const [f, comp] = pick(COMPOUNDS);
        const M = molar(comp);
        if (Math.random() < 0.5 || !Number.isInteger(M)) {
          return { q: `Calculate the molar mass of ${f}. (H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, S = 32, Cl = 35.5, K = 39, Ca = 40)`, a: `${M} g/mol`, w: pad(M, [M + 16, M - 1, M + 2, M * 2].filter((x) => x > 0)).map((x) => `${x} g/mol`), e: `${Object.entries(comp).map(([el, n]) => `${n > 1 ? n + ' × ' : ''}${el} (${MASS[el]})`).join(' + ')} = ${M} g/mol` };
        }
        const n = pick([0.5, 2, 3, 4, 5, 0.25]);
        const mass = M * n;
        return { q: `How many moles are in ${mass} g of ${f}? (molar mass = ${M} g/mol)`, a: String(n), w: [...new Set([n * 2, n / 2, n + 1, mass / 10].map(String))].filter((x) => x !== String(n)).slice(0, 3), e: `Moles = mass ÷ molar mass = ${mass} ÷ ${M} = ${n}` };
      },
      q: [
        ['Avogadro’s number is approximately…', ['6.02 × 10²³', '3.0 × 10⁸', '9.8 × 10²', '1.6 × 10⁻¹⁹'], ''],
        ['The unit of amount of substance is the…', ['mole', 'gram', 'litre', 'kelvin'], ''],
        ['At s.t.p., one mole of any gas occupies about…', ['22.4 dm³', '1 dm³', '6.02 dm³', '100 dm³'], ''],
        ['Number of moles = ?', ['mass ÷ molar mass', 'molar mass ÷ mass', 'mass × molar mass', 'mass + molar mass'], ''],
      ],
    },
    {
      id: 'gaslaws', title: 'Gas Laws', icon: '🎈', grades: [10, 11],
      learn: 'Boyle’s law (constant temperature): P₁V₁ = P₂V₂. Charles’ law (constant pressure): V₁/T₁ = V₂/T₂ with T in kelvin (K = °C + 273).',
      gen() {
        if (Math.random() < 0.5) {
          const P1 = pick([100, 200, 300, 400]); const V1 = pick([2, 3, 4, 6, 8, 12]); const P2 = pick([50, 100, 150, 200, 400, 600].filter((p) => p !== P1 && (P1 * V1) % p === 0));
          const V2 = (P1 * V1) / P2;
          return { q: `A gas occupies ${V1} dm³ at ${P1} kPa. What volume will it occupy at ${P2} kPa if the temperature stays the same?`, a: `${V2} dm³`, w: pad(V2, [(P2 * V1) / P1, V1, V2 * 2].filter((x) => Number.isFinite(x) && x > 0), { min: 1 }).map((x) => `${+x.toFixed(2)} dm³`), e: `Boyle’s law: V₂ = P₁V₁ ÷ P₂ = ${P1} × ${V1} ÷ ${P2} = ${V2} dm³` };
        }
        const T1 = pick([200, 250, 300, 400]); const V1 = pick([2, 4, 5, 10]); const T2 = pick([300, 400, 500, 600, 800].filter((t) => t !== T1 && (V1 * t) % T1 === 0));
        const V2 = (V1 * T2) / T1;
        return { q: `A gas has a volume of ${V1} dm³ at ${T1} K. Find its volume at ${T2} K at constant pressure.`, a: `${V2} dm³`, w: pad(V2, [(V1 * T1) / T2, V1 + (T2 - T1) / 100, V2 * 2].filter((x) => Number.isFinite(x) && x > 0), { min: 1 }).map((x) => `${+x.toFixed(2)} dm³`), e: `Charles’ law: V₂ = V₁ × T₂ ÷ T₁ = ${V1} × ${T2} ÷ ${T1} = ${V2} dm³` };
      },
      q: [
        ['At constant temperature, the volume of a fixed mass of gas is inversely proportional to its pressure. This is…', ['Boyle’s law', 'Charles’ law', 'Graham’s law', 'Avogadro’s law'], ''],
        ['At constant pressure, the volume of a fixed mass of gas is directly proportional to its absolute temperature. This is…', ['Charles’ law', 'Boyle’s law', 'Dalton’s law', 'Gay-Lussac’s law of combining volumes'], ''],
        ['27 °C is equal to…', ['300 K', '246 K', '273 K', '327 K'], 'K = °C + 273'],
        ['Absolute zero is…', ['0 K (−273 °C)', '0 °C', '100 K', '−100 °C'], ''],
      ],
    },
    {
      id: 'organic', title: 'Organic Chemistry', icon: '🛢️', grades: [11, 12],
      learn: 'Alkanes: CₙH₂ₙ₊₂ (methane CH₄). Alkenes: CₙH₂ₙ (ethene C₂H₄). Alkynes: CₙH₂ₙ₋₂ (ethyne C₂H₂). Alkanols have the –OH group (ethanol C₂H₅OH). Members of a homologous series differ by CH₂.',
      gen() {
        const n = rnd(1, 8);
        const type = n === 1 ? 'ane' : pick(['ane', 'ene', 'yne']);
        const h = type === 'ane' ? 2 * n + 2 : type === 'ene' ? 2 * n : 2 * n - 2;
        const f = (c, hh) => `C${subN(c)}H${subN(hh)}`;
        const ans = f(n, h);
        const ws = [...new Set([f(n, 2 * n + 2), f(n, 2 * n), f(n, Math.max(1, 2 * n - 2)), f(n + 1, h), f(n, h + 1)])].filter((x) => x !== ans).slice(0, 3);
        return { q: `What is the molecular formula of ${PREFIX[n]}${type}?`, a: ans, w: ws, e: `${type === 'ane' ? 'Alkanes: CₙH₂ₙ₊₂' : type === 'ene' ? 'Alkenes: CₙH₂ₙ' : 'Alkynes: CₙH₂ₙ₋₂'} with n = ${n}.` };
      },
      q: [
        ['The general formula of the alkanes is…', ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₊₁OH'], ''],
        ['Members of a homologous series differ from the next member by…', ['CH₂', 'CH₃', 'OH', 'H₂O'], ''],
        ['Alkenes decolourise bromine water because they are…', ['unsaturated (have a C=C double bond)', 'saturated', 'ionic', 'acidic'], ''],
        ['The functional group of the alkanols is…', ['–OH (hydroxyl)', '–COOH', 'C=C', '–CHO'], ''],
        ['The process of separating crude oil into fractions is…', ['Fractional distillation', 'Filtration', 'Cracking only', 'Chromatography'], ''],
        ['Breaking large hydrocarbon molecules into smaller ones is…', ['Cracking', 'Polymerisation', 'Fermentation', 'Esterification'], ''],
        ['The main gas in natural gas is…', ['Methane', 'Ethene', 'Propane', 'Butane'], ''],
        ['Ethanol can be made from sugar by…', ['fermentation with yeast', 'cracking', 'distillation of crude oil only', 'electrolysis'], ''],
        ['An acid reacting with an alcohol produces an…', ['Ester', 'Alkane', 'Alkene', 'Ether only'], 'Esters often have fruity smells.'],
        ['Polythene is made by the polymerisation of…', ['ethene', 'methane', 'ethanol', 'benzene'], ''],
      ],
      pairs: [['Methane', 'CH₄'], ['Ethane', 'C₂H₆'], ['Ethene', 'C₂H₄'], ['Ethyne', 'C₂H₂'], ['Propane', 'C₃H₈'], ['Ethanol', 'C₂H₅OH']],
    },
  ],
};
