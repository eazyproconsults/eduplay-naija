// Harder hand-written Mathematics questions (Medium and Hard levels).
// Most maths questions are generated; their difficulty is set inside each generator.
export default {
  time: [
    ['How many seconds are in 1 hour?', ['3,600', '360', '60', '6,000'], '60 minutes × 60 seconds'],
    ['How many days are there in January, February and March of a leap year altogether?', ['91', '90', '92', '89'], '31 + 29 + 31 = 91'],
    ['If today is Monday, what day will it be in 10 days?', ['Thursday', 'Wednesday', 'Friday', 'Tuesday'], '7 days later is Monday again; 3 more days is Thursday.'],
    ['What time is 15:45 in the 12-hour clock?', ['3:45 p.m.', '5:45 p.m.', '3:45 a.m.', '1:45 p.m.'], '15 − 12 = 3, and it is after noon.'],
    ['How many weeks are in a year (approximately)?', ['52', '48', '56', '12'], '365 ÷ 7 ≈ 52'],
    ['A decade is 10 years. How many years are in 3 decades and a half?', ['35', '30', '305', '13'], ''],
    ['Which year was a leap year?', ['2024', '2023', '2022', '2021'], 'Leap years can be divided exactly by 4 (2024 ÷ 4 = 506).'],
  ],
  shapes: [
    ['How many faces does a cube have?', ['6', '4', '8', '12'], ''],
    ['How many corners (vertices) does a triangle have?', ['3', '4', '2', '6'], ''],
    ['Which shape has 4 equal sides and 4 right angles?', ['Square', 'Rectangle', 'Triangle', 'Pentagon'], 'A rectangle has 4 right angles but only opposite sides equal.'],
    ['How many sides do 2 triangles and 1 square have altogether?', ['10', '7', '9', '12'], '3 + 3 + 4 = 10'],
    ['An ice-cream cone is shaped like a…', ['Cone', 'Cylinder', 'Cube', 'Sphere'], ''],
    ['How many straight sides does a semicircle have?', ['1', '0', '2', '3'], 'A semicircle has one straight side and one curved side.'],
    ['Which solid shape has 1 flat face and 1 curved face?', ['Cone', 'Cube', 'Cylinder', 'Sphere'], 'A cylinder has 2 flat faces; a sphere has none.'],
  ],
  geometry: [
    ['How many faces does a triangular prism have?', ['5', '6', '4', '9'], '2 triangles + 3 rectangles'],
    ['How many edges does a square-based pyramid have?', ['8', '5', '6', '12'], '4 round the base + 4 up to the top'],
    ['What is the size of each angle of an equilateral triangle?', ['60°', '90°', '45°', '180°'], '180° ÷ 3'],
    ['An angle of 270° is…', ['a reflex angle', 'an obtuse angle', 'a right angle', 'a straight angle'], ''],
    ['How many degrees does the minute hand of a clock turn in 15 minutes?', ['90°', '15°', '180°', '45°'], 'A quarter of a full turn: 360° ÷ 4'],
    ['How many lines of symmetry does an equilateral triangle have?', ['3', '1', '0', '6'], ''],
    ['A cuboid is 4 cm long, 3 cm wide and 2 cm high. What is its volume?', ['24 cm³', '9 cm³', '18 cm³', '26 cm³'], '4 × 3 × 2'],
    ['Lines that meet at a right angle are called…', ['perpendicular', 'parallel', 'curved', 'diagonal'], ''],
  ],
  trig: [
    ['sin 60° = ?', ['√3/2', '1/2', '√2/2', '√3'], ''],
    ['tan 30° = ?', ['1/√3', '√3', '1', '1/2'], ''],
    ['sin 45° = ?', ['√2/2', '1/2', '√3/2', '1'], ''],
    ['sin (90° − θ) = ?', ['cos θ', 'sin θ', 'tan θ', '−sin θ'], ''],
    ['In which quadrant are sin and cos both negative?', ['Third (180°–270°)', 'First', 'Second', 'Fourth'], 'Remember “All Students Take Chemistry”: only tan is positive in the third quadrant.'],
    ['sin 150° = ?', ['1/2', '−1/2', '√3/2', '−√3/2'], 'sin 150° = sin (180° − 30°) = sin 30°'],
    ['cos 180° = ?', ['−1', '1', '0', '1/2'], ''],
    ['The bearing of due west is…', ['270°', '90°', '180°', '360°'], 'Bearings are measured clockwise from north.'],
  ],
};
