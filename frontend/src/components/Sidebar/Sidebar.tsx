import React from 'react';
import { NavLink } from 'react-router-dom';
import { Settings, Shield, BookOpen, Layers, ListChecks, BookMarked } from 'lucide-react';
import logo from '../../assets/icon.png';

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src={logo} alt="Auro Logo" className="sidebar-logo-img" /> 
        <span className="logo-text">Accounting</span>
      </div>
      <nav className="sidebar-nav">
        <NavLink 
          to="/coa"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Layers size={18} className="nav-item-icon" /> <span>Chart of Accounts</span>
        </NavLink>
        
        <NavLink 
          to="/ledger"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <BookMarked size={18} className="nav-item-icon" /> <span>General Ledger</span>
        </NavLink>
        
        <NavLink 
          to="/journal"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <ListChecks size={18} className="nav-item-icon" /> <span>Journal</span>
        </NavLink>
        
        <div style={{ margin: '1rem 0', borderTop: '1px solid var(--border)' }} />
        
        <NavLink 
          to="/settings"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Settings size={18} className="nav-item-icon" /> <span>Settings</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
