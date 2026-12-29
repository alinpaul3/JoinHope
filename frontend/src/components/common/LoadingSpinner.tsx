import { Loader2 } from 'lucide-react';

export function LoadingSpinner({
  label = 'Loading...',
  fullScreen = false,
}: {
  label?: string;
  fullScreen?: boolean;
}) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 text-slate-600">
      <Loader2 className="h-8 w-8 animate-spin text-hope-700" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
        {content}
      </div>
    );
  }

  return <div className="py-12">{content}</div>;
}
