/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  signInWithGoogle,
  signOutUser,
  onAuthChange,
  getAuthToken,
  saveJournalEntry,
  deleteJournalEntry,
  subscribeUserEntries,
} from './lib/firebase';
import {
  UserProfile,
  JournalEntry,
  JournalMessage,
  ReflectionMode,
  ActionItem,
  StructuredSummary,
  GeminiReflectResponse,
  GeminiSummarizeResponse,
} from './types';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ReflectionStudio } from './components/ReflectionStudio';
import { EntryInsightsModal } from './components/EntryInsightsModal';
import { PromptSuggestionsModal } from './components/PromptSuggestionsModal';
import { Toast, ToastMessage } from './components/Toast';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [draftEntry, setDraftEntry] = useState<JournalEntry | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isInsightsModalOpen, setIsInsightsModalOpen] = useState(false);
  const [isPromptsModalOpen, setIsPromptsModalOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Helper to create a clean, unpersisted local draft
  const createFreshDraft = useCallback((userId: string): JournalEntry => {
    return {
      id: 'draft_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      userId,
      title: 'Untitled Reflection',
      topic: 'Personal Growth',
      mood: 'Thoughtful',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
      tags: ['Personal Growth'],
    };
  }, []);

  // Active entry resolution: active id from persisted entries or local draft
  const activeEntry: JournalEntry | null =
    entries.find((e) => e.id === activeEntryId) ||
    (draftEntry && draftEntry.id === activeEntryId ? draftEntry : null) ||
    (entries.length > 0 ? entries[0] : draftEntry);

  // Toast dispatchers
  const showToast = useCallback(
    (
      type: 'error' | 'success' | 'info',
      title: string,
      message?: string,
      onRetry?: () => void
    ) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, title, message, onRetry }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // 1. Listen for Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthChange((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        setEntries([]);
        setDraftEntry(null);
        setActiveEntryId(null);
        setIsInsightsModalOpen(false);
        setIsPromptsModalOpen(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Subscribe to user's isolated Firestore entries collection
  useEffect(() => {
    if (!user) {
      setEntries([]);
      setDraftEntry(null);
      setActiveEntryId(null);
      return;
    }

    const unsubscribe = subscribeUserEntries(
      user.uid,
      (userEntries) => {
        setEntries(userEntries);
        // If no active entry or active entry was deleted, select first or prepare draft
        setActiveEntryId((currentActiveId) => {
          if (!currentActiveId) {
            return userEntries.length > 0 ? userEntries[0].id : null;
          }
          const exists =
            userEntries.some((e) => e.id === currentActiveId) ||
            (draftEntry && draftEntry.id === currentActiveId);
          if (!exists) {
            return userEntries.length > 0 ? userEntries[0].id : null;
          }
          return currentActiveId;
        });
      },
      (err) => {
        showToast(
          'error',
          'Database Sync Error',
          'Failed to load entries from Firestore. Please verify permissions.',
          () => window.location.reload()
        );
      }
    );

    return () => unsubscribe();
  }, [user, draftEntry, showToast]);

  // Handle "+ New Reflection" click -> create local draft without saving empty doc
  const handleCreateNewEntry = useCallback(() => {
    if (!user) return;
    // If we're already on an empty draft, just refocus it
    if (draftEntry && activeEntryId === draftEntry.id && draftEntry.messages.length === 0) {
      return;
    }
    const freshDraft = createFreshDraft(user.uid);
    setDraftEntry(freshDraft);
    setActiveEntryId(freshDraft.id);
  }, [user, draftEntry, activeEntryId, createFreshDraft]);

  // Ensure user has at least an active entry or draft on first load
  useEffect(() => {
    if (user && !authLoading && entries.length === 0 && !draftEntry) {
      const freshDraft = createFreshDraft(user.uid);
      setDraftEntry(freshDraft);
      setActiveEntryId(freshDraft.id);
    }
  }, [user, authLoading, entries.length, draftEntry, createFreshDraft]);

  // Authentication Handlers
  const handleSignIn = async () => {
    try {
      setAuthLoading(true);
      await signInWithGoogle();
      showToast('success', 'Signed In', 'Welcome to your private reflection studio.');
    } catch (err: any) {
      console.error('Sign-in error:', err);
      showToast('error', 'Sign In Failed', err.message || 'Could not authenticate with Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setUser(null);
      setEntries([]);
      setDraftEntry(null);
      setActiveEntryId(null);
      setIsInsightsModalOpen(false);
      setIsPromptsModalOpen(false);
      setSaveError(null);
      setToasts([]);
      showToast('info', 'Signed Out', 'Your session has ended.');
    } catch (err: any) {
      showToast('error', 'Sign Out Error', err.message);
    }
  };

  // Update entry metadata (title, topic, mood, etc.)
  const handleUpdateActiveEntry = async (updatedFields: Partial<JournalEntry>) => {
    if (!user || !activeEntry) return;

    const isDraft = draftEntry && activeEntry.id === draftEntry.id;
    const updatedEntry: JournalEntry = {
      ...activeEntry,
      ...updatedFields,
      updatedAt: new Date().toISOString(),
    };

    if (isDraft) {
      // If still draft with no messages, just update local draft state without writing empty doc to Firestore
      if (updatedEntry.messages.length === 0) {
        setDraftEntry(updatedEntry);
        return;
      }
    }

    setEntries((prev) =>
      prev.map((e) => (e.id === activeEntry.id ? updatedEntry : e))
    );

    try {
      setIsSaving(true);
      await saveJournalEntry(user.uid, updatedEntry);
      setIsSaving(false);
    } catch (err: any) {
      setIsSaving(false);
      showToast('error', 'Failed to save changes', err.message, () =>
        handleUpdateActiveEntry(updatedFields)
      );
    }
  };

  // Delete an entry with confirmation, Firestore isolation, and retry on failure
  const handleDeleteEntry = async (entryId: string) => {
    if (!user) return;
    const targetEntry = entries.find((e) => e.id === entryId);
    if (!targetEntry) return;

    try {
      setIsSaving(true);
      // Perform deletion on Firestore
      await deleteJournalEntry(user.uid, entryId);

      // Only remove from local state upon confirmed successful deletion
      const remaining = entries.filter((e) => e.id !== entryId);
      setEntries(remaining);

      // If deleted entry was active, transition to another entry or fresh draft
      if (activeEntryId === entryId) {
        if (remaining.length > 0) {
          setActiveEntryId(remaining[0].id);
        } else {
          const freshDraft = createFreshDraft(user.uid);
          setDraftEntry(freshDraft);
          setActiveEntryId(freshDraft.id);
        }
      }

      showToast('success', 'Entry Deleted', `"${targetEntry.title}" removed from Firestore.`);
    } catch (err: any) {
      console.error('Delete error:', err);
      // Keep entry available in state and provide Retry
      showToast(
        'error',
        'Deletion Failed',
        `Could not delete "${targetEntry.title}". Please try again.`,
        () => handleDeleteEntry(entryId)
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Multi-Turn Reflect & Chat Handler
  const handleSendMessage = async (content: string, mode: ReflectionMode) => {
    if (!user || !activeEntry || isGenerating) return;

    const userMessage: JournalMessage = {
      id: 'msg_user_' + Date.now(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    // Auto-generate title from first message if untitled
    const updatedTitle =
      activeEntry.title === 'Untitled Reflection' && activeEntry.messages.length === 0
        ? content.slice(0, 40) + (content.length > 40 ? '...' : '')
        : activeEntry.title;

    const updatedMessages = [...activeEntry.messages, userMessage];

    // If active entry is a draft, convert it to a persisted entry with unique ID
    const entryId =
      draftEntry && activeEntry.id === draftEntry.id
        ? 'entry_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6)
        : activeEntry.id;

    const updatedEntryWithUserMsg: JournalEntry = {
      ...activeEntry,
      id: entryId,
      title: updatedTitle,
      messages: updatedMessages,
      updatedAt: new Date().toISOString(),
    };

    // Optimistic UI update
    if (draftEntry && activeEntry.id === draftEntry.id) {
      setDraftEntry(null);
      setEntries((prev) => [updatedEntryWithUserMsg, ...prev]);
      setActiveEntryId(entryId);
    } else {
      setEntries((prev) =>
        prev.map((e) => (e.id === activeEntry.id ? updatedEntryWithUserMsg : e))
      );
    }

    setIsGenerating(true);
    setIsSaving(true);

    try {
      // 1. First persist user message immediately
      await saveJournalEntry(user.uid, updatedEntryWithUserMsg);

      // 2. Call server-side Gemini reflection proxy with Firebase auth token
      const authToken = await getAuthToken();
      const response = await fetch('/api/gemini/reflect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          currentInput: content,
          mode,
          topic: activeEntry.topic,
          mood: activeEntry.mood,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with status ${response.status}`);
      }

      const geminiData: GeminiReflectResponse = await response.json();

      const modelMessage: JournalMessage = {
        id: 'msg_model_' + Date.now(),
        role: 'model',
        content: geminiData.reply,
        timestamp: new Date().toISOString(),
        mode,
      };

      const finalEntry: JournalEntry = {
        ...updatedEntryWithUserMsg,
        mood: geminiData.detectedMood || updatedEntryWithUserMsg.mood,
        messages: [...updatedMessages, modelMessage],
        updatedAt: new Date().toISOString(),
      };

      // 3. Persist complete interaction to Firestore
      await saveJournalEntry(user.uid, finalEntry);
      setEntries((prev) =>
        prev.map((e) => (e.id === activeEntry.id ? finalEntry : e))
      );
    } catch (err: any) {
      console.error('Error during reflection generation:', err);
      showToast(
        'error',
        'Gemini Reflection Error',
        err.message || 'Could not connect to Gemini API.',
        () => handleSendMessage(content, mode)
      );
    } finally {
      setIsGenerating(false);
      setIsSaving(false);
    }
  };

  // Direct entry save helper with error handling
  const handleSaveEntry = async (entryToSave: JournalEntry) => {
    if (!user) return;
    setIsSaving(true);
    try {
      await saveJournalEntry(user.uid, entryToSave);
      setSaveError(null);
      setIsSaving(false);
    } catch (err: any) {
      setIsSaving(false);
      setSaveError('Your changes could not be saved. Retry Save.');
      showToast(
        'error',
        'Save Error',
        'Your changes could not be saved. Retry Save.',
        () => handleSaveEntry(entryToSave)
      );
      throw err;
    }
  };

  // Toggle Action Item Checkbox & Persist to Firestore
  const handleToggleActionItem = async (index: number) => {
    if (!user || !activeEntry) return;

    const currentItems: ActionItem[] = (
      activeEntry.structuredSummary?.actionItems ||
      (activeEntry.actionItems as any[]) ||
      []
    ).map((item) =>
      typeof item === 'string'
        ? { text: item, completed: false }
        : { text: item.text || '', completed: Boolean(item.completed) }
    );

    if (!currentItems[index]) return;

    const updatedActionItems = currentItems.map((item, idx) =>
      idx === index ? { ...item, completed: !item.completed } : item
    );

    const updatedStructuredSummary: StructuredSummary = {
      executiveSummary:
        activeEntry.structuredSummary?.executiveSummary ||
        activeEntry.summary ||
        '',
      keyTakeaways:
        activeEntry.structuredSummary?.keyTakeaways ||
        activeEntry.keyTakeaways ||
        [],
      actionItems: updatedActionItems,
      mood: activeEntry.structuredSummary?.mood || activeEntry.mood || 'Thoughtful',
      category:
        activeEntry.structuredSummary?.category ||
        activeEntry.topic ||
        'Personal Growth',
      suggestedNextQuestions:
        activeEntry.structuredSummary?.suggestedNextQuestions ||
        activeEntry.suggestedNextQuestions ||
        [],
    };

    const updatedEntry: JournalEntry = {
      ...activeEntry,
      actionItems: updatedActionItems,
      structuredSummary: updatedStructuredSummary,
      updatedAt: new Date().toISOString(),
    };

    // Optimistic UI state update
    setEntries((prev) =>
      prev.map((e) => (e.id === activeEntry.id ? updatedEntry : e))
    );

    try {
      await handleSaveEntry(updatedEntry);
    } catch (err) {
      // Retained in UI state for retry
    }
  };

  // Executive Summarization Handler
  const handleGenerateSummary = async () => {
    if (!user || !activeEntry || isSummarizing) return;

    if (activeEntry.messages.length === 0) {
      showToast(
        'info',
        'Empty Reflection',
        'Write at least one journal thought before summarizing insights.'
      );
      return;
    }

    setIsSummarizing(true);
    try {
      const authToken = await getAuthToken();
      const response = await fetch('/api/gemini/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          messages: activeEntry.messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          title: activeEntry.title,
          topic: activeEntry.topic,
          mood: activeEntry.mood,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || 'Gemini is temporarily unavailable. Please try again.');
      }

      const data: GeminiSummarizeResponse = await response.json();

      const structuredSummary: StructuredSummary = {
        executiveSummary: data.executiveSummary || data.summary,
        keyTakeaways: data.keyTakeaways || [],
        actionItems: data.actionItems || [],
        mood: data.mood || activeEntry.mood,
        category: data.category || activeEntry.topic,
        suggestedNextQuestions: data.suggestedNextQuestions || [],
      };

      const summarizedEntry: JournalEntry = {
        ...activeEntry,
        title: data.title || activeEntry.title,
        summary: data.executiveSummary || data.summary,
        structuredSummary,
        keyTakeaways: data.keyTakeaways,
        actionItems: data.actionItems,
        mood: data.mood || activeEntry.mood,
        topic: data.category || activeEntry.topic,
        suggestedNextQuestions: data.suggestedNextQuestions,
        tags: data.tags || activeEntry.tags,
        updatedAt: new Date().toISOString(),
      };

      // Optimistic update in entries list
      setEntries((prev) =>
        prev.map((e) => (e.id === activeEntry.id ? summarizedEntry : e))
      );

      // Open insights modal
      setIsInsightsModalOpen(true);
      showToast('success', 'Summary Synthesized', 'Executive insights and action items ready.');

      // Persist to Cloud Firestore
      try {
        await handleSaveEntry(summarizedEntry);
      } catch (saveErr) {
        console.warn('Initial summary save failed, retry available in modal:', saveErr);
      }
    } catch (err: any) {
      showToast(
        'error',
        'Summarization Failed',
        err.message || 'Gemini is temporarily unavailable. Please try again.',
        () => handleGenerateSummary()
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  // Handle suggested question selection (multi-turn continuation)
  const handleSelectSuggestedQuestion = (question: string) => {
    if (!question || !question.trim()) return;
    setIsInsightsModalOpen(false);
    handleSendMessage(question.trim(), 'reflection');
  };

  // Handle prompt selected from modal
  const handleSelectPrompt = (promptText: string, topic?: string) => {
    if (!activeEntry) return;
    if (topic && topic !== activeEntry.topic) {
      handleUpdateActiveEntry({ topic });
    }
    handleSendMessage(promptText, 'reflection');
  };

  // Auth Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-neutral-300 space-y-4">
        <div className="w-10 h-10 border-3 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium">Connecting to Firebase Auth & Firestore...</p>
      </div>
    );
  }

  // Not signed in -> Landing Page
  if (!user) {
    return (
      <>
        <LandingPage onSignIn={handleSignIn} isLoading={authLoading} />
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Authenticated Dashboard Layout
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      {/* Top Navbar */}
      <Navbar
        user={user}
        entryCount={entries.length}
        isSaving={isSaving}
        onNewEntry={handleCreateNewEntry}
        onSignOut={handleSignOut}
      />

      {/* Main Studio + Sidebar Layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left History Sidebar */}
        <Sidebar
          entries={entries}
          activeEntryId={activeEntryId}
          onSelectEntry={(e) => setActiveEntryId(e.id)}
          onDeleteEntry={handleDeleteEntry}
          onNewEntry={handleCreateNewEntry}
        />

        {/* Center/Right Reflection Studio */}
        {activeEntry ? (
          <ReflectionStudio
            entry={activeEntry}
            onUpdateEntry={handleUpdateActiveEntry}
            onSendMessage={handleSendMessage}
            onGenerateSummary={handleGenerateSummary}
            onOpenPromptsModal={() => setIsPromptsModalOpen(true)}
            isGenerating={isGenerating}
            isSummarizing={isSummarizing}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-neutral-950 p-6 text-center text-neutral-400">
            <p>No active reflection selected. Start a new one!</p>
          </div>
        )}
      </div>

      {/* Structured Insights Modal */}
      {activeEntry && (
        <EntryInsightsModal
          isOpen={isInsightsModalOpen}
          onClose={() => {
            setIsInsightsModalOpen(false);
            setSaveError(null);
          }}
          entry={activeEntry}
          onToggleActionItem={handleToggleActionItem}
          onSelectSuggestedQuestion={handleSelectSuggestedQuestion}
          saveError={saveError}
          onRetrySave={() => {
            if (activeEntry) {
              handleSaveEntry(activeEntry);
            }
          }}
        />
      )}

      {/* Reflection Prompts Modal */}
      <PromptSuggestionsModal
        isOpen={isPromptsModalOpen}
        onClose={() => setIsPromptsModalOpen(false)}
        onSelectPrompt={handleSelectPrompt}
      />

      {/* Toast Feedback System */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
