// Business Studies (JSS 1-3).
import { rnd, pick, near, pad } from './helpers.js';

const N = (n) => '₦' + n.toLocaleString('en-NG');

export default {
  id: 'business', name: 'Business Studies', icon: '💼', color: '#7c4dff',
  note: 'Business Studies: office practice, commerce, bookkeeping, keyboarding and more.',
  topics: [
    {
      id: 'office', title: 'The Office', icon: '🗄️', grades: [7, 9],
      learn: 'An office is where clerical and administrative work is done. Office equipment includes the photocopier, shredder (destroys documents), stapler, perforator (punches holes), franking machine (prints postage) and filing cabinet.',
      q: [
        ['Which machine destroys confidential documents?', ['Shredder', 'Photocopier', 'Stapler', 'Scanner'], ''],
        ['Which machine makes copies of documents?', ['Photocopier', 'Shredder', 'Perforator', 'Franking machine'], ''],
        ['A perforator (punch) is used to…', ['make holes in paper for filing', 'join papers', 'destroy papers', 'print postage'], ''],
        ['A franking machine is used to…', ['print postage on letters', 'copy documents', 'type letters', 'shred papers'], ''],
        ['Arranging documents in an orderly way for easy retrieval is called…', ['Filing', 'Typing', 'Shredding', 'Franking'], ''],
        ['The person who welcomes visitors to an office is the…', ['Receptionist', 'Messenger', 'Accountant', 'Cleaner'], ''],
        ['The department that pays salaries and keeps financial records is the…', ['Accounts department', 'Sales department', 'Production department', 'Transport department'], ''],
        ['The department that recruits and trains workers is the…', ['Personnel (Human Resources) department', 'Sales department', 'Accounts department', 'Purchasing department'], ''],
        ['Which department buys raw materials and supplies for a firm?', ['Purchasing department', 'Personnel department', 'Accounts department', 'Advertising department'], ''],
      ],
      pairs: [['Shredder', 'Destroys documents'], ['Photocopier', 'Makes copies'], ['Perforator', 'Punches holes'], ['Franking machine', 'Prints postage'], ['Stapler', 'Joins papers'], ['Filing cabinet', 'Stores files']],
      words: [['OFFICE', 'Where clerical work is done'], ['FILING', 'Keeping documents in order'], ['STAPLER', 'Joins papers together'], ['CLERK', 'An office worker who keeps records']],
    },
    {
      id: 'commerce', title: 'Trade & Commerce', icon: '🛒', grades: [7, 9],
      learn: 'Commerce is trade plus aids to trade. Trade can be home trade (wholesale and retail) or foreign trade (import, export, entrepôt). Aids to trade: banking, insurance, transport, communication, warehousing and advertising.',
      q: [
        ['The buying and selling of goods and services is called…', ['Trade', 'Production', 'Saving', 'Banking'], ''],
        ['A person who buys in large quantities from producers and sells to retailers is a…', ['Wholesaler', 'Consumer', 'Retailer', 'Hawker'], ''],
        ['A trader who sells in small quantities directly to consumers is a…', ['Retailer', 'Wholesaler', 'Manufacturer', 'Importer'], ''],
        ['Buying goods from other countries is called…', ['Importation', 'Exportation', 'Entrepôt', 'Home trade'], ''],
        ['Selling goods to other countries is called…', ['Exportation', 'Importation', 'Retailing', 'Wholesaling'], ''],
        ['Which aid to trade helps to bridge the gap of risk?', ['Insurance', 'Transport', 'Warehousing', 'Advertising'], ''],
        ['Which aid to trade moves goods from where they are produced to where they are needed?', ['Transport', 'Insurance', 'Banking', 'Warehousing'], ''],
        ['Which aid to trade stores goods until they are needed?', ['Warehousing', 'Advertising', 'Insurance', 'Communication'], ''],
        ['Which aid to trade informs people about goods and persuades them to buy?', ['Advertising', 'Warehousing', 'Insurance', 'Transport'], ''],
        ['The exchange of goods for goods without money is…', ['Trade by barter', 'Retail trade', 'Credit sale', 'Hire purchase'], ''],
      ],
      pairs: [['Insurance', 'Risk'], ['Transport', 'Movement of goods'], ['Warehousing', 'Storage'], ['Banking', 'Finance'], ['Advertising', 'Information to buyers'], ['Communication', 'Passing messages']],
      groups: { 'Home trade': ['Wholesale', 'Retail', 'Hawking', 'Supermarket'], 'Foreign trade': ['Import', 'Export', 'Entrepôt'], 'Aids to trade': ['Banking', 'Insurance', 'Transport', 'Advertising', 'Warehousing'] },
    },
    {
      id: 'money', title: 'Money', icon: '💰', grades: [7, 9],
      learn: 'Functions of money: medium of exchange, store of value, measure (unit) of value and standard of deferred payment. Good money is acceptable, portable, durable, divisible, scarce and uniform.',
      q: [
        ['Anything generally accepted as payment for goods and services is…', ['Money', 'Barter', 'Credit', 'Interest'], ''],
        ['Money used to buy and sell goods serves as a…', ['medium of exchange', 'store of value', 'standard of deferred payment', 'unit of weight'], ''],
        ['Money that can be saved for future use serves as a…', ['store of value', 'medium of exchange', 'unit of account', 'means of transport'], ''],
        ['Money used to pay debts at a future date serves as a…', ['standard of deferred payment', 'store of value', 'medium of exchange', 'measure of length'], ''],
        ['A major problem of trade by barter is the…', ['double coincidence of wants', 'use of coins', 'printing of notes', 'use of banks'], ''],
        ['The quality that allows money to be carried easily is…', ['Portability', 'Durability', 'Scarcity', 'Divisibility'], ''],
        ['The quality that allows money to last long without spoiling is…', ['Durability', 'Portability', 'Homogeneity', 'Acceptability'], ''],
        ['Which institution issues Nigeria’s currency?', ['Central Bank of Nigeria', 'Commercial banks', 'The Federal Ministry of Finance only', 'NAFDAC'], ''],
      ],
      pairs: [['Medium of exchange', 'Used to buy and sell'], ['Store of value', 'Saved for later'], ['Unit of account', 'Measures value'], ['Deferred payment', 'Settles future debts'], ['Portability', 'Easy to carry'], ['Durability', 'Lasts long']],
    },
    {
      id: 'bookkeeping', title: 'Bookkeeping', icon: '📒', grades: [8, 9],
      learn: 'Bookkeeping is recording business transactions. Every debit entry has an equal credit entry (double entry). Assets = Capital + Liabilities. Source documents include the invoice, receipt, credit note and debit note.',
      gen() {
        const t = rnd(0, 2);
        if (t === 0) { const cap = rnd(20, 200) * 1000; const lia = rnd(5, 80) * 1000; const as = cap + lia; return { q: `A business has assets of ${N(as)} and liabilities of ${N(lia)}. What is its capital?`, a: N(cap), w: pad(cap, [as + lia, lia, cap + 5000], { min: 1000, step: 1000 }).map(N), e: `Capital = Assets − Liabilities = ${N(as)} − ${N(lia)} = ${N(cap)}` }; }
        if (t === 1) { const cap = rnd(20, 200) * 1000; const lia = rnd(5, 80) * 1000; return { q: `A trader’s capital is ${N(cap)} and liabilities are ${N(lia)}. What are the total assets?`, a: N(cap + lia), w: pad(cap + lia, [Math.abs(cap - lia), cap, cap + lia + 10000], { min: 1000, step: 1000 }).map(N), e: `Assets = Capital + Liabilities = ${N(cap + lia)}` }; }
        const cost = rnd(10, 90) * 100; const sell = cost + rnd(1, 30) * 100;
        return { q: `${pick(['Ada', 'Musa', 'Bola', 'Chidi'])} bought goods for ${N(cost)} and sold them for ${N(sell)}. What is the profit?`, a: N(sell - cost), w: near(sell - cost, { min: 100, step: 100, extra: [sell + cost] }).map(N), e: `Profit = Selling price − Cost price = ${N(sell)} − ${N(cost)} = ${N(sell - cost)}` };
      },
      q: [
        ['The document sent by a seller to a buyer showing goods sold on credit and the amount due is an…', ['Invoice', 'Receipt', 'Credit note', 'Cheque'], ''],
        ['A document given as proof of payment is a…', ['Receipt', 'Invoice', 'Debit note', 'Quotation'], ''],
        ['A credit note is issued when…', ['goods are returned or the buyer was overcharged', 'goods are bought for cash', 'a cheque bounces', 'a new worker is employed'], ''],
        ['The principle that every transaction has two entries, a debit and a credit, is called…', ['Double entry', 'Single entry', 'Trial balance', 'Petty cash'], ''],
        ['A list of all ledger balances used to check arithmetic accuracy is the…', ['Trial balance', 'Invoice', 'Cash book', 'Balance sheet only'], ''],
        ['Things a business owns, like buildings and cash, are its…', ['Assets', 'Liabilities', 'Expenses', 'Drawings'], ''],
        ['Money a business owes to others is its…', ['Liabilities', 'Assets', 'Capital', 'Income'], ''],
        ['The book used to record small daily expenses is the…', ['Petty cash book', 'Ledger only', 'Sales journal', 'Visitors’ book'], ''],
      ],
      groups: { Assets: ['Cash', 'Buildings', 'Motor van', 'Stock of goods', 'Furniture'], Liabilities: ['Bank loan', 'Creditors', 'Unpaid bills', 'Overdraft'] },
    },
    {
      id: 'keyboarding', title: 'Keyboarding', icon: '⌨️', grades: [7, 9],
      learn: 'The home keys are A S D F (left hand) and J K L ; (right hand). The F and J keys have small bumps so you can find them without looking. Use your thumbs for the space bar.',
      q: [
        ['Which are the home keys for the left hand?', ['A S D F', 'Q W E R', 'Z X C V', 'J K L ;'], ''],
        ['Which are the home keys for the right hand?', ['J K L ;', 'U I O P', 'M , . /', 'A S D F'], ''],
        ['Which two keys have raised bumps to guide your fingers?', ['F and J', 'A and ;', 'G and H', 'D and K'], ''],
        ['Which fingers press the space bar?', ['Thumbs', 'Little fingers', 'Index fingers', 'Ring fingers'], ''],
        ['Which key moves the cursor to the next line?', ['Enter (Return)', 'Shift', 'Tab', 'Caps Lock'], ''],
        ['Which key makes all letters capitals until it is pressed again?', ['Caps Lock', 'Shift', 'Ctrl', 'Alt'], ''],
        ['Typing without looking at the keyboard is called…', ['Touch typing', 'Hunt and peck', 'Copy typing', 'Speed reading'], ''],
        ['Correct sitting posture for typing includes…', ['sitting upright with feet flat on the floor', 'slouching', 'crossing your legs on the chair', 'lying on the desk'], ''],
      ],
      pairs: [['Left hand home keys', 'A S D F'], ['Right hand home keys', 'J K L ;'], ['Space bar', 'Thumbs'], ['Caps Lock', 'All capitals'], ['Enter', 'New line'], ['Backspace', 'Deletes to the left']],
    },
    {
      id: 'business', title: 'Business Organisations', icon: '🏢', grades: [8, 9],
      learn: 'A sole proprietorship is owned by one person. A partnership is owned by 2 to 20 people. A limited liability company is owned by shareholders; a public company’s name ends in “Plc” and a private company’s in “Ltd”.',
      q: [
        ['A business owned and controlled by one person is a…', ['Sole proprietorship', 'Partnership', 'Public company', 'Cooperative'], ''],
        ['Under Nigerian law, the usual maximum number of partners in an ordinary partnership is…', ['20', '7', '50', '2'], ''],
        ['Owners of a limited liability company are called…', ['Shareholders', 'Partners', 'Creditors', 'Debtors'], ''],
        ['A company whose shares are sold to the public ends its name with…', ['Plc', 'Ltd', 'Enterprises', '& Sons'], ''],
        ['A business owned by members who join together to help one another, sharing profits as dividends on purchases, is a…', ['Cooperative society', 'Sole proprietorship', 'Public corporation', 'Partnership'], ''],
        ['“Unlimited liability” means the owner…', ['can lose personal property to pay business debts', 'never pays debts', 'pays no tax', 'has unlimited profit'], ''],
        ['The person who takes the risk of starting a business is an…', ['Entrepreneur', 'Employee', 'Consumer', 'Auditor'], ''],
        ['Which agency regulates food, drugs and cosmetics in Nigeria?', ['NAFDAC', 'SON', 'FCCPC', 'CAC'], ''],
        ['Which body registers businesses and companies in Nigeria?', ['Corporate Affairs Commission (CAC)', 'NAFDAC', 'INEC', 'FRSC'], ''],
        ['Which agency protects consumers from unfair business practices in Nigeria?', ['FCCPC', 'NDLEA', 'INEC', 'NYSC'], 'Federal Competition and Consumer Protection Commission.'],
      ],
      pairs: [['Sole proprietor', 'One owner'], ['Partnership', '2 to 20 owners'], ['Plc', 'Public limited company'], ['Ltd', 'Private limited company'], ['CAC', 'Registers businesses'], ['FCCPC', 'Protects consumers']],
      words: [['PROFIT', 'Selling price minus cost price'], ['CAPITAL', 'Money used to start a business'], ['PARTNER', 'Co-owner of a business with one or more others'], ['SHARES', 'Units of ownership in a company'], ['CONSUMER', 'The final user of goods']],
    },
  ],
};
