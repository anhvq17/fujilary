import ClientLayout from "../layouts/ClientLayout";
import DashboardPage from "../pages/Tracker/DashboardPage";
import AttendancePage from "../pages/Tracker/AttendancePage";
import OvertimePage from "../pages/Tracker/OvertimePage";
import SalaryPage from "../pages/Tracker/SalaryPage";
import HistoryPage from "../pages/Tracker/HistoryPage";
import SettingsPage from "../pages/Tracker/SettingsPage";
import NotFound from "../pages/NotFound";

const ClientRoutes = {
  path: '/',
  element: <ClientLayout />,
  children: [
    { path: '', element: <DashboardPage /> },
    { path: 'attendance', element: <AttendancePage /> },
    { path: 'overtime', element: <OvertimePage /> },
    { path: 'salary', element: <SalaryPage /> },
    { path: 'history', element: <HistoryPage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: '*', element: <NotFound homePath="/"/> },
  ]
}

export default ClientRoutes;
