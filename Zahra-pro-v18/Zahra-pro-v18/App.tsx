import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { GlobalUI } from "./components/GlobalUI";
import { Loader2 } from "lucide-react";

const StudentPage = lazy<React.FC>(() =>
  import("./components/students/StudentPage").then((module) => ({
    default: module.StudentPage,
  })),
);

const Dashboard = lazy<React.FC>(() =>
  import("./components/Dashboard").then((module) => ({
    default: module.Dashboard,
  })),
);
const Directory = lazy<React.FC>(() =>
  import("./components/Directory").then((module) => ({
    default: module.Directory,
  })),
);
const Attendance = lazy<React.FC>(() =>
  import("./components/Attendance").then((module) => ({
    default: module.Attendance,
  })),
);
const Exams = lazy<React.FC>(() =>
  import("./components/Exams").then((module) => ({ default: module.Exams })),
);
const Financials = lazy<React.FC>(() =>
  import("./components/Financials").then((module) => ({
    default: module.Financials,
  })),
);
const Reports = lazy<React.FC>(() =>
  import("./components/Reports").then((module) => ({
    default: module.Reports,
  })),
);
const Settings = lazy<React.FC>(() =>
  import("./components/Settings").then((module) => ({
    default: module.Settings,
  })),
);

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center h-full w-full min-h-[400px]">
    <Loader2 className="animate-spin text-blue-600" size={40} />
  </div>
);

const App: React.FC = () => {
  return (
    <>
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/directory" element={<Directory />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/exams" element={<Exams />} />
            <Route path="/financials" element={<Financials />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/students/:id" element={<StudentPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
      <GlobalUI />
    </>
  );
};

export default App;
