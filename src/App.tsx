import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { BusinessCasesList } from './components/BusinessCasesList';
import { CaseEditor } from './components/CaseEditor';
import { PortfolioConfiguration } from './components/PortfolioConfiguration';
import { ConsolidatedFinancials } from './components/ConsolidatedFinancials';
import { GlobalSettingsView } from './components/GlobalSettings';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleCreateCase = () => {
    setEditingCaseId(null);
    setIsEditing(true);
  };

  const handleEditCase = (id: string) => {
    setEditingCaseId(id);
    setIsEditing(true);
  };

  const handleCloseEditor = () => {
    setIsEditing(false);
    setEditingCaseId(null);
  };

  if (isEditing) {
    return <CaseEditor caseId={editingCaseId} onClose={handleCloseEditor} />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} onCreateCase={handleCreateCase}>
      {activeTab === 'dashboard' && <PortfolioDashboard />}
      {activeTab === 'cases' && <BusinessCasesList onEditCase={handleEditCase} onCreateCase={handleCreateCase} />}
      {activeTab === 'config' && <PortfolioConfiguration />}
      {activeTab === 'financials' && <ConsolidatedFinancials />}
      {activeTab === 'global' && <GlobalSettingsView />}
    </Layout>
  );
}
