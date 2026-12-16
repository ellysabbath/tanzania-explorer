import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle } from 'lucide-react';
import { useHost } from '../../context/HostContext';
import Container from '../../components/Container';

interface HostPageProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  children: ReactNode;
}

export default function HostPage({
  title,
  description,
  icon: Icon = Building2,
  children,
}: HostPageProps) {
  const { profile } = useHost();

  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs sm:text-sm text-savanna-700 hover:underline mb-2"
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
              <Icon className="text-savanna-600" size={28} />
              {title}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              {description || profile.businessName}
            </p>
          </div>
          {profile.verified && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold self-start sm:self-auto">
              <CheckCircle size={14} /> Verified Host
            </span>
          )}
        </div>
      </div>

      {children}
    </Container>
  );
}