// Physics (SSS 1-3). Calculation questions are generated from the formulas, so answers are always computed.
import { rnd, pick, pad, near } from './helpers.js';

export default {
  id: 'physics', name: 'Physics', icon: '🧲', color: '#4f46e5',
  topics: [
    {
      id: 'units', title: 'Quantities & Units', icon: '📏', grades: [10, 11],
      learn: 'The seven fundamental SI quantities: length (metre), mass (kilogram), time (second), electric current (ampere), temperature (kelvin), amount of substance (mole) and luminous intensity (candela). Scalars have size only; vectors have size and direction.',
      q: [
        ['The SI unit of mass is the…', ['kilogram', 'gram', 'newton', 'pound'], ''],
        ['The SI unit of temperature is the…', ['kelvin', 'degree Celsius', 'degree Fahrenheit', 'joule'], ''],
        ['The SI unit of electric current is the…', ['ampere', 'volt', 'ohm', 'coulomb'], ''],
        ['The SI unit of pressure is the…', ['pascal', 'newton', 'joule', 'watt'], ''],
        ['The SI unit of frequency is the…', ['hertz', 'second', 'metre', 'decibel'], ''],
        ['Which of these is a vector quantity?', ['Velocity', 'Speed', 'Mass', 'Time'], ''],
        ['Which of these is a scalar quantity?', ['Distance', 'Displacement', 'Force', 'Acceleration'], ''],
        ['Which of these is a derived quantity?', ['Speed', 'Length', 'Mass', 'Time'], ''],
        ['Which instrument measures the diameter of a thin wire accurately?', ['Micrometer screw gauge', 'Metre rule', 'Measuring tape', 'Beam balance'], ''],
      ],
      groups: { Scalars: ['Mass', 'Speed', 'Distance', 'Time', 'Energy', 'Temperature'], Vectors: ['Velocity', 'Displacement', 'Force', 'Acceleration', 'Momentum', 'Weight'] },
      pairs: [['Force', 'Newton'], ['Energy', 'Joule'], ['Power', 'Watt'], ['Pressure', 'Pascal'], ['Frequency', 'Hertz'], ['Charge', 'Coulomb'], ['Resistance', 'Ohm'], ['Potential difference', 'Volt']],
    },
    {
      id: 'motion', title: 'Motion', icon: '🏎️', grades: [10, 11],
      learn: 'Speed = distance ÷ time. Acceleration = change in velocity ÷ time. Equations of motion: v = u + at, s = ut + ½at², v² = u² + 2as.',
      gen() {
        const t = rnd(0, 3);
        if (t === 0) { const v = rnd(2, 30); const tt = rnd(2, 20); const d = v * tt; return { q: `A car travels ${d} m in ${tt} s. What is its average speed?`, a: `${v} m/s`, w: pad(v, [d * tt, d + tt, Math.round(tt / v * 100) / 100]).map((x) => `${x} m/s`), e: `Speed = distance ÷ time = ${d} ÷ ${tt} = ${v} m/s` }; }
        if (t === 1) { const u = rnd(0, 10); const a = rnd(1, 5); const tt = rnd(2, 10); const v = u + a * tt; return { q: `A body starts with velocity ${u} m/s and accelerates at ${a} m/s² for ${tt} s. Find its final velocity.`, a: `${v} m/s`, w: pad(v, [a * tt, u * a * tt, u + a + tt]).map((x) => `${x} m/s`), e: `v = u + at = ${u} + ${a} × ${tt} = ${v} m/s` }; }
        if (t === 2) { const a = rnd(1, 6) * 2; const tt = rnd(2, 10); const s = (a * tt * tt) / 2; return { q: `A body starts from rest and accelerates uniformly at ${a} m/s² for ${tt} s. How far does it travel?`, a: `${s} m`, w: pad(s, [a * tt * tt, a * tt, s / 2]).map((x) => `${x} m`), e: `s = ut + ½at² = 0 + ½ × ${a} × ${tt}² = ${s} m` }; }
        const u = rnd(2, 20); const v = u + rnd(2, 30); const tt = pick([2, 4, 5, 10].filter((x) => (v - u) % x === 0)) || 1; const a = (v - u) / tt;
        return { q: `A car’s velocity increases from ${u} m/s to ${v} m/s in ${tt} s. What is its acceleration?`, a: `${a} m/s²`, w: pad(a, [(v + u) / tt, v - u, v / tt].map((x) => +x.toFixed(2))).map((x) => `${x} m/s²`), e: `a = (v − u) ÷ t = (${v} − ${u}) ÷ ${tt} = ${a} m/s²` };
      },
      q: [
        ['The rate of change of displacement is…', ['Velocity', 'Acceleration', 'Speed only', 'Momentum'], ''],
        ['The rate of change of velocity is…', ['Acceleration', 'Speed', 'Displacement', 'Force'], ''],
        ['The area under a velocity–time graph gives the…', ['distance (displacement) travelled', 'acceleration', 'speed', 'force'], ''],
        ['The slope of a distance–time graph gives the…', ['speed', 'acceleration', 'distance', 'time'], ''],
      ],
    },
    {
      id: 'forces', title: 'Force, Work, Energy & Power', icon: '💪', grades: [10, 12],
      learn: 'Weight W = mg. Momentum p = mv. Work = force × distance. Power = work ÷ time. Kinetic energy = ½mv². Potential energy = mgh. Pressure = force ÷ area. Density = mass ÷ volume. Take g = 10 m/s².',
      gen() {
        const t = rnd(0, 7);
        if (t === 0) { const m = rnd(2, 90); return { q: `Find the weight of a ${m} kg mass. (g = 10 m/s²)`, a: `${m * 10} N`, w: pad(m * 10, [m, m * 100, m + 10]).map((x) => `${x} N`), e: `W = mg = ${m} × 10 = ${m * 10} N` }; }
        if (t === 1) { const m = rnd(2, 20); const v = rnd(2, 15); return { q: `Find the momentum of a ${m} kg body moving at ${v} m/s.`, a: `${m * v} kg m/s`, w: pad(m * v, [m + v, (m * v * v) / 2, m * v * 2]).map((x) => `${x} kg m/s`), e: `p = mv = ${m} × ${v} = ${m * v} kg m/s` }; }
        if (t === 2) { const F = rnd(5, 50); const d = rnd(2, 20); return { q: `A force of ${F} N moves a box ${d} m in the direction of the force. How much work is done?`, a: `${F * d} J`, w: pad(F * d, [F + d, F * d * 2, Math.round(F / d)]).map((x) => `${x} J`), e: `Work = F × d = ${F} × ${d} = ${F * d} J` }; }
        if (t === 3) { const P = rnd(2, 50) * 10; const tt = rnd(2, 10); const W = P * tt; return { q: `A machine does ${W} J of work in ${tt} s. What is its power?`, a: `${P} W`, w: pad(P, [W * tt, W + tt, W - tt]).map((x) => `${x} W`), e: `Power = work ÷ time = ${W} ÷ ${tt} = ${P} W` }; }
        if (t === 4) { const m = rnd(1, 10) * 2; const v = rnd(2, 10); const KE = (m * v * v) / 2; return { q: `Find the kinetic energy of a ${m} kg body moving at ${v} m/s.`, a: `${KE} J`, w: pad(KE, [m * v, m * v * v, (m * v) / 2]).map((x) => `${x} J`), e: `KE = ½mv² = ½ × ${m} × ${v}² = ${KE} J` }; }
        if (t === 5) { const m = rnd(1, 20); const hh = rnd(2, 30); return { q: `Find the potential energy of a ${m} kg mass raised ${hh} m above the ground. (g = 10 m/s²)`, a: `${m * 10 * hh} J`, w: pad(m * 10 * hh, [m * hh, m * 10 + hh, m * hh * 100]).map((x) => `${x} J`), e: `PE = mgh = ${m} × 10 × ${hh} = ${m * 10 * hh} J` }; }
        if (t === 6) { const A = pick([2, 4, 5, 10]); const P = rnd(5, 60) * 10; const F = P * A; return { q: `A force of ${F} N acts on an area of ${A} m². What is the pressure?`, a: `${P} Pa`, w: pad(P, [F * A, F + A, F - A]).map((x) => `${x} Pa`), e: `Pressure = F ÷ A = ${F} ÷ ${A} = ${P} Pa` }; }
        const V = pick([2, 4, 5, 10, 20]); const rho = pick([500, 800, 1000, 2700, 7800, 1200]); const m = rho * V;
        return { q: `A block has a mass of ${m.toLocaleString('en-NG')} kg and a volume of ${V} m³. Find its density.`, a: `${rho.toLocaleString('en-NG')} kg/m³`, w: pad(rho, [m * V, rho * 2, rho / 2]).map((x) => `${x.toLocaleString('en-NG')} kg/m³`), e: `Density = mass ÷ volume = ${m.toLocaleString('en-NG')} ÷ ${V} = ${rho.toLocaleString('en-NG')} kg/m³` };
      },
      q: [
        ['Newton’s first law of motion is also called the law of…', ['inertia', 'acceleration', 'action and reaction', 'gravitation'], ''],
        ['“For every action there is an equal and opposite reaction” is Newton’s…', ['third law', 'first law', 'second law', 'law of gravitation'], ''],
        ['Newton’s second law can be written as…', ['F = ma', 'E = mc²', 'V = IR', 'P = IV'], ''],
        ['The principle of conservation of energy states that energy…', ['cannot be created or destroyed', 'is always lost as heat', 'can be created by machines', 'only exists as motion'], ''],
        ['A body floats when the upthrust on it is ___ its weight.', ['equal to', 'less than', 'twice', 'half'], ''],
        ['Archimedes’ principle is about…', ['upthrust on a body in a fluid', 'reflection of light', 'heat expansion', 'electric current'], ''],
      ],
    },
    {
      id: 'electricity', title: 'Current Electricity', icon: '🔌', grades: [11, 12],
      learn: 'Ohm’s law: V = IR. Power P = IV = I²R. Charge Q = It. Resistors in series: R = R₁ + R₂. In parallel: 1/R = 1/R₁ + 1/R₂. Electrical energy (kWh) = power (kW) × time (h).',
      gen() {
        const t = rnd(0, 5);
        if (t === 0) { const I = rnd(1, 10); const R = rnd(2, 20); return { q: `A current of ${I} A flows through a ${R} Ω resistor. Find the potential difference across it.`, a: `${I * R} V`, w: pad(I * R, [I + R, Math.round((R / I) * 10) / 10, I * R * 2]).map((x) => `${x} V`), e: `V = IR = ${I} × ${R} = ${I * R} V` }; }
        if (t === 1) { const I = rnd(1, 10); const R = rnd(2, 20); const V = I * R; return { q: `A potential difference of ${V} V is applied across a ${R} Ω resistor. What current flows?`, a: `${I} A`, w: pad(I, [V * R, V - R, I + 2], { min: 1 }).map((x) => `${x} A`), e: `I = V ÷ R = ${V} ÷ ${R} = ${I} A` }; }
        if (t === 2) { const a = rnd(2, 30); const b = rnd(2, 30); return { q: `Two resistors of ${a} Ω and ${b} Ω are connected in series. Find the total resistance.`, a: `${a + b} Ω`, w: pad(a + b, [a * b, Math.abs(a - b), (a * b) / (a + b)].map((x) => +x.toFixed(1)), { min: 0.1 }).map((x) => `${x} Ω`), e: `Series: R = ${a} + ${b} = ${a + b} Ω` }; }
        if (t === 3) { const [a, b] = pick([[3, 6], [4, 4], [6, 12], [10, 10], [12, 4], [20, 5], [6, 6], [8, 8], [30, 6]]); const R = (a * b) / (a + b); return { q: `Two resistors of ${a} Ω and ${b} Ω are connected in parallel. Find the total resistance.`, a: `${R} Ω`, w: pad(R, [a + b, a * b, (a + b) / 2]).map((x) => `${x} Ω`), e: `Parallel: R = (${a} × ${b}) ÷ (${a} + ${b}) = ${R} Ω` }; }
        if (t === 4) { const I = rnd(1, 10); const V = pick([3, 6, 9, 12, 24, 220, 240]); return { q: `An appliance draws ${I} A from a ${V} V supply. What is its power?`, a: `${I * V} W`, w: pad(I * V, [I + V, Math.round(V / I), I * I * V]).map((x) => `${x} W`), e: `P = IV = ${I} × ${V} = ${I * V} W` }; }
        const kW = pick([0.5, 1, 1.5, 2, 2.5, 3]); const h = pick([2, 4, 6, 8, 10]); const E = kW * h;
        return { q: `A ${kW * 1000} W electric iron is used for ${h} hours. How many kilowatt-hours (units) of energy does it use?`, a: `${E} kWh`, w: pad(E, [kW * 1000 * h, kW + h, E * 2]).map((x) => `${x} kWh`), e: `Energy = ${kW} kW × ${h} h = ${E} kWh` };
      },
      q: [
        ['The unit of potential difference is the…', ['volt', 'ampere', 'ohm', 'watt'], ''],
        ['Which instrument measures electric current?', ['Ammeter', 'Voltmeter', 'Galvanometer only', 'Ohmmeter'], ''],
        ['An ammeter is connected in ___ with a component.', ['series', 'parallel', 'both series and parallel', 'neither'], ''],
        ['A voltmeter is connected in ___ with a component.', ['parallel', 'series', 'reverse', 'any position'], ''],
        ['Ohm’s law states that, at constant temperature, current is directly proportional to…', ['potential difference', 'resistance', 'power', 'time'], ''],
        ['Household appliances in a building are usually connected in…', ['parallel', 'series', 'a single loop', 'no circuit'], 'So each can be switched on and off on its own.'],
      ],
    },
    {
      id: 'waves', title: 'Waves, Light & Sound', icon: '🌊', grades: [10, 12],
      learn: 'Wave speed v = fλ. Light travels at 3 × 10⁸ m/s. Transverse waves (light, water waves) vibrate at right angles to their motion; longitudinal waves (sound) vibrate along it. EM spectrum by increasing frequency: radio, microwave, infrared, visible light, ultraviolet, X-rays, gamma rays.',
      gen() {
        const t = rnd(0, 2);
        if (t === 0) { const f = rnd(2, 50) * 10; const lam = pick([0.5, 1, 2, 4, 5]); const v = f * lam; return { q: `A wave has a frequency of ${f} Hz and a wavelength of ${lam} m. Find its speed.`, a: `${v} m/s`, w: pad(v, [f + lam, f / lam, v * 2].map((x) => +x.toFixed(2))).map((x) => `${x} m/s`), e: `v = fλ = ${f} × ${lam} = ${v} m/s` }; }
        if (t === 1) { const v = 340; const f = pick([170, 340, 680, 85, 1700]); const lam = v / f; return { q: `Sound travels at 340 m/s in air. Find the wavelength of a ${f} Hz note.`, a: `${lam} m`, w: pad(lam, [f / v, v * f, lam * 2].map((x) => +x.toFixed(3)), { min: 0.001 }).map((x) => `${x} m`), e: `λ = v ÷ f = 340 ÷ ${f} = ${lam} m` }; }
        const T = pick([0.5, 0.25, 0.1, 0.2, 0.02, 0.05]); const f = Math.round(1 / T);
        return { q: `A wave has a period of ${T} s. What is its frequency?`, a: `${f} Hz`, w: pad(f, [T, f * 2, f + 10]).map((x) => `${x} Hz`), e: `f = 1 ÷ T = 1 ÷ ${T} = ${f} Hz` };
      },
      q: [
        ['Sound waves are…', ['longitudinal', 'transverse', 'electromagnetic', 'stationary only'], ''],
        ['Light waves are…', ['transverse', 'longitudinal', 'mechanical only', 'sound waves'], ''],
        ['The speed of light in a vacuum is about…', ['3 × 10⁸ m/s', '340 m/s', '3 × 10⁵ m/s', '1,500 m/s'], ''],
        ['Which electromagnetic wave has the highest frequency?', ['Gamma rays', 'Radio waves', 'Infrared', 'Visible light'], ''],
        ['Which electromagnetic wave is used in TV remote controls?', ['Infrared', 'Gamma rays', 'X-rays', 'Ultraviolet'], ''],
        ['Which electromagnetic waves are used to see broken bones?', ['X-rays', 'Radio waves', 'Microwaves', 'Infrared'], ''],
        ['The splitting of white light into seven colours by a prism is called…', ['Dispersion', 'Reflection', 'Diffraction', 'Polarisation'], ''],
        ['The image formed by a plane mirror is…', ['virtual, upright and laterally inverted', 'real and inverted', 'magnified and real', 'smaller and inverted'], ''],
        ['Sound cannot travel through…', ['a vacuum', 'steel', 'water', 'air'], ''],
        ['The loudness of a sound depends on its…', ['amplitude', 'frequency', 'wavelength only', 'speed'], ''],
        ['The pitch of a sound depends on its…', ['frequency', 'amplitude', 'loudness', 'medium only'], ''],
      ],
      groups: { 'Transverse waves': ['Light', 'Water ripples', 'Radio waves', 'X-rays'], 'Longitudinal waves': ['Sound', 'Ultrasound', 'Compression in a spring'] },
    },
    {
      id: 'heat', title: 'Heat & Temperature', icon: '🌡️', grades: [10, 12],
      learn: 'K = °C + 273. Heat energy Q = mcΔθ (m = mass, c = specific heat capacity, Δθ = temperature change). Heat travels by conduction (solids), convection (fluids) and radiation (no medium needed).',
      gen() {
        const t = rnd(0, 2);
        if (t === 0) { const c = rnd(-50, 150); return { q: `Convert ${c} °C to kelvin.`, a: `${c + 273} K`, w: pad(c + 273, [c - 273, c + 237, c + 100]).map((x) => `${x} K`), e: `K = °C + 273 = ${c} + 273 = ${c + 273} K` }; }
        if (t === 1) { const k = rnd(250, 400); return { q: `Convert ${k} K to degrees Celsius.`, a: `${k - 273} °C`, w: pad(k - 273, [k + 273, k - 237, k - 100]).map((x) => `${x} °C`), e: `°C = K − 273 = ${k} − 273 = ${k - 273} °C` }; }
        const m = pick([0.5, 1, 2, 3, 5]); const c = pick([400, 900, 4200]); const d = pick([5, 10, 20, 30, 50]); const Q = m * c * d;
        return { q: `How much heat is needed to raise the temperature of ${m} kg of a substance by ${d} °C? (specific heat capacity = ${c} J/kg K)`, a: `${Q.toLocaleString('en-NG')} J`, w: pad(Q, [m * c, c * d, Q * 2]).map((x) => `${x.toLocaleString('en-NG')} J`), e: `Q = mcΔθ = ${m} × ${c} × ${d} = ${Q.toLocaleString('en-NG')} J` };
      },
      q: [
        ['Heat travels through a metal rod mainly by…', ['Conduction', 'Convection', 'Radiation', 'Evaporation'], ''],
        ['Heat from the Sun reaches the Earth by…', ['Radiation', 'Conduction', 'Convection', 'Insulation'], ''],
        ['Sea and land breezes are caused by…', ['Convection', 'Conduction', 'Radiation only', 'Reflection'], ''],
        ['A vacuum flask reduces heat loss by…', ['conduction, convection and radiation', 'radiation only', 'conduction only', 'evaporation only'], ''],
        ['Which liquid is commonly used in clinical thermometers (older type)?', ['Mercury', 'Water', 'Oil', 'Kerosene'], ''],
        ['The normal human body temperature is about…', ['37 °C', '100 °C', '27 °C', '45 °C'], ''],
        ['The heat needed to change a solid to a liquid without a change in temperature is called…', ['latent heat of fusion', 'latent heat of vaporisation', 'specific heat capacity', 'heat capacity'], ''],
        ['Gaps are left between railway tracks to allow for…', ['expansion in hot weather', 'rain to drain', 'easy painting', 'reducing noise'], ''],
      ],
      pairs: [['Conduction', 'Through solids'], ['Convection', 'Through fluids'], ['Radiation', 'No medium needed'], ['Kelvin', '°C + 273'], ['Q = mcΔθ', 'Heat energy'], ['Thermometer', 'Measures temperature']],
    },
  ],
};
