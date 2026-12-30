import { Request, Response } from 'express';
import {
  getAdminCertificatesOverview,
  getCertificatePdfForDownload,
  issueCertificate,
  listMyCertificates,
  revokeCertificate,
  verifyCertificatePublic,
} from '../services/certificate.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  IssueCertificateInput,
  RevokeCertificateInput,
} from '../validators/certificate.validator';

export const getAdminCertificates = asyncHandler(async (req: Request, res: Response) => {
  const projectId = (req.query as { projectId?: string }).projectId;
  const data = await getAdminCertificatesOverview(projectId);
  res.status(200).json({ success: true, data });
});

export const postIssueCertificate = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const certificate = await issueCertificate(
    req.user.id,
    req.body as IssueCertificateInput
  );
  res.status(201).json({
    success: true,
    data: { certificate },
    message: 'Volunteer certificate issued successfully.',
  });
});

export const patchRevokeCertificate = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const certificate = await revokeCertificate(
    req.user.id,
    req.params.id,
    req.body as RevokeCertificateInput
  );
  res.status(200).json({
    success: true,
    data: { certificate },
    message: 'Certificate revoked. The revocation record is preserved.',
  });
});

export const getMyCertificates = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const certificates = await listMyCertificates(req.user.id);
  res.status(200).json({ success: true, data: { certificates } });
});

export const downloadCertificatePdf = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const { filename, buffer } = await getCertificatePdfForDownload(req.params.id, {
    id: req.user.id,
    role: req.user.role,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', String(buffer.length));
  res.status(200).send(buffer);
});

export const getPublicVerifyCertificate = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await verifyCertificatePublic(req.params.certificateCode);
    res.status(200).json({
      success: true,
      data: result,
    });
  }
);
