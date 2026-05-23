import React, { useState, useEffect } from "react";
import { useBlocker } from "react-router-dom";
import { Save, Database, Eye, EyeOff } from "lucide-react";
import styles from "./SettingsPage.module.css";
import { api } from "../../utils/apiFetch";
import Input from "../../components/Input/Input";
import Modal from "../../components/Modal/Modal";
import Button from "../../components/Button/Button";

interface SettingsPageProps {
  showToast: (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ showToast }) => {
  const [settings, setSettings] = useState({
    database: {
      host: "localhost",
      port: 1433,
      user: "sa",
      password: "",
      database: "",
    },
  });
  const [initialSettings, setInitialSettings] = useState<typeof settings | null>(null);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    api
      .get("/api/settings")
      .then((data) => {
        setSettings(data);
        setInitialSettings(data);
      })
      .catch((err) => console.error("Failed to load settings:", err));
  }, []);

  const isDirty = (() => {
    if (!initialSettings) return false;
    return (
      settings.database.host !== initialSettings.database.host ||
      settings.database.port !== initialSettings.database.port ||
      settings.database.database !== initialSettings.database.database ||
      settings.database.user !== initialSettings.database.user ||
      settings.database.password !== initialSettings.database.password
    );
  })();

  // Browser reload/close handler
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // React Router navigation blocker
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/api/settings", settings);

      showToast(
        "Settings Saved",
        "Your database configuration has been updated successfully.",
        "success",
      );
      setInitialSettings(settings);
    } catch (err: any) {
      showToast("Save Failed", err.message || "Could not connect to the server.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      await api.post("/api/test-connection", settings.database);

      showToast(
        "Connection Successful",
        "Successfully connected to the MSSQL database.",
        "success",
      );
    } catch (err: any) {
      showToast(
        "Connection Failed",
        err.message || "Please check your database credentials.",
        "error",
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "2rem" }}>
        <div className="page-title">
          <h1
            style={{ fontSize: "1.25rem", margin: 0, fontWeight: 700, color: "var(--text-main)" }}
          >
            Database Settings
          </h1>
          <p style={{ margin: "0.25rem 0 0 0", color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Configure your core application settings and database connection.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className={styles.formCard}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              <Database size={14} /> Database Connection (MSSQL)
            </div>
          </div>

          <div className={styles.formGrid}>
            <Input
              label="Host Address"
              type="text"
              value={settings.database.host}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  database: { ...settings.database, host: e.target.value },
                })
              }
              placeholder="e.g. localhost or 192.168.1.100"
              containerClassName={`${styles.formGroup} ${styles.fullWidth}`}
              required
            />

            <Input
              label="Port"
              type="number"
              value={settings.database.port}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  database: { ...settings.database, port: parseInt(e.target.value) },
                })
              }
              containerClassName={styles.formGroup}
              required
            />

            <Input
              label="Database Name"
              type="text"
              value={settings.database.database}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  database: { ...settings.database, database: e.target.value },
                })
              }
              placeholder="auro_accounting"
              containerClassName={styles.formGroup}
              required
            />

            <Input
              label="User"
              type="text"
              value={settings.database.user}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  database: { ...settings.database, user: e.target.value },
                })
              }
              containerClassName={styles.formGroup}
              required
            />

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              value={settings.database.password}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  database: { ...settings.database, password: e.target.value },
                })
              }
              containerClassName={styles.formGroup}
              suffix={
                <button
                  type="button"
                  className={styles.visibilityToggle}
                  style={{ position: "static" }}
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              required
            />
          </div>

          <div className={styles.actions}>
            <Button variant="outline" onClick={handleTestConnection} disabled={testing || loading}>
              <Database size={14} className={testing ? styles.spin : ""} />
              {testing ? "Testing..." : "Test Connection"}
            </Button>
            <Button type="submit" variant="action" disabled={loading || testing}>
              <Save size={14} className={loading ? styles.spin : ""} />
              {loading ? "Saving..." : "Save Changes"}
            </Button>
            {isDirty && (
              <div className={styles.unsavedIndicator}>
                <span className={styles.redDot} />
                <span>Unsaved Changes</span>
              </div>
            )}
          </div>
        </div>
      </form>

      {/* Discard Changes Confirmation Modal */}
      <Modal
        isOpen={blocker.state === "blocked"}
        onClose={() => blocker.reset?.()}
        title="Discard Unsaved Changes?"
        size="sm"
      >
        <div className={styles.discardModalBody}>
          <p>You have unsaved changes. Are you sure you want to discard them?</p>
        </div>
        <div className={styles.modalFooter}>
          <Button variant="outline" onClick={() => blocker.reset?.()}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => blocker.proceed?.()}>
            Discard
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default SettingsPage;
