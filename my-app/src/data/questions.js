// Practice questions for the home page. `a` is the index of the right option.
export const QUESTIONS = [
  { s: 'Physics', q: 'A ball is dropped from rest. How far does it fall during the 3rd second? (g = 10 m/s²)', o: ['15 m', '25 m', '35 m', '45 m'], a: 1, why: 'It falls 45 m in 3 s and 20 m in 2 s. The difference is 25 m.' },
  { s: 'Maths', q: 'What is the sum of the roots of 2x² − 8x + 3 = 0?', o: ['−4', '1.5', '4', '8'], a: 2, why: 'Sum of roots = −b/a = 8/2 = 4.' },
  { s: 'Chemistry', q: 'How many moles are there in 88 g of CO₂?', o: ['0.5', '1', '2', '4'], a: 2, why: 'The molar mass of CO₂ is 44 g/mol, and 88/44 = 2.' },
  { s: 'Biology', q: 'Where does gas exchange take place in the human lungs?', o: ['Trachea', 'Bronchi', 'Alveoli', 'Diaphragm'], a: 2, why: 'Alveoli have thin walls and a rich blood supply, so O₂ and CO₂ diffuse easily.' },
  { s: 'Physics', q: 'Resistors of 6 Ω and 3 Ω are joined in parallel. What is the total resistance?', o: ['2 Ω', '4.5 Ω', '9 Ω', '18 Ω'], a: 0, why: 'R = (6 × 3)/(6 + 3) = 2 Ω.' },
  { s: 'Maths', q: 'In how many different ways can the letters of the word JEE be arranged?', o: ['2', '3', '6', '9'], a: 1, why: 'There are 3 letters and E repeats twice: 3!/2! = 3.' },
  { s: 'Chemistry', q: 'What is the pH of 0.01 M HCl?', o: ['1', '2', '7', '12'], a: 1, why: 'HCl ionises fully, so [H⁺] = 10⁻² M and pH = 2.' },
  { s: 'Physics', q: 'If the speed of a car doubles, its kinetic energy becomes', o: ['the same', '2 times', '4 times', '8 times'], a: 2, why: 'Kinetic energy depends on v², and 2² = 4.' },
  { s: 'Biology', q: 'How many chromosomes does a human egg or sperm cell carry?', o: ['23', '44', '46', '92'], a: 0, why: 'Meiosis halves the body number of 46, giving 23.' },
  { s: 'Maths', q: 'What is the value of log₂ 32?', o: ['4', '5', '6', '16'], a: 1, why: '2⁵ = 32, so log₂ 32 = 5.' },
];
