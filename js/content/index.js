// The list of subjects. Each subject file holds its topics for the classes it covers.
import math from './math.js';
import english from './english.js';
import basicsci from './basicscience.js';
import social from './social.js';
import history from './history.js';
import digital from './digital.js';
import intsci from './intscience.js';
import basictech from './basictech.js';
import business from './business.js';
import agric from './agric.js';
import biology from './biology.js';
import chemistry from './chemistry.js';
import physics from './physics.js';
import economics from './economics.js';
import civic from './civic.js';

export const SUBJECTS = [math, english, basicsci, social, history, digital, intsci, basictech, business, agric, biology, chemistry, physics, economics, civic];
export const subjectById = (id) => SUBJECTS.find((s) => s.id === id);
