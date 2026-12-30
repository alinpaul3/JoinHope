import { api } from './api';
import type {
  ApiSuccessResponse,
  EligibleUnissuedCertificateItem,
  PublicCertificateVerification,
  VolunteerCertificateRecord,
} from '../types';

export async function fetchMyCertificates(): Promise<VolunteerCertificateRecord[]> {
  const response = await api.get<
    ApiSuccessResponse<{ certificates: VolunteerCertificateRecord[] }>
  >('/certificates/me');
  return response.data.data.certificates;
}

export async function fetchAdminCertificates(projectId?: string): Promise<{
  completedProjects: Array<{
    id: string;
    title: string;
    category: string;
    completionRecord: { completionDate: string } | null;
  }>;
  eligibleUnissued: EligibleUnissuedCertificateItem[];
  certificates: VolunteerCertificateRecord[];
}> {
  const response = await api.get<
    ApiSuccessResponse<{
      completedProjects: Array<{
        id: string;
        title: string;
        category: string;
        completionRecord: { completionDate: string } | null;
      }>;
      eligibleUnissued: EligibleUnissuedCertificateItem[];
      certificates: VolunteerCertificateRecord[];
    }>
  >('/admin/certificates', { params: projectId ? { projectId } : {} });
  return response.data.data;
}

export async function issueAdminCertificate(payload: {
  projectId: string;
  volunteerId: string;
  contributionSummary: string;
  signatoryName: string;
}): Promise<VolunteerCertificateRecord> {
  const response = await api.post<
    ApiSuccessResponse<{ certificate: VolunteerCertificateRecord }>
  >('/admin/certificates', payload);
  return response.data.data.certificate;
}

export async function revokeAdminCertificate(
  id: string,
  revokeReason?: string
): Promise<VolunteerCertificateRecord> {
  const response = await api.patch<
    ApiSuccessResponse<{ certificate: VolunteerCertificateRecord }>
  >(`/admin/certificates/${id}/revoke`, {
    revokeReason: revokeReason?.trim() || null,
  });
  return response.data.data.certificate;
}

export async function downloadCertificateFile(
  id: string,
  certificateCode: string
): Promise<void> {
  const response = await api.get<Blob>(`/certificates/${id}/download`, {
    responseType: 'blob',
  });
  const blobUrl = URL.createObjectURL(response.data);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = `JoinHope-Certificate-${certificateCode}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);
}

export async function verifyCertificateByCode(
  certificateCode: string
): Promise<PublicCertificateVerification> {
  const response = await api.get<
    ApiSuccessResponse<PublicCertificateVerification>
  >(`/certificates/verify/${encodeURIComponent(certificateCode.trim())}`);
  return response.data.data;
}
