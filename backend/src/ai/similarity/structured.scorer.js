const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const toSet = (values = []) =>
  new Set(
    (Array.isArray(values) ? values : [])
      .map(normalize)
      .filter(Boolean)
  );

const jaccard = (a, b) => {
  const A = toSet(a);
  const B = toSet(b);

  if (!A.size && !B.size) return null;
  if (!A.size || !B.size) return 0;

  const intersection = [...A].filter((x) => B.has(x)).length;
  const union = new Set([...A, ...B]).size;

  return intersection / union;
};

const textSimilarity = (a, b) => {
  const A = normalize(a).split(" ").filter(Boolean);
  const B = normalize(b).split(" ").filter(Boolean);

  return jaccard(A, B);
};

const combineArrays = (...arrays) =>
  arrays.flatMap((arr) => Array.isArray(arr) ? arr : []);

const percentage = (value) =>
  value === null ? null : Math.round(value * 100);

export function compareProjectDNA(source, candidate) {
  const comparisons = {
    purpose: {
      weight: 15,
      score: textSimilarity(source.purpose, candidate.purpose),
    },

    problem: {
      weight: 15,
      score: textSimilarity(source.problem, candidate.problem),
    },

    features: {
      weight: 30,
      score: jaccard(source.features, candidate.features),
    },

    techStack: {
      weight: 20,
      score: jaccard(
        combineArrays(
          source.languages,
          source.frameworks,
          source.technologies,
          source.dependencies
        ),
        combineArrays(
          candidate.languages,
          candidate.frameworks,
          candidate.technologies,
          candidate.dependencies
        )
      ),
    },

    functionality: {
      weight: 15,
      score: jaccard(
        combineArrays(
          source.integrations,
          source.reusableComponents
        ),
        combineArrays(
          candidate.integrations,
          candidate.reusableComponents
        )
      ),
    },

    architecture: {
      weight: 5,
      score: textSimilarity(
        source.architecture,
        candidate.architecture
      ),
    },
  };

  let weightedTotal = 0;
  let availableWeight = 0;

  for (const item of Object.values(comparisons)) {
    if (item.score === null) continue;

    weightedTotal += item.score * item.weight;
    availableWeight += item.weight;
  }

  const rawScore = availableWeight
    ? weightedTotal / availableWeight
    : 0;

  // Missing DNA dimensions reduce the confidence-adjusted score.
  const evidenceCoverage = availableWeight;

  const similarityScore = Math.round(
    rawScore * (evidenceCoverage / 100) * 100
  );

  const sourceFeatures = toSet(source.features);
  const candidateFeatures = toSet(candidate.features);

  const similarFeatures = [...sourceFeatures].filter(
    (feature) => candidateFeatures.has(feature)
  );

  const newFeatures = [...sourceFeatures].filter(
    (feature) => !candidateFeatures.has(feature)
  );

  const candidateOnlyFeatures = [...candidateFeatures].filter(
    (feature) => !sourceFeatures.has(feature)
  );

  return {
    similarityScore,
    evidenceCoverage,

    breakdown: Object.fromEntries(
      Object.entries(comparisons).map(([key, value]) => [
        key,
        {
          score: percentage(value.score),
          weight: value.weight,
        },
      ])
    ),

    similarFeatures,
    newFeatures,
    candidateOnlyFeatures,
  };
}
