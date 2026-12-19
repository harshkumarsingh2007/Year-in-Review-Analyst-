import { useCallback, useEffect, useState } from 'react';
import type { ReflectionWorkspace, WorkspaceMode } from '../types';
import {
  PERSONAL_SAMPLE_WORKSPACE,
  TEAM_SAMPLE_WORKSPACE,
  createBlankWorkspace,
} from '../data/samples';

const STORAGE_KEY = 'yir_analyst_workspaces_v1';
const ACTIVE_KEY = 'yir_analyst_active_id_v1';
const THEME_KEY = 'yir_analyst_theme_v1';

function loadInitialWorkspaces(): ReflectionWorkspace[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return [PERSONAL_SAMPLE_WORKSPACE, TEAM_SAMPLE_WORKSPACE];
}

function loadInitialActiveId(): string {
  try {
    const saved = localStorage.getItem(ACTIVE_KEY);
    if (saved) return saved;
  } catch {
    // ignore
  }
  return PERSONAL_SAMPLE_WORKSPACE.id;
}

function loadInitialTheme(): boolean {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored === 'dark';
  } catch {
    // ignore
  }
  return false;
}

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<ReflectionWorkspace[]>(loadInitialWorkspaces);
  const [activeId, setActiveId] = useState<string>(loadInitialActiveId);
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeId) || workspaces[0] || PERSONAL_SAMPLE_WORKSPACE;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
    } catch {
      // ignore quota errors
    }
  }, [workspaces]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_KEY, activeWorkspace.id);
    } catch {
      // ignore
    }
  }, [activeWorkspace.id]);

  const updateActiveWorkspace = useCallback(
    (updater: (prev: ReflectionWorkspace) => ReflectionWorkspace) => {
      setWorkspaces((prevList) =>
        prevList.map((ws) => (ws.id === activeWorkspace.id ? updater(ws) : ws))
      );
    },
    [activeWorkspace.id]
  );

  const createWorkspace = useCallback((name: string, mode: WorkspaceMode, yearLabel: string) => {
    const created = createBlankWorkspace(name, mode, yearLabel);
    setWorkspaces((prev) => [...prev, created]);
    setActiveId(created.id);
    return created;
  }, []);

  const resetSamples = useCallback(() => {
    setWorkspaces([PERSONAL_SAMPLE_WORKSPACE, TEAM_SAMPLE_WORKSPACE]);
    setActiveId(PERSONAL_SAMPLE_WORKSPACE.id);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((d) => !d);
  }, []);

  return {
    workspaces,
    activeWorkspace,
    setActiveId,
    isDark,
    toggleTheme,
    updateActiveWorkspace,
    createWorkspace,
    resetSamples,
  };
}
