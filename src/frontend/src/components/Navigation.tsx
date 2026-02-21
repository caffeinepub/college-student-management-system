import { Link, useRouterState } from '@tanstack/react-router';
import { Users, UserPlus, ClipboardCheck, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Navigation() {
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const navItems = [
    {
      section: 'Student Management',
      items: [
        { path: '/students', label: 'Student Directory', icon: Users },
        { path: '/students/register', label: 'Register Student', icon: UserPlus },
      ],
    },
    {
      section: 'Attendance Tracking',
      items: [
        { path: '/attendance/mark', label: 'Mark Attendance', icon: ClipboardCheck },
        { path: '/attendance/report', label: 'Attendance Reports', icon: BarChart3 },
      ],
    },
  ];

  return (
    <nav className="bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap gap-8 py-4">
          {navItems.map((section) => (
            <div key={section.section} className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {section.section}
              </span>
              <div className="flex gap-2">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-terracotta text-white'
                          : 'text-foreground hover:bg-sage/20 hover:text-foreground'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
}
