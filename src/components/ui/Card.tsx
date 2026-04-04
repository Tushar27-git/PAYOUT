'use client';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`card ${className}`}>
      {children}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  color?: 'red' | 'blue' | 'green';
}

export function StatCard({ title, value, icon, trend, color = 'red' }: StatCardProps) {
  const colorClasses = {
    red: 'from-primary-red to-primary-red-light',
    blue: 'from-secondary-blue to-secondary-blue-light',
    green: 'from-green-500 to-green-400',
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-400 text-sm">{title}</p>
        <span className="text-3xl">{icon}</span>
      </div>
      <p className="text-3xl font-display font-bold text-white mb-2">
        {value}
      </p>
      {trend && (
        <p className={`text-sm bg-gradient-to-r ${colorClasses[color]} bg-clip-text text-transparent`}>
          {trend}
        </p>
      )}
    </div>
  );
}
