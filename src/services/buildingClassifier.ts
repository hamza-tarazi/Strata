/**
 * buildingClassifier.ts — Strata Building Classification Service
 *
 * Replace the mock implementation with a real ml5.js featureExtractor + KNN
 * classifier or a Marcelle ImageClassifier component once running in a
 * web-based React Native environment or Expo Web.
 *
 * Current behaviour: simulates async ML inference with a 2 000 ms delay and
 * returns randomised but realistic mock predictions.
 */

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface Prediction {
  label: string;
  confidence: number;
}

export interface ClassificationResult {
  topPrediction: Prediction;
  alternativePredictions: Prediction[];
  features: { name: string; contribution: number }[];
  estimatedPeriod: string;
  modelUsed: string;
}

/* ------------------------------------------------------------------ */
/*  Label set & supporting data                                        */
/* ------------------------------------------------------------------ */
const LABELS: string[] = [
  'Art Deco Commercial',
  'Victorian Residential',
  'Neoclassical Civic',
  'Mid-Century Modern',
  'Industrial Warehouse',
  'Beaux-Arts',
];

const PERIOD_MAP: Record<string, string> = {
  'Art Deco Commercial': '1920–1940',
  'Victorian Residential': '1837–1901',
  'Neoclassical Civic': '1750–1850',
  'Mid-Century Modern': '1945–1970',
  'Industrial Warehouse': '1880–1930',
  'Beaux-Arts': '1880–1920',
};

const FEATURE_POOL: string[] = [
  'Symmetrical façade',
  'Ornamental cornice',
  'Geometric window pattern',
  'Stepped roofline',
  'Column arrangement',
  'Brick texture',
  'Decorative frieze',
  'Rounded arches',
  'Steel-frame canopy',
  'Flat roof profile',
  'Terracotta cladding',
  'Pilaster detailing',
];

const MODEL_NAMES: string[] = [
  'ArchNet Regional v2.4',
  'EuroStyle Classifier v1.1',
  'Industrial Era Detector v0.8',
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Return a random float between min and max (inclusive). */
function randFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/** Shuffle an array (Fisher-Yates) and return the first n items. */
function pickRandom<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

/** Round to two decimal places. */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/* ------------------------------------------------------------------ */
/*  Mock classifier                                                    */
/* ------------------------------------------------------------------ */

/**
 * Classify a building image and return a prediction result.
 *
 * @param _imageUri  URI of the captured / selected image (unused in mock).
 * @returns A promise that resolves after ~2 s with a `ClassificationResult`.
 */
export async function classifyBuilding(
  _imageUri: string,
): Promise<ClassificationResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      /* --- pick labels --- */
      const shuffled = pickRandom(LABELS, LABELS.length);
      const topLabel = shuffled[0];

      /* --- generate confidences that roughly sum to ~1 --- */
      const topConfidence = round2(randFloat(0.45, 0.85));
      let remaining = round2(1 - topConfidence);

      const altPredictions: Prediction[] = shuffled.slice(1).map((label, i, arr) => {
        const isLast = i === arr.length - 1;
        const conf = isLast ? round2(remaining) : round2(randFloat(0.02, remaining * 0.6));
        remaining = round2(remaining - conf);
        return { label, confidence: conf };
      });

      /* --- features --- */
      const featureCount = 3 + Math.floor(Math.random() * 3); // 3–5
      const features = pickRandom(FEATURE_POOL, featureCount).map((name) => ({
        name,
        contribution: round2(randFloat(0.1, 0.95)),
      }));

      /* --- result --- */
      resolve({
        topPrediction: { label: topLabel, confidence: topConfidence },
        alternativePredictions: altPredictions,
        features,
        estimatedPeriod: PERIOD_MAP[topLabel] ?? 'Unknown',
        modelUsed: MODEL_NAMES[Math.floor(Math.random() * MODEL_NAMES.length)],
      });
    }, 2000);
  });
}
