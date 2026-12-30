import { ParticipationType } from '@prisma/client';
import {
  FACTOR_STATUS_THRESHOLDS,
  MATCHING_WEIGHTS,
  MISSING_DATA_NEUTRAL_SCORE,
} from '../config/matching.config';

export type MatchFactorStatus = 'MATCH' | 'PARTIAL' | 'MISMATCH' | 'UNAVAILABLE';

export interface MatchFactorDetail {
  key:
    | 'skills'
    | 'interests'
    | 'availability'
    | 'locationParticipation'
    | 'experience';
  label: string;
  weight: number; // Percentage 0..100
  score: number; // Normalised 0..100
  weightedScore: number; // Contribution to total score
  status: MatchFactorStatus;
  summary: string;
}

export interface MatchableProfile {
  location: string;
  preferredLocation: string | null;
  preferredParticipationType: ParticipationType | null;
  skills: string[];
  interests: string[];
  relevantExperience: string | null;
  background: string | null;
  availability: string;
  bio: string | null;
}

export interface MatchableProject {
  title: string;
  description: string;
  objectives: string;
  category: string;
  location: string;
  requiredSkills: string[];
  expectedDuration: string | null;
  participationType: ParticipationType;
  startDate: Date;
  endDate: Date | null;
}

export interface MatchBreakdown {
  compatibilityScore: number; // 0..100 integer
  profileComplete: boolean;
  summary: string;
  matchingSkills: string[];
  missingSkills: string[];
  matchingInterests: string[];
  factors: MatchFactorDetail[];
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'have',
  'will',
  'your',
  'into',
  'about',
  'their',
  'they',
  'been',
  'more',
  'some',
  'such',
  'over',
  'also',
  'very',
  'work',
  'help',
  'team',
  'role',
  'able',
  'using',
  'across',
  'project',
  'support',
  'community',
  'volunteer',
  'volunteers',
  'volunteering',
  'hope',
  'foundation',
]);

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

function statusFromScore(score: number): MatchFactorStatus {
  if (score >= FACTOR_STATUS_THRESHOLDS.match) return 'MATCH';
  if (score >= FACTOR_STATUS_THRESHOLDS.partial) return 'PARTIAL';
  return 'MISMATCH';
}

function makeFactor(
  key: MatchFactorDetail['key'],
  label: string,
  weightDecimal: number,
  rawScore: number,
  status: MatchFactorStatus,
  summary: string
): MatchFactorDetail {
  const clamped = Math.max(0, Math.min(100, Math.round(rawScore)));
  const weightedScore = Math.round(clamped * weightDecimal * 10) / 10;
  return {
    key,
    label,
    weight: Math.round(weightDecimal * 100),
    score: clamped,
    weightedScore,
    status,
    summary,
  };
}

function termsMatch(volunteerTerm: string, targetTerm: string): boolean {
  const a = normalize(volunteerTerm);
  const b = normalize(targetTerm);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const tokensA = tokenize(a);
  const tokensB = new Set(tokenize(b));
  return tokensA.some((t) => tokensB.has(t));
}

function evaluateSkills(
  profile: MatchableProfile | null,
  project: MatchableProject
): {
  factor: MatchFactorDetail;
  matchingSkills: string[];
  missingSkills: string[];
} {
  if (project.requiredSkills.length === 0) {
    return {
      factor: makeFactor(
        'skills',
        'Skills Compatibility',
        MATCHING_WEIGHTS.skills,
        100,
        'MATCH',
        'No specific skills are required for this project.'
      ),
      matchingSkills: [],
      missingSkills: [],
    };
  }

  if (!profile || profile.skills.length === 0) {
    return {
      factor: makeFactor(
        'skills',
        'Skills Compatibility',
        MATCHING_WEIGHTS.skills,
        MISSING_DATA_NEUTRAL_SCORE,
        'UNAVAILABLE',
        'Volunteer has not listed skills yet. Neutral score applied rather than penalising as a mismatch.'
      ),
      matchingSkills: [],
      missingSkills: [...project.requiredSkills],
    };
  }

  const matchingSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const required of project.requiredSkills) {
    const matched = profile.skills.some((skill) => termsMatch(skill, required));
    if (matched) {
      matchingSkills.push(required);
    } else {
      missingSkills.push(required);
    }
  }

  const ratio = matchingSkills.length / project.requiredSkills.length;
  const score = Math.round(ratio * 100);
  const status = statusFromScore(score);

  const summary =
    matchingSkills.length === project.requiredSkills.length
      ? `Matches all ${matchingSkills.length} required skills.`
      : matchingSkills.length > 0
        ? `Matches ${matchingSkills.length} of ${project.requiredSkills.length} required skills (${matchingSkills.join(', ')}).`
        : 'None of the currently listed skills match the project requirements.';

  return {
    factor: makeFactor(
      'skills',
      'Skills Compatibility',
      MATCHING_WEIGHTS.skills,
      score,
      status,
      summary
    ),
    matchingSkills,
    missingSkills,
  };
}

