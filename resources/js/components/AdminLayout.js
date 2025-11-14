import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './NavBar';

export default function AdminLayout() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="layout__main">
        <div className="layout__content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
