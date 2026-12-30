import crypto from 'crypto';
import { CertificateStatus, Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { generateCertificatePdfBuffer } from '../utils/pdfCertificate';
import {
  IssueCertificateInput,
  RevokeCertificateInput,
} from '../validators/certificate.validator';

const certificateSelect = {
  id: true,
  certificateCode: true,
  volunteerId: true,
  projectId: true,
  volunteerName: true,
  projectTitle: true,
  contributionSummary: true,
  projectCompletionDate: true,
  issuedAt: true,
  signatoryName: true,
  status: true,
  revokedAt: true,
  revokeReason: true,
  createdAt: true,
  project: {
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
    },
  },
  volunteer: {
    select: {
      id: true,
      email: true,
    },
  },
  issuer: {
    select: {
      id: true,
      email: true,
    },
  },
  revoker: {
    select: {
      id: true,
      email: true,
    },
  },
} as const;

function generateCertificateCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `JH-${year}-${suffix}`;
}

export async function getAdminCertificatesOverview(projectId?: string) {
  const [completedProjects, issuedCertificates, eligibleAssignments] =
    await Promise.all([
      prisma.project.findMany({
        where: { status: ProjectStatus.COMPLETED },
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          category: true,
          completionRecord: {
            select: { completionDate: true },
          },
        },
      }),
      prisma.volunteerCertificate.findMany({
        where: projectId ? { projectId } : {},
        select: certificateSelect,
        orderBy: [{ issuedAt: 'desc' }],
      }),
      prisma.projectAssignment.findMany({
        where: {
          ...(projectId ? { projectId } : {}),
          project: { status: ProjectStatus.COMPLETED },
        },
        orderBy: [{ assignedAt: 'desc' }],
        select: {
          id: true,
          volunteerId: true,
          projectId: true,
          volunteer: {
            select: {
              id: true,
              email: true,
              volunteerProfile: { select: { fullName: true } },
            },
          },
          project: {
            select: {
              id: true,
              title: true,
              category: true,
              completionRecord: { select: { completionDate: true } },
            },
          },
        },
      }),
    ]);

  const issuedKeySet = new Set(
    issuedCertificates.map((c) => `${c.volunteerId}:${c.projectId}`)
  );

  const eligibleUnissued = eligibleAssignments
    .filter((a) => !issuedKeySet.has(`${a.volunteerId}:${a.projectId}`))
    .map((a) => ({
      assignmentId: a.id,
      volunteerId: a.volunteerId,
      volunteerName: a.volunteer.volunteerProfile?.fullName || a.volunteer.email,
      volunteerEmail: a.volunteer.email,
      projectId: a.projectId,
      projectTitle: a.project.title,
      projectCategory: a.project.category,
      completionDate: a.project.completionRecord?.completionDate ?? null,
    }));

  return {
    completedProjects,
    eligibleUnissued,
    certificates: issuedCertificates,
  };
}

export async function issueCertificate(
  adminId: string,
  input: IssueCertificateInput
) {
  const [project, assignment, volunteer] = await Promise.all([
    prisma.project.findUnique({
      where: { id: input.projectId },
      select: {
        id: true,
        title: true,
        status: true,
        completionRecord: { select: { completionDate: true } },
      },
    }),
    prisma.projectAssignment.findUnique({
      where: {
        volunteerId_projectId: {
          volunteerId: input.volunteerId,
          projectId: input.projectId,
        },
      },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { id: input.volunteerId },
      select: {
        id: true,
        email: true,
        volunteerProfile: { select: { fullName: true } },
      },
    }),
  ]);

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  if (project.status !== ProjectStatus.COMPLETED) {
    throw new ApiError(
      400,
      'Certificates can only be issued for formally completed projects.',
      'PROJECT_NOT_COMPLETED'
    );
  }

  if (!assignment || !volunteer) {
    throw new ApiError(
      400,
      'Volunteer must have a valid participation assignment record for this project.',
      'NOT_PROJECT_PARTICIPANT'
    );
  }

  try {
    return await prisma.volunteerCertificate.create({
      data: {
        certificateCode: generateCertificateCode(),
        volunteerId: input.volunteerId,
        projectId: input.projectId,
        volunteerName: volunteer.volunteerProfile?.fullName || volunteer.email,
        projectTitle: project.title,
        contributionSummary: input.contributionSummary,
        projectCompletionDate: project.completionRecord?.completionDate ?? new Date(),
        issuedBy: adminId,
        signatoryName: input.signatoryName,
        status: CertificateStatus.VALID,
      },
      select: certificateSelect,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'A certificate has already been issued for this volunteer on this project.',
        'DUPLICATE_CERTIFICATE'
      );
    }
    throw error;
  }
}

