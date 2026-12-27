// Formula cards for the home page: [front, back, small note]
export const FLASHCARDS = {
  Physics: [
    ['Range of a projectile', 'R = u² sin 2θ / g', 'Farthest at θ = 45°'],
    ['Escape speed from Earth', '11.2 km/s', 'v = √(2gR)'],
    ['Time period of a pendulum', 'T = 2π √(L / g)', 'The mass of the bob does not matter'],
    ['Power in a resistor', 'P = I²R = V² / R', 'Use V²/R when the voltage is fixed'],
    ['Lens formula', '1/v − 1/u = 1/f', 'Put the signs in before solving'],
    ['Energy of a photon', 'E = hc / λ', 'About 1240 / λ in eV, with λ in nm'],
  ],
  Chemistry: [
    ['Ideal gas equation', 'PV = nRT', 'R = 8.314 J/mol·K'],
    ['pH of a solution', 'pH = −log [H⁺]', 'Pure water at 25 °C is 7'],
    ['Gibbs energy', 'ΔG = ΔH − TΔS', 'Spontaneous when ΔG is negative'],
    ['Shape of methane, CH₄', 'Tetrahedral, 109.5°', 'sp³ hybridisation'],
    ['Half-life, first order', 't½ = 0.693 / k', 'Does not depend on concentration'],
    ['Electrons in a shell', '2n²', '2, 8, 18, 32…'],
  ],
  Maths: [
    ['Roots of ax² + bx + c = 0', 'x = (−b ± √(b² − 4ac)) / 2a', 'Real roots need b² ≥ 4ac'],
    ['Derivative of sin x', 'cos x', 'And cos x gives −sin x'],
    ['Sum of first n numbers', 'n(n + 1) / 2', 'For 100 it is 5050'],
    ['sin 2θ', '2 sin θ cos θ', 'Largest value is 1, at θ = 45°'],
    ['∫ 1/x dx', 'ln |x| + C', 'Never forget the C'],
    ['Ways to choose r from n', 'nCr = n! / (r!(n − r)!)', 'nCr = nC(n − r)'],
  ],
  Biology: [
    ['Powerhouse of the cell', 'Mitochondria', 'Makes most of the ATP'],
    ['Base pairs in DNA', 'A–T and G–C', 'RNA has U in place of T'],
    ['Human chromosomes', '46, in 23 pairs', '22 pairs of autosomes, 1 pair of sex chromosomes'],
    ['Working unit of the kidney', 'Nephron', 'About 10 lakh in each kidney'],
    ['Universal blood donor', 'O negative', 'No A, B or Rh antigen on the cells'],
    ['Where photosynthesis happens', 'Chloroplast', 'Light reaction in grana, dark reaction in stroma'],
  ],
};