function evaluateInterests(
  profile: MatchableProfile | null,
  project: MatchableProject
): { factor: MatchFactorDetail; matchingInterests: string[] } {
  if (!profile || profile.interests.length === 0) {
    return {
      factor: makeFactor(
        'interests',
        'Interest Alignment',
        MATCHING_WEIGHTS.interests,
        MISSING_DATA_NEUTRAL_SCORE,
        'UNAVAILABLE',
        'Volunteer has not listed areas of interest yet. Neutral score applied.'
      ),
      matchingInterests: [],
    };
  }

  const projectCorpus = normalize(
    `${project.category} ${project.title} ${project.description} ${project.objectives}`
  );
  const categoryNorm = normalize(project.category);

  const matchingInterests: string[] = [];
  let hits = 0;

  for (const interest of profile.interests) {
    const interestNorm = normalize(interest);
    if (!interestNorm) continue;

    if (termsMatch(interestNorm, categoryNorm)) {
      matchingInterests.push(interest);
      hits += 1;
      continue;
    }

    const tokens = tokenize(interestNorm);
    if (
      projectCorpus.includes(interestNorm) ||
      tokens.some((token) => projectCorpus.includes(token))
    ) {
      matchingInterests.push(interest);
      hits += 0.75;
    }
  }

  // Strong score if at least one interest aligns directly with category/project scope
  const score =
    matchingInterests.length === 0
      ? 20
      : Math.min(100, Math.round(55 + Math.min(hits, 2) * 22.5));

  const status = statusFromScore(score);
  const summary =
    matchingInterests.length > 0
      ? `Aligns with volunteer interest${matchingInterests.length > 1 ? 's' : ''}: ${matchingInterests.join(', ')}.`
      : `Listed interests do not directly overlap with "${project.category}".`;

  return {
    factor: makeFactor(
      'interests',
      'Interest Alignment',
      MATCHING_WEIGHTS.interests,
      score,
      status,
      summary
    ),
    matchingInterests,
  };
}

interface TimeCues {
  flexible: boolean;
  weekends: boolean;
  weekdays: boolean;
  evenings: boolean;
  mornings: boolean;
}

function extractTimeCues(text: string): TimeCues {
  const n = normalize(text);
  return {
    flexible: /\b(flexible|anytime|any time|full time|fulltime|varies)\b/.test(n),
    weekends: /\b(weekend|weekends|saturday|sunday|sat|sun)\b/.test(n),
    weekdays: /\b(weekday|weekdays|monday|tuesday|wednesday|thursday|friday|mon|tue|wed|thu|fri|daytime)\b/.test(n),
    evenings: /\b(evening|evenings|after work|night)\b/.test(n),
    mornings: /\b(morning|mornings|afternoon|afternoons)\b/.test(n),
  };
}

