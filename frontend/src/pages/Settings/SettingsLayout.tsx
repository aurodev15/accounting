import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import styles from "./SettingsLayout.module.css";

const SettingsLayout: React.FC = () => {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTitle}>Settings</div>

        <NavLink
          to="/settings"
          end
          className={({ isActive }) =>
            isActive
              ? `${styles.navItem} ${styles.activeNavItem}`
              : styles.navItem
          }
        >
          Database
        </NavLink>

        <NavLink
          to="/settings/classification"
          className={({ isActive }) =>
            isActive
              ? `${styles.navItem} ${styles.activeNavItem}`
              : styles.navItem
          }
        >
          Classifications
        </NavLink>
      </aside>

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
};

export default SettingsLayout;
