import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Award, Ban, Download, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Textarea } from '../../components/common/Textarea';
import { extractApiErrorMessage } from '../../services/api';
import {
  downloadCertificateFile,
  fetchAdminCertificates,
  issueAdminCertificate,
  revokeAdminCertificate,
} from '../../services/certificate.service';
import type {
  EligibleUnissuedCertificateItem,
  VolunteerCertificateRecord,
} from '../../types';

export function AdminCertificatesPage() {
  const [eligible, setEligible] = useState<EligibleUnissuedCertificateItem[]>([]);
  const [certificates, setCertificates] = useState<VolunteerCertificateRecord[]>([]);
  const [selectedTarget, setSelectedTarget] =
    useState<EligibleUnissuedCertificateItem | null>(null);
  const [contributionSummary, setContributionSummary] = useState('');
  const [signatoryName, setSignatoryName] = useState(
    'Hope Foundation (UK) Programme Director'
  );

  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminCertificates();
      setEligible(data.eligibleUnissued);
      setCertificates(data.certificates);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load certificates.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleIssue = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTarget) return;
    setBusyKey('issue');
    setError(null);
    setFeedback(null);
    try {
      const issued = await issueAdminCertificate({
        projectId: selectedTarget.projectId,
        volunteerId: selectedTarget.volunteerId,
        contributionSummary: contributionSummary.trim(),
        signatoryName: signatoryName.trim(),
      });
      setFeedback(
        `Certificate ${issued.certificateCode} issued to ${issued.volunteerName}.`
      );
      setSelectedTarget(null);
      setContributionSummary('');
      await load();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to issue certificate.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleRevoke = async (cert: VolunteerCertificateRecord) => {
    const reason = window.prompt(
      `Revoke certificate ${cert.certificateCode}? Optionally enter a reason:`
    );
    if (reason === null) return;

    setBusyKey(`revoke-${cert.id}`);
    setError(null);
    setFeedback(null);
    try {
      await revokeAdminCertificate(cert.id, reason);
      setFeedback(`Certificate ${cert.certificateCode} has been revoked.`);
      await load();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to revoke certificate.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownload = async (cert: VolunteerCertificateRecord) => {
    setBusyKey(`dl-${cert.id}`);
    setError(null);
    try {
      await downloadCertificateFile(cert.id, cert.certificateCode);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to download PDF.'));
    } finally {
      setBusyKey(null);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading certificate management..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <Award className="h-4 w-4" aria-hidden="true" />
            PDF Recognition &amp; Verification
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Certificate Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explicitly issue downloadable PDF certificates for volunteers who
            participated in formally completed projects.
          </p>
        </div>
        <Link to="/verify-certificate">
          <Button variant="outline">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Public Verify Page
          </Button>
        </Link>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {/* Issue Form Modal/Card */}
      {selectedTarget && (
        <form onSubmit={handleIssue} className="card-padded space-y-4 border-hope-300">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Issue Certificate — {selectedTarget.volunteerName}
            </h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedTarget(null)}
            >
              Cancel
            </Button>
          </div>
          <p className="text-sm text-slate-600">
            Project: <strong>{selectedTarget.projectTitle}</strong> (
            {selectedTarget.projectCategory})
          </p>
          <Textarea
            label="Contribution / participation summary"
            required
            rows={3}
            value={contributionSummary}
            onChange={(e) => setContributionSummary(e.target.value)}
            placeholder="Describe the volunteer's valued contribution printed on the certificate."
          />
          <Input
            label="Authorized signatory name"
            required
            value={signatoryName}
            onChange={(e) => setSignatoryName(e.target.value)}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={busyKey === 'issue'}>
              Approve &amp; Issue Certificate
            </Button>
          </div>
        </form>
      )}

      {/* Eligible volunteers */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Eligible Participants Awaiting Certificate ({eligible.length})
        </h2>
        {eligible.length === 0 ? (
          <div className="card-padded text-sm text-slate-600">
            No unissued eligible participants. Formally close a project with assigned
            volunteers to make them eligible for certificate issuance.
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Volunteer</th>
                    <th className="px-5 py-3">Completed Project</th>
                    <th className="px-5 py-3">Completed On</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {eligible.map((item) => (
                    <tr key={item.assignmentId}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {item.volunteerName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.volunteerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">
                          {item.projectTitle}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.projectCategory}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {item.completionDate
                          ? new Date(item.completionDate).toLocaleDateString('en-GB')
                          : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedTarget(item);
                            setContributionSummary(
                              `Contributed actively to the successful delivery of ${item.projectTitle} for Hope Foundation (UK).`
                            );
                          }}
                        >
                          Issue Certificate
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Issued Certificates */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Issued Certificates ({certificates.length})
        </h2>
        {certificates.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No certificates issued yet"
            description="Issued certificates remain permanently recorded here even if revoked."
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Certificate ID</th>
                    <th className="px-5 py-3">Volunteer</th>
                    <th className="px-5 py-3">Project</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Issued</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {certificates.map((cert) => (
                    <tr key={cert.id}>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-hope-800">
                        {cert.certificateCode}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {cert.volunteerName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {cert.projectTitle}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={cert.status === 'VALID' ? 'emerald' : 'rose'}>
                          {cert.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {new Date(cert.issuedAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            isLoading={busyKey === `dl-${cert.id}`}
                            onClick={() => handleDownload(cert)}
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            PDF
                          </Button>
                          {cert.status === 'VALID' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-rose-700 hover:bg-rose-50"
                              isLoading={busyKey === `revoke-${cert.id}`}
                              onClick={() => handleRevoke(cert)}
                            >
                              <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                              Revoke
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
