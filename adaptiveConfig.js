/**
 * adaptiveConfig.js - ScamQuest Adaptive Learning Engine Configuration
 * Single source of truth for all calibration thresholds, Elo parameters, and pedagogical rules.
 */

var AdaptiveConfig = {
  // --- LIFECYCLE PHASES ---
  CALIBRATION_QUESTIONS: 4, // Questions 1-4 reserved for exploratory baseline calibration

  // --- PACING & VELOCITY THRESHOLDS (in seconds) ---
  PACING: {
    FAST_THRESHOLD: 4.0,     // < 4.0s: Fast instinctive response
    SLOW_THRESHOLD: 12.0,    // > 12.0s: Cognitive hesitation / deliberate analysis
    TARGET_AVG_TIME: 8.0     // Benchmark average inspection time
  },

  // --- STREAK ADJUSTMENTS ---
  STREAKS: {
    WRONG_DROP_THRESHOLD: 2, // 2 consecutive misses triggers difficulty reduction & format pivot
    CORRECT_BOOST_THRESHOLD: 2 // 2 consecutive fast wins accelerates difficulty jump
  },

  // --- SKILL RATING (ELO MODEL) ---
  SKILL_RATING: {
    INITIAL_RATING: 1000,
    K_FACTOR_CALIBRATION: 36, // Higher sensitivity in early phase
    K_FACTOR_STABILIZED: 18,  // Calibrated sensitivity
    MIN_RATING: 400,
    MAX_RATING: 2000,

    // Difficulty mapped to Elo rating tiers
    TIERS: [
      { level: 1, name: "Beginner", minRating: 400, maxRating: 850, label: "Cadet Initiate" },
      { level: 2, name: "Elementary", minRating: 851, maxRating: 1100, label: "Field Analyst" },
      { level: 3, name: "Intermediate", minRating: 1101, maxRating: 1350, label: "Special Agent" },
      { level: 4, name: "Advanced", minRating: 1351, maxRating: 1600, label: "Senior Investigator" },
      { level: 5, name: "Expert", minRating: 1601, maxRating: 2000, label: "Cyber Commander" }
    ]
  },

  // --- CATEGORY & TOPIC REBALANCING ---
  CATEGORIES: [
    "UPI / Payment Fraud",
    "Phishing & Credential Theft",
    "Digital Arrest & Legal Coercion",
    "Job & Task Scams",
    "OTP & 2FA Social Engineering",
    "Lottery, Prize & Loan Scams",
    "Malicious APKs & Sideloading",
    "Investment & Crypto Ponzi"
  ],

  // Format definitions
  FORMATS: [
    "mcq",               // Standard 4-choice tactical decision
    "spot_red_flags",    // Evidence clue discovery & hotspot analysis
    "inspect_link",      // Domain & URL inspection
    "interactive_pilot", // Simulated interactive hardware/phone dialogue
    "true_false"         // Rapid binary safety verification
  ],

  // --- SELECTION WEIGHTS ---
  WEIGHTS: {
    MATCH_DIFFICULTY: 35,
    WEAK_CATEGORY_BOOST: 45,
    STRONG_CATEGORY_PENALTY: -20,
    PREFERRED_FORMAT_BOOST: 25,
    SPACED_REPETITION_BOOST: 40,
    UNPLAYED_BONUS: 30
  },

  // --- EXPLAINABLE ADAPTIVE REASONING LABELS ---
  REASONS: {
    CALIBRATING: "Phase 1: Calibrating baseline. Observing investigative instincts across varied scam channels.",
    DROPPED_DIFFICULTY: "Adjusting challenge: Dropped difficulty to reinforce core identification principles.",
    FAST_ESCALATION: "High-velocity accuracy! Escalating difficulty with sophisticated threat disguises.",
    SLOW_DELIBERATE: "Deliberate evaluation detected: Holding difficulty level and presenting clearer format.",
    SPACED_REPETITION: "Re-testing previously missed fraud vector to cement long-term cognitive retention.",
    CATEGORY_PRACTICE: "Prioritizing practice in your developing topic to eliminate cognitive blindspots."
  }
};

if(typeof module !== 'undefined' && module.exports){
  module.exports = AdaptiveConfig;
} else {
  window.AdaptiveConfig = AdaptiveConfig;
}
