import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useGetCallerUserProfile';
import Layout from './components/Layout';
import ProfileSetupModal from './components/ProfileSetupModal';
import StudentDirectoryPage from './pages/StudentDirectoryPage';
import RegisterStudentPage from './pages/RegisterStudentPage';
import AttendanceMarkingPage from './pages/AttendanceMarkingPage';
import AttendanceReportPage from './pages/AttendanceReportPage';
import { Loader2 } from 'lucide-react';

function RootComponent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-terracotta/10 via-background to-sage/10">
        <div className="text-center max-w-md px-6">
          <img src="/assets/generated/diploma-icon.dim_128x128.png" alt="Diploma" className="w-24 h-24 mx-auto mb-6" />
          <h1 className="text-4xl font-bold mb-4 text-foreground">Student Portal</h1>
          <p className="text-muted-foreground mb-8">
            Manage student biodata and attendance records for your diploma college.
          </p>
          <p className="text-sm text-muted-foreground">Please log in to continue</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Layout>
        <Outlet />
      </Layout>
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: StudentDirectoryPage,
});

const studentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students',
  component: StudentDirectoryPage,
});

const registerStudentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/register',
  component: RegisterStudentPage,
});

const attendanceMarkingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/attendance/mark',
  component: AttendanceMarkingPage,
});

const attendanceReportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/attendance/report',
  component: AttendanceReportPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  studentsRoute,
  registerStudentRoute,
  attendanceMarkingRoute,
  attendanceReportRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
