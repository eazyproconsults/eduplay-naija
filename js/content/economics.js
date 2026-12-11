// Economics (SSS 1-3).
import { rnd, pick, pad } from './helpers.js';

const N = (n) => (n < 0 ? '−₦' : '₦') + Math.abs(n).toLocaleString('en-NG');

export default {
  id: 'economics', name: 'Economics', icon: '📊', color: '#0891b2',
  topics: [
    {
      id: 'basics', title: 'Basic Economic Concepts', icon: '💡', grades: [10, 12],
      learn: 'Human wants are unlimited but resources are scarce, so we must make choices. Opportunity cost is the next best alternative given up. A scale of preference lists wants in order of importance. Adam Smith, author of “The Wealth of Nations” (1776), is called the father of economics.',
      q: [
        ['Who is regarded as the father of economics?', ['Adam Smith', 'Karl Marx', 'John Maynard Keynes', 'Alfred Marshall'], ''],
        ['Adam Smith’s famous book is…', ['The Wealth of Nations', 'Das Kapital', 'The General Theory', 'Principles of Economics'], ''],
        ['The next best alternative forgone when making a choice is…', ['Opportunity cost', 'Money cost', 'Real income', 'Marginal utility'], ''],
        ['The basic economic problem arises because…', ['wants are unlimited but resources are scarce', 'money is too much', 'people are lazy', 'government is too big'], ''],
        ['A list of wants arranged in order of importance is a…', ['scale of preference', 'budget deficit', 'demand schedule', 'price list'], ''],
        ['The satisfaction derived from consuming a good is called…', ['Utility', 'Demand', 'Supply', 'Production'], ''],
        ['An economic system where the government owns and controls most resources is…', ['Command (socialist) economy', 'Capitalist economy', 'Mixed economy', 'Traditional economy'], ''],
        ['Nigeria practises a…', ['mixed economy', 'pure command economy', 'pure capitalist economy', 'barter economy'], ''],
      ],
      pairs: [['Land', 'Rent'], ['Labour', 'Wages'], ['Capital', 'Interest'], ['Entrepreneur', 'Profit']],
      groups: { 'Factors of production': ['Land', 'Labour', 'Capital', 'Entrepreneur'], 'Rewards': ['Rent', 'Wages', 'Interest', 'Profit'] },
    },
    {
      id: 'demand', title: 'Demand, Supply & Price', icon: '⚖️', grades: [10, 12],
      learn: 'Law of demand: the higher the price, the lower the quantity demanded (other things equal). Law of supply: the higher the price, the higher the quantity supplied. Equilibrium price is where demand equals supply. Price elasticity of demand (PED) = % change in quantity demanded ÷ % change in price. If PED > 1 demand is elastic; if PED < 1 it is inelastic.',
      gen() {
        const t = rnd(0, 1);
        if (t === 0) {
          const pctP = pick([5, 10, 20, 25, 40, 50]); const ped = pick([0.5, 1, 1.5, 2, 3, 0.2, 0.4]); const pctQ = +(pctP * ped).toFixed(1);
          const kind = ped > 1 ? 'elastic' : ped < 1 ? 'inelastic' : 'unitary';
          return { q: `The price of a good rises by ${pctP}% and the quantity demanded falls by ${pctQ}%. What is the price elasticity of demand?`, a: String(ped), w: pad(ped, [+(pctP / pctQ).toFixed(2), pctP + pctQ, +(pctQ - pctP).toFixed(1)].filter((x) => x > 0), { min: 0.1, step: 0.5 }).map((x) => String(+x.toFixed(2))), e: `PED = % change in Qd ÷ % change in P = ${pctQ} ÷ ${pctP} = ${ped} (${kind}). Economists usually ignore the minus sign.` };
        }
        const P0 = pick([100, 200, 400, 500]); const P1 = P0 + pick([50, 100, 200]) * (P0 >= 200 ? 1 : 0.5);
        const Q0 = pick([100, 200, 400]); const pctP = ((P1 - P0) / P0) * 100; const ped = pick([0.5, 1, 2]); const Q1 = Q0 - (Q0 * pctP * ped) / 100;
        if (!Number.isInteger(Q1) || Q1 <= 0) return { q: `If demand is perfectly inelastic, a 20% rise in price changes quantity demanded by…`, a: '0%', w: ['20%', '10%', '40%'], e: 'Perfectly inelastic demand (PED = 0) does not change when price changes.' };
        return { q: `When price rises from ₦${P0} to ₦${P1}, quantity demanded falls from ${Q0} to ${Q1} units. Find the price elasticity of demand.`, a: String(ped), w: pad(ped, [+(1 / ped).toFixed(2), +(pctP / 10).toFixed(1), ped + 1], { min: 0.1, step: 0.5 }).map((x) => String(+x.toFixed(2))), e: `%ΔQ = ${((Q0 - Q1) / Q0) * 100}%, %ΔP = ${pctP}%. PED = ${((Q0 - Q1) / Q0) * 100} ÷ ${pctP} = ${ped}` };
      },
      q: [
        ['The law of demand states that, other things being equal, as price rises quantity demanded…', ['falls', 'rises', 'stays the same', 'doubles'], ''],
        ['The law of supply states that, other things being equal, as price rises quantity supplied…', ['rises', 'falls', 'stays the same', 'becomes zero'], ''],
        ['The price at which quantity demanded equals quantity supplied is the…', ['equilibrium price', 'maximum price', 'minimum price', 'reserve price'], ''],
        ['Goods that are used together, like cars and petrol, are…', ['complementary goods', 'substitutes', 'inferior goods', 'free goods'], ''],
        ['Goods that can be used in place of each other, like tea and coffee, are…', ['substitutes', 'complements', 'Giffen goods', 'capital goods'], ''],
        ['When the government sets a maximum price below equilibrium, the likely result is…', ['shortage and black markets', 'surplus', 'lower demand', 'more supply'], ''],
        ['If PED is greater than 1, demand is…', ['elastic', 'inelastic', 'unitary', 'perfectly inelastic'], ''],
        ['Demand for salt is usually…', ['inelastic', 'perfectly elastic', 'elastic', 'zero'], 'It is a necessity with few substitutes and takes a small share of income.'],
      ],
    },
    {
      id: 'national', title: 'National Income & Money', icon: '🏦', grades: [10, 12],
      learn: 'GDP is the value of all final goods and services produced within a country in a year. Per capita income = national income ÷ population. Inflation is a persistent rise in the general price level. The Central Bank of Nigeria (CBN) was established by the CBN Act of 1958 and began operations on 1 July 1959. The naira replaced the Nigerian pound on 1 January 1973.',
      gen() {
        if (Math.random() < 0.5) {
          const pop = pick([2, 4, 5, 8, 10, 20, 25]); const pc = pick([150, 200, 250, 300, 400, 500, 1000]); const ni = pop * pc;
          return { q: `A country’s national income is ₦${ni.toLocaleString('en-NG')} million and its population is ${pop} million. What is its per capita income?`, a: N(pc), w: pad(pc, [ni * pop, ni - pop, pc * 10], { min: 1 }).map(N), e: `Per capita income = national income ÷ population = ₦${ni.toLocaleString('en-NG')}m ÷ ${pop}m = ${N(pc)}` };
        }
        const exp = rnd(20, 90) * 100; const imp = rnd(20, 90) * 100; const bot = exp - imp;
        if (bot === 0) return { q: 'When the value of visible exports equals the value of visible imports, the balance of trade is…', a: 'in balance (zero)', w: ['favourable', 'unfavourable', 'in deficit'], e: 'Exports − imports = 0' };
        return { q: `A country’s visible exports are worth ₦${exp.toLocaleString('en-NG')}m and its visible imports are worth ₦${imp.toLocaleString('en-NG')}m. What is its balance of trade?`, a: `${N(Math.abs(bot))}m ${bot > 0 ? 'surplus' : 'deficit'}`, w: [`${N(Math.abs(bot))}m ${bot > 0 ? 'deficit' : 'surplus'}`, `${N(exp + imp)}m surplus`, `${N(Math.abs(bot) + 1000)}m ${bot > 0 ? 'surplus' : 'deficit'}`], e: `Balance of trade = visible exports − visible imports = ${exp.toLocaleString('en-NG')} − ${imp.toLocaleString('en-NG')} = ${bot > 0 ? '+' : '−'}${Math.abs(bot).toLocaleString('en-NG')} (${bot > 0 ? 'surplus' : 'deficit'})` };
      },
      q: [
        ['A persistent rise in the general price level is…', ['Inflation', 'Deflation', 'Devaluation', 'Recession'], ''],
        ['The Central Bank of Nigeria began operations in…', ['1959', '1960', '1973', '1914'], 'It was set up by the CBN Act of 1958.'],
        ['Nigeria’s currency changed from the pound to the naira in…', ['1973', '1960', '1959', '1999'], ''],
        ['Which institution is the “lender of last resort” in Nigeria?', ['Central Bank of Nigeria', 'First Bank', 'Nigerian Exchange', 'Federal Ministry of Finance'], ''],
        ['Which of these is a function of money?', ['Medium of exchange', 'Causing inflation', 'Producing goods', 'Fixing prices'], ''],
        ['Tax on income and profits paid directly to government is a…', ['direct tax', 'indirect tax', 'customs duty', 'VAT'], ''],
        ['Value Added Tax (VAT) is an example of…', ['an indirect tax', 'a direct tax', 'a poll tax', 'a property tax'], ''],
        ['A budget in which government spending is greater than revenue is a…', ['deficit budget', 'surplus budget', 'balanced budget', 'supplementary budget'], ''],
      ],
      pairs: [['Inflation', 'Rising price level'], ['Deflation', 'Falling price level'], ['GDP', 'Output within the country'], ['Per capita income', 'Income per person'], ['CBN', 'Banker’s bank'], ['VAT', 'Indirect tax']],
    },
    {
      id: 'nigeria', title: 'The Nigerian Economy', icon: '🇳🇬', grades: [10, 12],
      learn: 'Crude oil was first discovered in commercial quantity at Oloibiri (in present-day Bayelsa State) in 1956, and Nigeria joined OPEC in 1971. ECOWAS was formed on 28 May 1975 in Lagos. Agriculture was the main foreign exchange earner before oil.',
      q: [
        ['Crude oil was first discovered in commercial quantity in Nigeria at…', ['Oloibiri', 'Port Harcourt', 'Warri', 'Calabar'], ''],
        ['In what year was oil first discovered in commercial quantity in Nigeria?', ['1956', '1960', '1971', '1914'], ''],
        ['Nigeria joined OPEC in…', ['1971', '1960', '1975', '1956'], ''],
        ['ECOWAS was formed on 28 May 1975 in…', ['Lagos', 'Accra', 'Abuja', 'Dakar'], ''],
        ['The main export earner for Nigeria today is…', ['crude oil', 'cocoa', 'groundnut', 'palm oil'], ''],
        ['Before oil, Nigeria’s economy depended mainly on…', ['agriculture', 'manufacturing', 'tourism', 'banking'], ''],
        ['Over-dependence on one product for export earnings is called…', ['mono-product (mono-cultural) economy', 'diversification', 'industrialisation', 'privatisation'], ''],
        ['Transferring government-owned enterprises to private owners is…', ['Privatisation', 'Nationalisation', 'Commercialisation', 'Indigenisation'], ''],
        ['Nigeria’s capital market where shares are traded is the…', ['Nigerian Exchange (NGX)', 'Central Bank of Nigeria', 'Bank of Industry', 'NIPOST'], 'Formerly called the Nigerian Stock Exchange.'],
      ],
      words: [['INFLATION', 'Rising general price level'], ['OPEC', 'Oil exporters’ organisation Nigeria joined in 1971'], ['ECOWAS', 'West African economic community, 1975'], ['TAX', 'Compulsory payment to government']],
    },
  ],
};
