import React, { useState, useMemo } from "react";
import { createBrowserRouter, RouterProvider, Outlet, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar/Sidebar";
import ChartOfAccountsPage from "./pages/ChartOfAccounts/ChartOfAccountsPage";
import GeneralLedgerPage from "./pages/GeneralLedger/GeneralLedgerPage";
import JournalPage from "./pages/Journal/JournalPage";
import SettingsPage from "./pages/Settings/SettingsPage";
import SettingsLayout from "./pages/Settings/SettingsLayout";
import ClassificationPage from "./pages/Classification/ClassificationPage";
import Toast from "./components/Toast/Toast";
import styles from "./App.module.css";

export interface ToastState {
  show: boolean;
  title: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
  timestamp?: number;
}

const App: React.FC = () => {
  const [toast, setToast] = useState<ToastState>({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const showToast = (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning" = "success",
  ) => {
    setToast({ show: true, title, message, type, timestamp: Date.now() });
  };

  const router = useMemo(
    () =>
      createBrowserRouter([
        {
          path: "/",
          element: (
            <div className="app-container">
              <Sidebar />
              <main className="main-layout">
                <header className={`top-bar ${styles.topBar}`}>
                  <div className="top-bar-user">
                    <div className={styles.userProfileInfo}>
                      <div className={styles.userName}>John Doe</div>
                      <div className={styles.userRole}>Admin Account</div>
                    </div>
                    <div className={styles.userAvatar}>JD</div>
                  </div>
                </header>
                <div className="content-body">
                  <Outlet />
                </div>
              </main>
            </div>
          ),
          children: [
            {
              index: true,
              element: <Navigate to="/coa" replace />,
            },
            {
              path: "coa",
              element: <ChartOfAccountsPage showToast={showToast} />,
            },
            {
              path: "journal",
              element: <JournalPage showToast={showToast} />,
            },
            {
              path: "ledger",
              element: <GeneralLedgerPage />,
            },
            {
              path: "settings",
              element: <SettingsLayout />,
              children: [
                {
                  index: true,
                  element: <SettingsPage showToast={showToast} />,
                },
                {
                  path: "classification",
                  element: <ClassificationPage showToast={showToast} />,
                },
              ],
            },
            {
              path: "*",
              element: <Navigate to="/coa" replace />,
            },
          ],
        },
      ]),
    [],
  );

  return (
    <>
      <RouterProvider router={router} />
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
        timestamp={toast.timestamp}
      />
    </>
  );
};

export default App;
