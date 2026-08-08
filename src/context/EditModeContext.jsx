import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const EditModeContext = createContext(null);

export function EditModeProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [editMode, setEditMode] = useState(false);

  // Editing is only ever possible while authenticated. If the session ends
  // (logout / expiry), force edit mode off so the public view is restored.
  useEffect(() => {
    if (!isAuthenticated && editMode) setEditMode(false);
  }, [isAuthenticated, editMode]);

  const toggleEditMode = useCallback(() => {
    if (!isAuthenticated) return;
    setEditMode((v) => !v);
  }, [isAuthenticated]);

  // Reflect edit mode on <body> so global CSS (hover outlines etc.) can react.
  useEffect(() => {
    document.body.classList.toggle('edit-mode', editMode);
    return () => document.body.classList.remove('edit-mode');
  }, [editMode]);

  const value = {
    editMode: editMode && isAuthenticated,
    setEditMode,
    toggleEditMode,
    canEdit: isAuthenticated,
  };

  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
}

export function useEditMode() {
  const ctx = useContext(EditModeContext);
  if (!ctx) throw new Error('useEditMode must be used within EditModeProvider');
  return ctx;
}