function evaluateAvailability(
  profile: MatchableProfile | null,
  project: MatchableProject
): MatchFactorDetail {
  const availabilityText = profile?.availability?.trim() ?? '';
  if (!availabilityText) {
    return makeFactor(
      'availability',
      'Availability Compatibility',
      MATCHING_WEIGHTS.availability,
      MISSING_DATA_NEUTRAL_SCORE,
      'UNAVAILABLE',
      'Volunteer availability is not provided yet. Neutral score applied.'
    );
  }

  const projectText = `${project.expectedDuration ?? ''} ${project.description} ${project.objectives}`;
  const volCues = extractTimeCues(availabilityText);
  const projCues = extractTimeCues(projectText);

  const projectHasSpecificWindow =
    projCues.weekends || projCues.weekdays || projCues.evenings || projCues.mornings;

  const volunteerHasSpecificWindow =
    volCues.weekends || volCues.weekdays || volCues.evenings || volCues.mornings;

  if (volCues.flexible && !volunteerHasSpecificWindow) {
    return makeFactor(
      'availability',
      'Availability Compatibility',
      MATCHING_WEIGHTS.availability,
      100,
      'MATCH',
      `Flexible availability ("${availabilityText}") fits the project schedule.`
    );
  }

  if (!projectHasSpecificWindow) {
    // No rigid time window stated by project — remote is easiest to schedule
    const score = project.participationType === ParticipationType.REMOTE ? 90 : 75;
    return makeFactor(
      'availability',
      'Availability Compatibility',
      MATCHING_WEIGHTS.availability,
      score,
      'MATCH',
      `Project does not specify a fixed day/time window; volunteer availability ("${availabilityText}") is treated as broadly compatible.`
    );
  }

  const overlaps: string[] = [];
  if (volCues.weekends && projCues.weekends) overlaps.push('weekends');
  if (volCues.weekdays && projCues.weekdays) overlaps.push('weekdays');
  if (volCues.evenings && projCues.evenings) overlaps.push('evenings');
  if (volCues.mornings && projCues.mornings) overlaps.push('daytime/mornings');

  if (overlaps.length > 0) {
    return makeFactor(
      'availability',
      'Availability Compatibility',
      MATCHING_WEIGHTS.availability,
      95,
      'MATCH',
      `Schedule overlaps on ${overlaps.join(', ')}.`
    );
  }

  if (!volunteerHasSpecificWindow) {
    return makeFactor(
      'availability',
      'Availability Compatibility',
      MATCHING_WEIGHTS.availability,
      MISSING_DATA_NEUTRAL_SCORE,
      'UNAVAILABLE',
      `Availability ("${availabilityText}") does not state specific days/times to compare against the project schedule.`
    );
  }

  return makeFactor(
    'availability',
    'Availability Compatibility',
    MATCHING_WEIGHTS.availability,
    30,
    'MISMATCH',
    `Volunteer availability ("${availabilityText}") may conflict with the time window mentioned in the project details.`
  );
}

function evaluateLocationAndParticipation(
  profile: MatchableProfile | null,
  project: MatchableProject
): MatchFactorDetail {
  if (!profile) {
    return makeFactor(
      'locationParticipation',
      'Location & Format Preference',
      MATCHING_WEIGHTS.locationParticipation,
      MISSING_DATA_NEUTRAL_SCORE,
      'UNAVAILABLE',
      'Profile location and participation preference are unavailable. Neutral score applied.'
    );
  }

  // Participation preference sub-score (50% of this factor)
  let participationScore: number;
  let participationUnavailable = false;
  let participationNote: string;

  if (!profile.preferredParticipationType) {
    participationScore = MISSING_DATA_NEUTRAL_SCORE;
    participationUnavailable = true;
    participationNote = 'No preferred participation format specified (neutral).';
  } else if (profile.preferredParticipationType === project.participationType) {
    participationScore = 100;
    participationNote = `Matches preferred format (${project.participationType.replace('_', '-').toLowerCase()}).`;
  } else if (
    profile.preferredParticipationType === ParticipationType.HYBRID ||
    project.participationType === ParticipationType.HYBRID
  ) {
    participationScore = 70;
    participationNote = 'Partial format overlap with hybrid volunteering.';
  } else {
    participationScore = 20;
    participationNote = `Differs from preferred format (${profile.preferredParticipationType.replace('_', '-').toLowerCase()}).`;
  }

  // Location sub-score (50% of this factor)
  const effectiveLocation = (profile.preferredLocation || profile.location || '').trim();
  let locationScore: number;
  let locationUnavailable = false;
  let locationNote: string;

  if (project.participationType === ParticipationType.REMOTE) {
    locationScore = 100;
    locationNote = 'Remote project can be joined from any UK location.';
  } else if (!effectiveLocation) {
    locationScore = MISSING_DATA_NEUTRAL_SCORE;
    locationUnavailable = true;
    locationNote = 'Location not specified (neutral).';
  } else if (termsMatch(effectiveLocation, project.location)) {
    locationScore = 100;
    locationNote = `Location aligns with ${project.location}.`;
  } else if (
    normalize(project.location).includes('uk') ||
    normalize(project.location).includes('remote') ||
    normalize(project.location).includes('nationwide')
  ) {
    locationScore = 80;
    locationNote = 'Project covers broad UK locations.';
  } else {
    locationScore = 25;
    locationNote = `Preferred location (${effectiveLocation}) differs from ${project.location}.`;
  }

  const combined = Math.round(participationScore * 0.5 + locationScore * 0.5);
  const status: MatchFactorStatus =
    participationUnavailable && locationUnavailable
      ? 'UNAVAILABLE'
      : statusFromScore(combined);

  return makeFactor(
    'locationParticipation',
    'Location & Format Preference',
    MATCHING_WEIGHTS.locationParticipation,
    combined,
    status,
    `${locationNote} ${participationNote}`
  );
}

