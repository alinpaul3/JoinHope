import { useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Search, ShieldCheck, XCircle } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { extractApiErrorMessage } from '../../services/api';
import { verifyCertificateByCode } from '../../services/certificate.service';
import type { PublicCertificateVerification } from '../../types';

export function VerifyCertificatePage() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const [code, setCode] = useState(routeCode ?? '');
  const [result, setResult] = useState<PublicCertificateVerification | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runVerification = async (targetCode: string) => {
    const cleaned = targetCode.trim();
    if (!cleaned) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await verifyCertificateByCode(cleaned);
      setResult(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to verify certificate ID.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (routeCode) {
      setCode(routeCode);
      void runVerification(routeCode);
    }
  }, [routeCode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runVerification(code);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-hope-50 text-hope-700">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Verify a Volunteer Certificate
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter the unique Hope Foundation (UK) certificate ID printed at the bottom
          of the PDF certificate to check its authenticity.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-padded mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Certificate ID"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. JH-2026-A1B2C3D4"
          />
        </div>
        <Button type="submit" isLoading={loading}>
          <Search className="h-4 w-4" aria-hidden="true" />
          Verify
        </Button>
      </form>

      {error && (
        <Alert variant="error" className="mt-6">
          {error}
        </Alert>
      )}

      {result && !result.found && (
        <Alert variant="warning" title="Certificate Not Found" className="mt-6">
          No certificate matches <strong>{code.trim().toUpperCase()}</strong>. Please
          check the certificate ID for typos.
        </Alert>
      )}

      {result?.found && result.certificate && (
        <div
          className={`card-padded mt-6 space-y-4 border-2 ${
            result.certificate.status === 'VALID'
              ? 'border-emerald-300 bg-emerald-50/40'
              : 'border-rose-300 bg-rose-50/40'
          }`}
        >
          <div className="flex items-center gap-3">
            {result.certificate.status === 'VALID' ? (
              <CheckCircle2 className="h-8 w-8 text-emerald-600" aria-hidden="true" />
            ) : (
              <XCircle className="h-8 w-8 text-rose-600" aria-hidden="true" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {result.certificate.status === 'VALID'
                    ? 'Valid Certificate'
                    : 'Certificate Revoked'}
                </h2>
                <Badge
                  tone={result.certificate.status === 'VALID' ? 'emerald' : 'rose'}
                >
                  {result.certificate.status}
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                ID: <strong>{result.certificate.certificateCode}</strong>
              </p>
            </div>
          </div>

          <dl className="grid gap-4 border-t border-slate-200/80 pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Volunteer Name</dt>
              <dd className="font-semibold text-slate-900">
                {result.certificate.volunteerName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Project Title</dt>
              <dd className="font-semibold text-slate-900">
                {result.certificate.projectTitle}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Issue Date</dt>
              <dd className="font-medium text-slate-800">
                {new Date(result.certificate.issuedAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </dd>
            </div>
            {result.certificate.status === 'REVOKED' && result.certificate.revokedAt && (
              <div>
                <dt className="text-xs text-rose-600">Revoked On</dt>
                <dd className="font-medium text-rose-800">
                  {new Date(result.certificate.revokedAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
