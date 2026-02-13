/* ══════════════════════════════════════════════
   DESIGN TOKENS & DATA CONSTANTS
   ══════════════════════════════════════════════ */

/* ── Color Palette ── */
export const C = {
  primary: "#F4845F",
  primaryLight: "#F9A88A",
  bg: "#F8E8D4",
  accent: "#7C5E48",
  surface: "#FFF8F2",
  success: "#7C994C",
  muted: "#C5A289",
  mutedLight: "#E8D5C4",
  white: "#FFFFFF",
  danger: "#D9534F",
};

/* ── Block Config ── */
export const BLOCK_COLORS = {
  potty: "#7C994C",
  nap: "#A3ABCB",
  play: "#F4845F",
  training: "#E8A54B",
  meal: "#D4785C",
  freeTime: "#C5A289",
};

export const BLOCK_ICONS = {
  potty: "🌿",
  nap: "💤",
  play: "🎾",
  training: "🎓",
  meal: "🍽️",
  freeTime: "🐾",
};

export const BLOCK_TYPES = ["potty", "nap", "play", "training", "meal", "freeTime"];

/* ── Time Options (static, pre-computed) ── */
const timeOpts = () => {
  const o = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hr = h % 12 || 12;
      const ap = h < 12 ? "AM" : "PM";
      o.push({
        label: `${hr}:${m === 0 ? "00" : "30"} ${ap}`,
        val: `${String(h).padStart(2, "0")}:${m === 0 ? "00" : "30"}`,
      });
    }
  }
  return o;
};
export const TIMES = timeOpts();

/* ── Data Constants ── */
export const livingSituations = [
  { val: "", label: "Select..." },
  { val: "apartment", label: "Apartment" },
  { val: "house-yard", label: "House with Yard" },
  { val: "house-no-yard", label: "House without Yard" },
  { val: "condo", label: "Condo / Townhouse" },
];

export const breeds = [
  "Mixed Breed", "Labrador Retriever", "German Shepherd", "Golden Retriever",
  "French Bulldog", "Bulldog", "Poodle", "Beagle", "Rottweiler", "Dachshund",
  "Yorkshire Terrier", "Boxer", "Siberian Husky", "Cavalier King Charles Spaniel",
  "Shih Tzu", "Pomeranian", "Border Collie", "Australian Shepherd", "Cocker Spaniel",
  "Chihuahua", "Corgi", "Maltese", "Doberman", "Great Dane", "Miniature Schnauzer",
  "Bernese Mountain Dog", "Havanese", "Pit Bull", "Akita", "Samoyed", "Other",
];

/* ── Troubleshooting Constants ── */
export const TS_CATEGORIES = [
  { id: "behavior", label: "Behavior", desc: "Biting, jumping, chewing, barking" },
  { id: "overexcitement", label: "Overexcitement", desc: "Too hyper, can't settle, zoomies" },
  { id: "potty", label: "Potty Training", desc: "Accidents, regression, signals" },
  { id: "anxiety", label: "Anxiety", desc: "Separation, crate, noise fears" },
];

export const TS_COLORS = {
  behavior: C.primary,
  overexcitement: "#E8A54B",
  potty: "#7C994C",
  anxiety: "#A3ABCB",
};

export const TS_PLACEHOLDERS = {
  behavior: "Describe the behavior in detail — when does it happen, what triggers it, how does your puppy react?",
  overexcitement: "When does your puppy get overly excited? What have you tried so far to calm them down?",
  potty: "Is your puppy having accidents? When and where do they happen? Any recent changes?",
  anxiety: "What situations cause anxiety? How does your puppy show it? When did it start?",
};

export const MAX_FOLLOWUPS = 3;
export const MAX_CHARS = 500;

export const LOADING_MSGS = [
  "Sniffing out the best routine...",
  "Fetching your schedule...",
  "Teaching sit and stay...",
  "Calculating nap times...",
  "Almost done — good pup!",
  "Preparing potty breaks...",
  "Picking the best commands...",
];

