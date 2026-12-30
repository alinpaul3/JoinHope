import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Edit3, HelpCircle, Search, Trash2 } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Textarea } from '../../components/common/Textarea';
import { extractApiErrorMessage } from '../../services/api';
import {
  createAdminFaq,
  deleteAdminFaq,
  fetchAdminFaqs,
  updateAdminFaq,
} from '../../services/faq.service';
import type { FaqRecord } from '../../types';

const SUGGESTED_CATEGORIES = [
  'Registration and Login',
  'Volunteer Profiles',
  'Project Discovery',
  'Applications',
  'Volunteer Matching',
  'Team Allocation',
  'Project Participation',
  'Notifications',
  'Contributions',
  'Project Completion',
];

export function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [search, setSearch] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState(SUGGESTED_CATEGORIES[0]);
  const [isPublished, setIsPublished] = useState(true);
  const [editing, setEditing] = useState<FaqRecord | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAdminFaqs({ search });
      setFaqs(result.faqs);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load FAQs.'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFaqs();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadFaqs]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      if (editing) {
        await updateAdminFaq(editing.id, {
          question: question.trim(),
          answer: answer.trim(),
          category: category.trim(),
          isPublished,
        });
        setFeedback('FAQ updated.');
        setEditing(null);
      } else {
        await createAdminFaq({
          question: question.trim(),
          answer: answer.trim(),
          category: category.trim(),
          isPublished,
        });
        setFeedback('FAQ entry created.');
      }
      setQuestion('');
      setAnswer('');
      setIsPublished(true);
      await loadFaqs();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to save FAQ entry.'));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (faq: FaqRecord) => {
    setError(null);
    try {
      await updateAdminFaq(faq.id, { isPublished: !faq.isPublished });
      await loadFaqs();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to update FAQ visibility.'));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this FAQ entry permanently?')) return;
    setError(null);
    try {
      await deleteAdminFaq(id);
      setFeedback('FAQ deleted.');
      await loadFaqs();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to delete FAQ entry.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          Chatbot Knowledge Base
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          FAQ Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Published FAQs are displayed to volunteers and retrieved by the JoinHope
          Virtual Assistant. Unpublished entries are hidden from both.
        </p>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} className="card-padded space-y-4 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            {editing ? 'Edit FAQ Entry' : 'Add FAQ Entry'}
          </h2>
          <div>
            <label htmlFor="faq-cat" className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <input
              id="faq-cat"
              list="faq-categories"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
            <datalist id="faq-categories">
              {SUGGESTED_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <Input
            label="Question"
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. How do I withdraw a pending application?"
          />
          <Textarea
            label="Answer"
            required
            rows={5}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Provide clear, official Hope Foundation guidance."
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-hope-700 focus:ring-hope-600"
            />
            Publish immediately (visible to volunteers &amp; AI Assistant)
          </label>
          <div className="flex gap-2">
            <Button type="submit" isLoading={saving}>
              {editing ? 'Save Changes' : 'Create FAQ'}
            </Button>
            {editing && (
              <Button
                variant="ghost"
                onClick={() => {
                  setEditing(null);
                  setQuestion('');
                  setAnswer('');
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQs..."
              aria-label="Search admin FAQs"
              className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
          </div>

          {loading ? (
            <LoadingSpinner label="Loading FAQs..." />
          ) : faqs.length === 0 ? (
            <EmptyState
              icon={HelpCircle}
              title="No FAQ entries yet"
              description="Add common volunteer questions on the left to build the official JoinHope knowledge base."
            />
          ) : (
            <div className="space-y-3">
              {faqs.map((faq) => (
                <article key={faq.id} className="card-padded space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="teal">{faq.category}</Badge>
                        <Badge tone={faq.isPublished ? 'emerald' : 'slate'}>
                          {faq.isPublished ? 'Published' : 'Unpublished'}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-slate-900">
                        {faq.question}
                      </h3>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleTogglePublish(faq)}
                      >
                        {faq.isPublished ? 'Unpublish' : 'Publish'}
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(faq);
                          setQuestion(faq.question);
                          setAnswer(faq.answer);
                          setCategory(faq.category);
                          setIsPublished(faq.isPublished);
                        }}
                        aria-label="Edit FAQ"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(faq.id)}
                        aria-label="Delete FAQ"
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-sm text-slate-600">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