export async function revokeCertificate(
  adminId: string,
  certificateId: string,
  input: RevokeCertificateInput
) {
  const existing = await prisma.volunteerCertificate.findUnique({
    where: { id: certificateId },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Certificate not found.', 'CERTIFICATE_NOT_FOUND');
  }

  if (existing.status === CertificateStatus.REVOKED) {
    throw new ApiError(
      409,
      'This certificate has already been revoked.',
      'CERTIFICATE_ALREADY_REVOKED'
    );
  }

  return prisma.volunteerCertificate.update({
    where: { id: certificateId },
    data: {
      status: CertificateStatus.REVOKED,
      revokedAt: new Date(),
      revokedBy: adminId,
      revokeReason: input.revokeReason ?? null,
    },
    select: certificateSelect,
  });
}

export async function listMyCertificates(volunteerId: string) {
  return prisma.volunteerCertificate.findMany({
    where: { volunteerId },
    select: certificateSelect,
    orderBy: [{ issuedAt: 'desc' }],
  });
}

export async function getCertificatePdfForDownload(
  certificateId: string,
  requester: { id: string; role: 'ADMIN' | 'VOLUNTEER' }
) {
  const cert = await prisma.volunteerCertificate.findUnique({
    where: { id: certificateId },
    select: {
      id: true,
      volunteerId: true,
      certificateCode: true,
      volunteerName: true,
      projectTitle: true,
      contributionSummary: true,
      projectCompletionDate: true,
      issuedAt: true,
      signatoryName: true,
      status: true,
      revokeReason: true,
    },
  });

  if (!cert) {
    throw new ApiError(404, 'Certificate not found.', 'CERTIFICATE_NOT_FOUND');
  }

  if (requester.role !== 'ADMIN' && cert.volunteerId !== requester.id) {
    throw new ApiError(
      403,
      'You do not have permission to download this certificate.',
      'FORBIDDEN_CERTIFICATE'
    );
  }

  const buffer = generateCertificatePdfBuffer({
    certificateCode: cert.certificateCode,
    volunteerName: cert.volunteerName,
    projectTitle: cert.projectTitle,
    contributionSummary: cert.contributionSummary,
    projectCompletionDate: cert.projectCompletionDate,
    issuedAt: cert.issuedAt,
    signatoryName: cert.signatoryName,
    status: cert.status,
    revokeReason: cert.revokeReason,
  });

  return {
    filename: `JoinHope-Certificate-${cert.certificateCode}.pdf`,
    buffer,
  };
}

/**
 * Public certificate authenticity verification — intentionally exposes ONLY
 * the minimal non-sensitive fields required to confirm validity.
 */
export async function verifyCertificatePublic(certificateCode: string) {
  const cert = await prisma.volunteerCertificate.findUnique({
    where: { certificateCode: certificateCode.trim().toUpperCase() },
    select: {
      certificateCode: true,
      volunteerName: true,
      projectTitle: true,
      issuedAt: true,
      status: true,
      revokedAt: true,
    },
  });

  if (!cert) {
    return {
      found: false,
      certificate: null,
    };
  }

  return {
    found: true,
    certificate: cert,
  };
}
