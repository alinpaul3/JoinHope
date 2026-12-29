import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ProjectForm } from '../../components/projects/ProjectForm';
import { extractApiErrorMessage } from '../../services/api';
import {
  getAdminProjectById,
  updateAdminProject,
} from '../../services/project.service';
import type { Project, ProjectInput } from '../../types';

export function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError('Invalid project identifier.');
        setLoading(false);
        return;
      }

      try {
        const result = await getAdminProjectById(id);
        if (active) setProject(result);
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load project details.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload: ProjectInput) => {
    if (!id) return;
    try {
      const updated = await updateAdminProject(id, payload);
      navigate(`/admin/projects/${updated.id}`, { replace: true });
    } catch (err) {
      throw new Error(extractApiErrorMessage(err, 'Unable to update project.'));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project for editing..." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to={id ? `/admin/projects/${id}` : '/admin/projects'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Project
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Edit Project</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update project information, required skills, deadlines, or status.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {project && (
        <ProjectForm
          initialProject={project}
          submitLabel="Save Changes"
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/admin/projects/${project.id}`)}
        />
      )}
    </div>
  );
}
