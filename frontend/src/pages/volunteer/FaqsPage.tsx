import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Search } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchPublishedFaqs } from '../../services/faq.service';
import type { FaqRecord } from '../../types';

export function FaqsPage() {
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPublishedFaqs({ search, category });
      setFaqs(result.faqs);
      setCategories(result.categories);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load FAQs.'));
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFaqs();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadFaqs]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          Knowledge Base
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Official guidance published by Hope Foundation (UK). These entries also
          power the JoinHope Virtual Assistant.
        </p>
      </div>

      <div className="card p-4 grid gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions or answers..."
            aria-label="Search FAQs"
            className="block w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter FAQs by category"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <LoadingSpinner label="Loading FAQs..." />
      ) : faqs.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No published FAQs found"
          description={
            search || category
              ? 'Try clearing your search or choosing a different category.'
              : 'Hope Foundation has not published any FAQ entries yet. Ask the JoinHope Assistant in the bottom-right corner!'
          }
        />
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <article key={faq.id} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/70"
                  aria-expanded={isOpen}
                >
                  <div className="space-y-1">
                    <Badge tone="teal">{faq.category}</Badge>
                    <h2 className="text-base font-semibold text-slate-900">
                      {faq.question}
                    </h2>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {faq.answer}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
