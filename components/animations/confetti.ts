import confetti from "canvas-confetti";
export const goldConfetti = (o: confetti.Options = {}) =>
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ["#E8C477", "#FFF8E7", "#8B2332", "#F8FAFC"], disableForReducedMotion: true, ...o });
