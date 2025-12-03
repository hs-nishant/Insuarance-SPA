import { getClaims } from '@/lib/db';
import ClaimsDashboard from './claims-dashboard';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const claims = await getClaims();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-3">
            Insurance Claims Dashboard
          </h1>
          <p className="text-slate-600 text-sm sm:text-base font-medium">
            Review and manage policy claims with precision
          </p>
        </div>

        <ClaimsDashboard initialClaims={claims} />
      </div>
    </div>
  );
}
