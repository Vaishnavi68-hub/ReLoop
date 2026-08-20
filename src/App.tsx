import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { AuthPage } from './pages/Auth';
import { ListItem } from './pages/ListItem';
import { FindResources } from './pages/FindResources';
import { ItemDetail } from './pages/ItemDetail';
import { MyActivity } from './pages/MyActivity';
import { ImpactDashboard } from './pages/ImpactDashboard';
import { InstitutionalInventory } from './pages/InstitutionalInventory';

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth — no navbar */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Main app */}
        <Route path="/" element={<AppShell><Home /></AppShell>} />
        <Route path="/list-item" element={<AppShell><ListItem /></AppShell>} />
        <Route path="/find" element={<AppShell><FindResources /></AppShell>} />
        <Route path="/items/:id" element={<AppShell><ItemDetail /></AppShell>} />
        <Route path="/activity" element={<AppShell><MyActivity /></AppShell>} />
        <Route path="/impact" element={<AppShell><ImpactDashboard /></AppShell>} />
        <Route path="/institutional" element={<AppShell><InstitutionalInventory /></AppShell>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
