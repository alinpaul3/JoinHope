import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, ShieldCheck } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import {
  downloadCertificateFile,
  fetchMyCertificates,
} from '../../services/certificate.service';
import type { VolunteerCertificateRecord } from '../../types';

export function MyCertificatesPage() {
  const [certificates, setCertificates] = useState<VolunteerCertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const list = await fetchMyCertificates();
        if (active) setCertificates(list);
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load certificates.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleDownload = async (cert: VolunteerCertificateRecord) => {
    setDownloadingId(cert.id);
    setError(null);
    try {
      await downloadCertificateFile(cert.id, cert.certificateCode);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to download PDF certificate.'));
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your certificates..." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <Award className="h-4 w-4" aria-hidden="true" />
            Recognition
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Certificates
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Download verifiable Hope Foundation (UK) PDF certificates issued for
            completed projects.
          </p>
        </div>
        <Link to="/verify-certificate">
          <Button variant="outline">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Verify a Certificate
          </Button>
        </Link>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates issued yet"
          description="Certificates are issued by Hope Foundation administrators after a project is formally completed."
        />
      ) : (
        <div className="space-y-4">
          {certificates.map((cert) => (
            <article key={cert.id} className="card-padded space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={cert.status === 'VALID' ? 'emerald' : 'rose'}>
                      {cert.status}
                    </Badge>
                    <span className="font-mono text-xs text-slate-500">
                      {cert.certificateCode}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {cert.projectTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Issued {new Date(cert.issuedAt).toLocaleDateString('en-GB')} ·
                    Signed by {cert.signatoryName}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link to={`/verify-certificate/${cert.certificateCode}`}>
                    <Button size="sm" variant="outline">
                      Verify
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    isLoading={downloadingId === cert.id}
                    onClick={() => handleDownload(cert)}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PDF
                  </Button>
                </div>
              </div>

              <p className="text-sm text-slate-700">{cert.contributionSummary}</p>

              {cert.status === 'REVOKED' && (
                <Alert variant="error" title="This certificate has been revoked">
                  {cert.revokeReason || 'Revoked by Hope Foundation administrator.'}
                </Alert>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
