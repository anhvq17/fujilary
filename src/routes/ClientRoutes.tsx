import ClientLayout from "../layouts/ClientLayout";
import { Navigate } from "react-router-dom";
import DashboardPage from "../pages/Tracker/DashboardPage";
import AttendancePage from "../pages/Tracker/AttendancePage";
import AddMonthPage from "../pages/Tracker/AddMonthPage";
import ArchivePage from "../pages/Tracker/ArchivePage";
import ArchiveDetailPage from "../pages/Tracker/ArchiveDetailPage";
import SettingsPage from "../pages/Tracker/SettingsPage";
import NotFound from "../pages/NotFound";

const ClientRoutes = {
  path: '/',
  element: <ClientLayout />,
  children: [
    { path: '', element: <DashboardPage /> },
    { path: 'attendance', element: <AttendancePage /> },
    { path: 'add-month', element: <AddMonthPage /> },
    { path: 'archive', element: <ArchivePage /> },
    { path: 'archive/:month', element: <ArchiveDetailPage /> },
    { path: 'overtime', element: <Navigate to="/attendance" replace /> },
    { path: 'salary', element: <Navigate to="/attendance" replace /> },
    { path: 'history', element: <Navigate to="/archive" replace /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: '*', element: <NotFound homePath="/"/> },
  ]
}

export default ClientRoutes;
