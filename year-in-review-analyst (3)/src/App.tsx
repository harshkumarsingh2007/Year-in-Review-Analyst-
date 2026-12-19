import { useCallback, useEffect, useState } from 'react';
import type { WorkspaceMode } from './types';
import { exportWorkspaceJson } from './utils/exportUtils';
import { useWorkspaces } from './hooks/useWorkspaces';
import { useReviewApi } from './hooks/useReviewApi';
import { useAuth } from './hooks/useAuth';
import { AuthPage } from './components/AuthPage';
import { type AppTab, Header } from './components/Header';
import { Footer } from './components/Footer';
import { SourceSidebar } from './components/SourceSidebar';
import { InsightsDashboard } from './components/InsightsDashboard';
import { ChatPanel } from './components/ChatPanel';
import { NextYearPlan } from './components/NextYearPlan';
import { ShareableStory } from './components/ShareableStory';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { NewWorkspaceModal } from './components/NewWorkspaceModal';
import { Toast, type ToastMessage } from './components/Toast';

export default function App() {
  const {
    workspaces,
    activeWorkspace,
    setActiveId,
    isDark,
    toggleTheme,
    updateActiveWorkspace,
    createWorkspace,
    resetSamples,
  } = useWorkspaces();

  const {
    user,
    token,
    isLoading: isAuthLoading,
    error: authError,
    clearError: clearAuthError,
    signup,
    login,
    logout,
  } = useAuth();

  const {
    isAnalyzing,
    isAsking,
    isSubmittingChallenge,
    isGeneratingStory,
    isExtracting,
    analyzeWorkspace,
    askAnalyst,
    submitChallenge,
    generateStory,
    extractRecords,
  } = useReviewApi(token);

  const [tab, setTab] = useState<AppTab>('records');
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.isError ? 5500 : 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAnalyze = async () => {
    const includedCount = activeWorkspace.records.filter((r) => !r.excluded).length;
    if (includedCount === 0) {
      notify('Add or include at least one record before analyzing.', true);
      setTab('records');
      return;
    }

    setTab('briefing');
    try {
      const data = await analyzeWorkspace(activeWorkspace);
      updateActiveWorkspace((prev) => ({
        ...prev,
        analysis: data,
        plan: prev.plan.length > 0 ? prev.plan : data.recommendedCommitments || [],
        story: prev.story.body ? prev.story : data.storyDraft,
        updatedAt: new Date().toISOString(),
      }));
      notify(`Completed reflection briefing from ${includedCount} records.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to analyze records.', true);
    }
  };

  const handleCreateWorkspace = (name: string, mode: WorkspaceMode, yearLabel: string) => {
    const created = createWorkspace(name, mode, yearLabel);
    setTab('records');
    setShowNewModal(false);
    notify(`Created workspace “${created.name}”.`);
  };

  const handleResetSamples = () => {
    resetSamples();
    setTab('records');
    notify('Restored sample workspaces.');
  };

  const handleExportJson = () => {
    const filename = exportWorkspaceJson(activeWorkspace);
    notify(`Exported backup to ${filename}.`);
  };

  const handleSignOut = async () => {
    setEvidenceIds([]);
    setShowNewModal(false);
    setTab('records');
    await logout();
  };

  if (!user || !token) {
    return (
      <AuthPage
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isLoading={isAuthLoading}
        serverError={authError}
        onClearError={clearAuthError}
        onSignup={signup}
        onLogin={login}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <Header
        tab={tab}
        onSelectTab={setTab}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(id) => {
          setActiveId(id);
          setEvidenceIds([]);
        }}
        onOpenNewModal={() => setShowNewModal(true)}
        onExportJson={handleExportJson}
        onResetSamples={handleResetSamples}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isAnalyzing={isAnalyzing}
        onAnalyze={handleAnalyze}
        user={user}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-[1220px] w-full mx-auto px-5 sm:px-8 py-9 lg:py-12">
        {tab === 'records' && (
          <SourceSidebar
            workspace={activeWorkspace}
            onUpdateWorkspace={updateActiveWorkspace}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            onExtractRecords={extractRecords}
            isExtracting={isExtracting}
            onNotify={notify}
          />
        )}

        {tab === 'briefing' && (
          <InsightsDashboard
            workspace={activeWorkspace}
            onUpdateWorkspace={updateActiveWorkspace}
            onOpenCitations={setEvidenceIds}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            onSubmitChallenge={submitChallenge}
            isSubmittingChallenge={isSubmittingChallenge}
            onGoToNextYear={() => setTab('next-year')}
            onGoToStory={() => setTab('story')}
            onNotify={notify}
          />
        )}

        {tab === 'explore' && (
          <ChatPanel
            workspace={activeWorkspace}
            onUpdateWorkspace={updateActiveWorkspace}
            onOpenCitations={setEvidenceIds}
            onAskAnalyst={askAnalyst}
            isAsking={isAsking}
            onNotify={notify}
          />
        )}

        {tab === 'next-year' && (
          <NextYearPlan
            workspace={activeWorkspace}
            onUpdateWorkspace={updateActiveWorkspace}
            onOpenCitations={setEvidenceIds}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            onNotify={notify}
          />
        )}

        {tab === 'story' && (
          <ShareableStory
            workspace={activeWorkspace}
            onUpdateWorkspace={updateActiveWorkspace}
            onGenerateStory={generateStory}
            isGenerating={isGeneratingStory}
            onNotify={notify}
          />
        )}
      </main>

      <Footer />

      <EvidenceDrawer
        recordIds={evidenceIds}
        records={activeWorkspace.records}
        onClose={() => setEvidenceIds([])}
      />

      <NewWorkspaceModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        onCreate={handleCreateWorkspace}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
