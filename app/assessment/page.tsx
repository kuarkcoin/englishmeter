import React, { Suspense } from 'react';
import AssessmentRunner from '@/components/assessment/AssessmentRunner';

export default function AssessmentPage() {
  return (
    <Suspense
      fallback={
        <div className="em-page flex min-h-screen items-center justify-center p-6">
          <div className="text-sm font-semibold text-slate-500">Loading assessment…</div>
        </div>
      }
    >
      <AssessmentRunner />
    </Suspense>
  );
}
