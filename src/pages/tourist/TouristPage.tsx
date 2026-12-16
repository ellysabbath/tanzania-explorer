import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Container from '../../components/Container';

interface TouristPageProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  children: ReactNode;
}

export default function TouristPage({
  title,
  description,
  icon: Icon = Compass,
  children,
}: TouristPageProps) {
  return (
    <Container className="py-6 sm:py-8">
      <div className="mb-5">
        <Link
          to="/dashboard/tourist"
          className="inline-flex items-center gap-1 text-xs sm:text-sm text-savanna-700 hover:underline mb-2"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <Icon className="text-savanna-600" size={28} />
          {title}
        </h1>
        {description && (
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            {description}
          </p>
        )}
      </div>
      {children}
    </Container>
  );
}