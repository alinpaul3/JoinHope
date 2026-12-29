import { ParticipationType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { UpsertVolunteerProfileInput } from '../validators/volunteer.validator';

const profileSelect = {
  id: true,
  userId: true,
  fullName: true,
  phone: true,
  location: true,
  preferredLocation: true,
  preferredParticipationType: true,
  skills: true,
  interests: true,
  relevantExperience: true,
  background: true,
  availability: true,
  bio: true,
  profileImage: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      email: true,
    },
  },
} as const;

function mapProfileResponse(record: {
  id: string;
  userId: string;
  fullName: string;
  phone: string | null;
  location: string;
  preferredLocation: string | null;
  preferredParticipationType: ParticipationType | null;
  skills: string[];
  interests: string[];
  relevantExperience: string | null;
  background: string | null;
  availability: string;
  bio: string | null;
  profileImage: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: { email: string };
}) {
  return {
    id: record.id,
    userId: record.userId,
    email: record.user.email,
    fullName: record.fullName,
    phone: record.phone,
    location: record.location,
    preferredLocation: record.preferredLocation,
    preferredParticipationType: record.preferredParticipationType,
    skills: record.skills,
    interests: record.interests,
    relevantExperience: record.relevantExperience,
    background: record.background,
    availability: record.availability,
    bio: record.bio,
    profileImage: record.profileImage,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function getVolunteerProfileByUserId(userId: string) {
  const profile = await prisma.volunteerProfile.findUnique({
    where: { userId },
    select: profileSelect,
  });

  return profile ? mapProfileResponse(profile) : null;
}

export async function upsertVolunteerProfile(
  userId: string,
  input: UpsertVolunteerProfileInput
) {
  const data = {
    fullName: input.fullName,
    phone: input.phone ?? null,
    location: input.location,
    preferredLocation: input.preferredLocation ?? null,
    preferredParticipationType: input.preferredParticipationType ?? null,
    skills: input.skills,
    interests: input.interests,
    relevantExperience: input.relevantExperience ?? null,
    background: input.background ?? null,
    availability: input.availability,
    bio: input.bio ?? null,
    profileImage: input.profileImage ?? null,
  };

  const profile = await prisma.volunteerProfile.upsert({
    where: { userId },
    create: {
      userId,
      ...data,
    },
    update: data,
    select: profileSelect,
  });

  return mapProfileResponse(profile);
}
