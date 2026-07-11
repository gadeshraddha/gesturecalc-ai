const MATH_FACTS = [
  "Zero was invented in India around the 5th century.",
  "Pi is an irrational number; its decimal representation never ends or repeats.",
  "Fibonacci patterns appear in nature, from pinecones to galaxy spirals.",
  "There are infinitely many prime numbers, proven by Euclid over 2,000 years ago.",
  "A circle has the largest area for a given perimeter (Isoperimetric inequality).",
  "The equals sign (=) was invented in 1557 by Robert Recorde.",
  "Every odd number has an 'e' in its spelling.",
  "A 'jiffy' is an actual unit of time: 1/100th of a second.",
  "If you shuffle a deck of cards, that specific order has likely never existed before.",
  "The number 40, when spelled 'forty', is the only number with letters in alphabetical order."
];

let lastIndex = -1;

export function getRandomMathFact() {
  if (MATH_FACTS.length <= 1) return MATH_FACTS[0];
  
  let newIndex;
  do {
    newIndex = Math.floor(Math.random() * MATH_FACTS.length);
  } while (newIndex === lastIndex);
  
  lastIndex = newIndex;
  return MATH_FACTS[newIndex];
}