function evaluateExperience(
  profile: MatchableProfile | null,
  project: MatchableProject
): MatchFactorDetail {
  const combinedExp = [
    profile?.relevantExperience ?? '',
    profile?.background ?? '',
    profile?.bio ?? '',
  ]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ');

  if (!combinedExp) {
    return makeFactor(
      'experience',
      'Experience Relevance',
      MATCHING_WEIGHTS.experience,
      MISSING_DATA_NEUTRAL_SCORE,
      'UNAVAILABLE',
      'No experience or background details provided yet. Neutral score applied.'
    );
  }

  const expNorm = normalize(combinedExp);
  const targetTokens = new Set([
    ...tokenize(project.category),
    ...tokenize(project.title),
    ...tokenize(project.objectives),
    ...project.requiredSkills.flatMap((skill) => tokenize(skill)),
  ]);

  if (targetTokens.size === 0) {
    return makeFactor(
      'experience',
      'Experience Relevance',
      MATCHING_WEIGHTS.experience,
      70,
      'MATCH',
      'Volunteer provided background experience for review.'
    );
  }

  const matchedKeywords = Array.from(targetTokens).filter((token) =>
    expNorm.includes(token)
  );

  // Give baseline credit for documenting experience, scaling up with relevant term matches
  const score =
    matchedKeywords.length === 0
      ? 45
      : Math.min(100, Math.round(55 + Math.min(matchedKeywords.length, 4) * 11.25));

  const status = statusFromScore(score);
  const summary =
    matchedKeywords.length > 0
      ? `Experience references relevant terms: ${matchedKeywords.slice(0, 4).join(', ')}.`
      : 'Background provided, though no direct keyword overlap with project objectives was found.';

  return makeFactor(
    'experience',
    'Experience Relevance',
    MATCHING_WEIGHTS.experience,
    score,
    status,
    summary
  );
}

/**
 * Computes a deterministic, transparent, weighted 0–100 compatibility score
 * between a volunteer profile (or null if not yet created) and a project.
 */
export function calculateVolunteerProjectMatch(
  profile: MatchableProfile | null,
  project: MatchableProject
): MatchBreakdown {
  const { factor: skillsFactor, matchingSkills, missingSkills } = evaluateSkills(
    profile,
    project
  );
  const { factor: interestsFactor, matchingInterests } = evaluateInterests(
    profile,
    project
  );
  const availabilityFactor = evaluateAvailability(profile, project);
  const locationFactor = evaluateLocationAndParticipation(profile, project);
  const experienceFactor = evaluateExperience(profile, project);

  const factors: MatchFactorDetail[] = [
    skillsFactor,
    interestsFactor,
    availabilityFactor,
    locationFactor,
    experienceFactor,
  ];

  const totalWeighted = factors.reduce((sum, f) => sum + f.weightedScore, 0);
  const compatibilityScore = Math.max(0, Math.min(100, Math.round(totalWeighted)));

  const profileComplete = Boolean(
    profile &&
      (profile.skills.length > 0 ||
        profile.interests.length > 0 ||
        profile.availability.trim().length > 0)
  );

  const parts: string[] = [];
  if (matchingSkills.length > 0) {
    parts.push(
      `matches ${matchingSkills.length}${project.requiredSkills.length > 0 ? `/${project.requiredSkills.length}` : ''} required skills`
    );
  }
  if (matchingInterests.length > 0) {
    parts.push(`aligns with ${matchingInterests.slice(0, 2).join(' & ')}`);
  }
  if (locationFactor.status === 'MATCH') {
    parts.push('fits location/format preference');
  }

  let summary: string;
  if (!profile) {
    summary =
      'Complete your volunteer profile to unlock more accurate compatibility scores. Missing fields currently receive a neutral baseline.';
  } else if (parts.length > 0) {
    summary = `Recommended because your profile ${parts.join(', ')}.`;
  } else {
    summary =
      'Based on available profile details; review the full breakdown to see where details are missing or differ.';
  }

  return {
    compatibilityScore,
    profileComplete,
    summary,
    matchingSkills,
    missingSkills,
    matchingInterests,
    factors,
  };
}
