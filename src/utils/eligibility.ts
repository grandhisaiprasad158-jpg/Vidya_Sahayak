import type { EligibilityResult, ScholarshipScheme, StudentProfile } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function evaluateEligibility(
  scheme: ScholarshipScheme,
  profile: StudentProfile
): EligibilityResult {
  const reasons: string[] = [];

  if (scheme.state !== 'All India' && scheme.state !== profile.state) {
    reasons.push(`Requires domicile in ${scheme.state} (yours: ${profile.state})`);
  }

  if (!scheme.eligibleCategories.includes(profile.category)) {
    reasons.push(
      `Open to ${scheme.eligibleCategories.join(', ')} (yours: ${profile.category})`
    );
  }

  if (!scheme.educationLevels.includes(profile.educationLevel)) {
    reasons.push(
      `For ${scheme.educationLevels.join(', ')} students (yours: ${profile.educationLevel})`
    );
  }

  if (profile.annualIncome > scheme.maxAnnualIncome) {
    reasons.push(
      `Income ceiling ${formatINR(scheme.maxAnnualIncome)} exceeded (${formatINR(profile.annualIncome)})`
    );
  }

  if (profile.percentage < scheme.minPercentage) {
    reasons.push(
      `Needs at least ${scheme.minPercentage}% marks (yours: ${profile.percentage}%)`
    );
  }

  if (scheme.genderRestriction && profile.gender !== scheme.genderRestriction) {
    reasons.push(`Reserved for ${scheme.genderRestriction} applicants`);
  }

  if (scheme.hostelOnly && !profile.hostelResident) {
    reasons.push('Applies to hostel-resident students');
  }

  const eligible = reasons.length === 0;
  return {
    scheme,
    eligible,
    reasons: eligible ? ['Meets state, category, income, and academic criteria'] : reasons,
    estimatedAmount: eligible ? scheme.annualAmount : 0,
  };
}

export function evaluateAllScholarships(
  schemes: ScholarshipScheme[],
  profile: StudentProfile
): {
  results: EligibilityResult[];
  eligibleResults: EligibilityResult[];
  totalAnnualMoney: number;
} {
  const results = schemes.map((scheme) => evaluateEligibility(scheme, profile));
  const eligibleResults = results
    .filter((r) => r.eligible)
    .sort((a, b) => b.estimatedAmount - a.estimatedAmount);
  const totalAnnualMoney = eligibleResults.reduce((sum, r) => sum + r.estimatedAmount, 0);
  return { results, eligibleResults, totalAnnualMoney };
}
