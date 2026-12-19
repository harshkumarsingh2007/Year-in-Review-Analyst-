import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { WorkspaceMode } from './types';
import { exportWorkspaceJson } from './utils/exportUtils';
import { useWorkspaces } from './hooks/useWorkspaces';
import { useReviewApi } from './hooks/useReviewApi';
import { useAuth } from './hooks/useAuth';
import { AuthPage } from './components/AuthPage';
import { type AppTab, Header } from './components/Header';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Toast, type ToastMessage } from './components/Toast';

const SourceSidebar = lazy(() =>
  import('./components/SourceSidebar').then((m) => ({ default: m.SourceSidebar }))
);
const InsightsDashboard = lazy(() =>
  import('./components/InsightsDashboard').then((m) => ({ default: m.InsightsDashboard }))
);
const ChatPanel = lazy(() =>
  import('./components/ChatPanel').then((m) => ({ default: m.ChatPanel }))
);
const NextYearPlan = lazy(() =>
  import('./components/NextYearPlan').then((m) => ({ default: m.NextYearPlan }))
);
const ShareableStory = lazy(() =>
  import('./components/ShareableStory').then((m) => ({ default: m.ShareableStory }))
);
const EvidenceDrawer = lazy(() =>
  import('./components/EvidenceDrawer').then((m) => ({ default: m.EvidenceDrawer }))
);
const NewWorkspaceModal = lazy(() =>
  import('./components/NewWorkspaceModal').then((m) => ({ default: m.NewWorkspaceModal }))
);

function TabFallback() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-12 text-center text-sm text-slate-500 dark:text-slate-400"
    >
      Loading view…
    </div>
  );
}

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

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.isError ? 5500 : 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAnalyze = useCallback(async () => {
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
  }, [activeWorkspace, analyzeWorkspace, notify, updateActiveWorkspace]);

  const handleCreateWorkspace = useCallback(
    (name: string, mode: WorkspaceMode, yearLabel: string) => {
      const created = createWorkspace(name, mode, yearLabel);
      setTab('records');
      setShowNewModal(false);
      notify(`Created workspace “${created.name}”.`);
    },
    [createWorkspace, notify]
  );

  const handleResetSamples = useCallback(() => {
    resetSamples();
    setTab('records');
    notify('Restored sample workspaces.');
  }, [notify, resetSamples]);

  const handleExportJson = useCallback(() => {
    const filename = exportWorkspaceJson(activeWorkspace);
    notify(`Exported backup to ${filename}.`);
  }, [activeWorkspace, notify]);

  const handleSignOut = useCallback(async () => {
    setEvidenceIds([]);
    setShowNewModal(false);
    setTab('records');
    await logout();
  }, [logout]);

  const handleSelectWorkspace = useCallback(
    (id: string) => {
      setActiveId(id);
      setEvidenceIds([]);
    },
    [setActiveId]
  );

  const handleOpenNewModal = useCallback(() => setShowNewModal(true), []);
  const handleCloseNewModal = useCallback(() => setShowNewModal(false), []);
  const handleCloseDrawer = useCallback(() => setEvidenceIds([]), []);
  const handleGoToNextYear = useCallback(() => setTab('next-year'), []);
  const handleGoToStory = useCallback(() => setTab('story'), []);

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
        onSelectWorkspace={handleSelectWorkspace}
        onOpenNewModal={handleOpenNewModal}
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
        <ErrorBoundary title="Unable to display this view" resetKey={tab}>
          <Suspense fallback={<TabFallback />}>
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
              onGoToNextYear={handleGoToNextYear}
              onGoToStory={handleGoToStory}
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
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />

      {evidenceIds.length > 0 && (
        <Suspense fallback={null}>
          <EvidenceDrawer
            recordIds={evidenceIds}
            records={activeWorkspace.records}
            onClose={handleCloseDrawer}
          />
        </Suspense>
      )}

      {showNewModal && (
        <Suspense fallback={null}>
          <NewWorkspaceModal
            open={showNewModal}
            onClose={handleCloseNewModal}
            onCreate={handleCreateWorkspace}
          />
        </Suspense>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
