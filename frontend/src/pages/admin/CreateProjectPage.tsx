import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ProjectForm } from '../../components/projects/ProjectForm';
import { extractApiErrorMessage } from '../../services/api';
import { createAdminProject } from '../../services/project.service';
import type { ProjectInput } from '../../types';

export function CreateProjectPage() {
  const navigate = useNavigate();

  const handleSubmit = async (payload: ProjectInput) => {
    try {
      const created = await createAdminProject(payload);
      navigate(`/admin/projects/${created.id}`, { replace: true });
    } catch (err) {
      throw new Error(extractApiErrorMessage(err, 'Unable to create project.'));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Create Volunteering Project
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Save as Draft while preparing details or set status to Open to publish it.
        </p>
      </div>

      <ProjectForm
        submitLabel="Create Project"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/admin/projects')}
      />
    </div>
  );
}
