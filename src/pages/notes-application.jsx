import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Check, 
  X, 
  Clock, 
  StickyNote, 
  Sparkles, 
  Focus,
  AlertCircle
} from 'lucide-react';

// LocalStorage key for persisting notes across browser sessions
const STORAGE_KEY = 'react_modern_notes_app_v1';

// Default welcome notes for first-time users
const DEFAULT_NOTES = [
  {
    id: 'welcome-1',
    title: 'Welcome to QuickNotes ✨',
    content: 'Capture your thoughts, ideas, and daily tasks effortlessly. Everything you write here is automatically saved to your browser\'s localStorage.',
    color: 'indigo',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'welcome-2',
    title: 'Quick Keyboard & Focus Tips',
    content: 'Click the "Quick Focus" button in the header or click Edit on any note to automatically focus the editor input using React\'s useRef hook!',
    color: 'emerald',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  }
];

// Color theme options for note cards
const NOTE_COLORS = {
  slate: {
    bg: 'bg-white dark:bg-slate-800/90',
    border: 'border-slate-200 dark:border-slate-700',
    accent: 'bg-slate-500',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
  },
  indigo: {
    bg: 'bg-indigo-50/60 dark:bg-indigo-950/30',
    border: 'border-indigo-200/80 dark:border-indigo-800/60',
    accent: 'bg-indigo-500',
    badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'
  },
  emerald: {
    bg: 'bg-emerald-50/60 dark:bg-emerald-950/30',
    border: 'border-emerald-200/80 dark:border-emerald-800/60',
    accent: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
  },
  amber: {
    bg: 'bg-amber-50/60 dark:bg-amber-950/30',
    border: 'border-amber-200/80 dark:border-amber-800/60',
    accent: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
  },
  rose: {
    bg: 'bg-rose-50/60 dark:bg-rose-950/30',
    border: 'border-rose-200/80 dark:border-rose-800/60',
    accent: 'bg-rose-500',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300'
  }
};

export default function NotesApplication() {
  // Initialize notes state lazily from localStorage with safe error handling
  const [notes, setNotes] = useState(() => {
    try {
      const savedNotes = localStorage.getItem(STORAGE_KEY);
      if (savedNotes !== null) {
        return JSON.parse(savedNotes);
      }
      return DEFAULT_NOTES;
    } catch (error) {
      console.error('Failed to read notes from localStorage:', error);
      return DEFAULT_NOTES;
    }
  });

  // Form & editing state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState('slate');
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [colorFilter, setColorFilter] = useState('all');

  // Inline delete confirmation state (replaces window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // useRef hooks for managing focus on input fields
  const titleInputRef = useRef(null);
  const contentInputRef = useRef(null);
  const formContainerRef = useRef(null);

  // Sync notes array to localStorage whenever it updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error('Failed to save notes to localStorage:', error);
    }
  }, [notes]);

  // Focus input on initial mount for immediate productivity
  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, []);

  // Helper function to focus the main input and scroll smoothly into view
  const focusEditorInput = (target = 'title') => {
    if (formContainerRef.current) {
      formContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    setTimeout(() => {
      if (target === 'content' && contentInputRef.current) {
        contentInputRef.current.focus();
      } else if (titleInputRef.current) {
        titleInputRef.current.focus();
      }
    }, 50);
  };

  // Handle adding a new note or saving edits to an existing note
  const handleSaveNote = (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle && !trimmedContent) {
      setFormError('Please enter a title or some content for your note.');
      focusEditorInput('title');
      return;
    }

    setFormError('');
    const now = new Date().toISOString();

    if (editingId) {
      // Update existing note
      setNotes((prevNotes) =>
        prevNotes.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: trimmedTitle || 'Untitled Note',
                content: trimmedContent,
                color: selectedColor,
                updatedAt: now,
              }
            : note
        )
      );
      setEditingId(null);
    } else {
      // Create new note at the top of the list
      const newNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: trimmedTitle || 'Untitled Note',
        content: trimmedContent,
        color: selectedColor,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prevNotes) => [newNote, ...prevNotes]);
    }

    // Reset form fields and re-focus the title input using useRef
    setTitle('');
    setContent('');
    setSelectedColor('slate');
    focusEditorInput('title');
  };

  // Populate editor with selected note's data and focus the input field
  const handleStartEdit = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setSelectedColor(note.color || 'slate');
    setFormError('');
    setConfirmDeleteId(null);
    focusEditorInput('title');
  };

  // Cancel editing mode and clear fields
  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setSelectedColor('slate');
    setFormError('');
    focusEditorInput('title');
  };

  // Delete a note by ID
  const handleDeleteNote = (id) => {
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
    if (editingId === id) {
      handleCancelEdit();
    }
    setConfirmDeleteId(null);
  };

  // Format ISO timestamp into a clean, human-readable string
  const formatTimestamp = (isoString) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(date);
    } catch {
      return '';
    }
  };

  // Filter notes based on search query and selected color tag
  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesColor = colorFilter === 'all' || (note.color || 'slate') === colorFilter;
    return matchesSearch && matchesColor;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
              <StickyNote className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
                QuickNotes
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                  {notes.length} {notes.length === 1 ? 'Note' : 'Notes'}
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auto-saved locally in your browser
              </p>
            </div>
          </div>

          {/* Quick Focus Button demonstrating useRef */}
          <button
            type="button"
            onClick={() => focusEditorInput('title')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all active:scale-95 cursor-pointer"
            title="Focus the note input field"
          >
            <Focus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Focus Editor</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Note Creation / Editing Card */}
        <section
          ref={formContainerRef}
          className={`rounded-2xl border transition-all duration-200 shadow-sm ${
            editingId
              ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-700 ring-4 ring-indigo-500/10'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <form onSubmit={handleSaveNote} className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                {editingId ? (
                  <>
                    <Edit3 className="w-3.5 h-3.5" />
                    Editing Note
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Create New Note
                  </>
                )}
              </span>

              {/* Color Tag Picker */}
              <div className="flex items-center gap-1.5" aria-label="Select note color">
                {Object.entries(NOTE_COLORS).map(([colorKey, theme]) => (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => setSelectedColor(colorKey)}
                    className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${theme.accent} ${
                      selectedColor === colorKey
                        ? 'scale-125 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                    title={`Color: ${colorKey}`}
                    aria-label={`Set note color to ${colorKey}`}
                  />
                ))}
              </div>
            </div>

            {/* Title Input with useRef */}
            <div>
              <input
                ref={titleInputRef}
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Note title..."
                className="w-full bg-transparent text-lg sm:text-xl font-semibold placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            {/* Content Textarea with useRef */}
            <div>
              <textarea
                ref={contentInputRef}
                rows={3}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Write your thoughts, lists, or reminders here..."
                className="w-full bg-transparent text-sm sm:text-base text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-y leading-relaxed"
              />
            </div>

            {/* Validation Message */}
            {formError && (
              <div className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {content.length} characters
              </span>

              <div className="flex items-center gap-2 ml-auto">
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-500/20 transition-all active:scale-95 cursor-pointer"
                >
                  {editingId ? (
                    <>
                      <Check className="w-4 h-4" />
                      Save Changes
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add Note
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Search and Filter Bar */}
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes by title or content..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Color Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setColorFilter('all')}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                colorFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All Colors
            </button>
            {Object.entries(NOTE_COLORS).map(([colorKey, theme]) => (
              <button
                key={colorKey}
                type="button"
                onClick={() => setColorFilter(colorFilter === colorKey ? 'all' : colorKey)}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  colorFilter === colorKey
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 scale-105'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                title={`Filter by ${colorKey}`}
              >
                <span className={`block w-3.5 h-3.5 rounded-full ${theme.accent}`} />
              </button>
            ))}
          </div>
        </section>

        {/* Notes Grid Display */}
        {filteredNotes.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNotes.map((note) => {
              const theme = NOTE_COLORS[note.color] || NOTE_COLORS.slate;
              const isBeingEdited = editingId === note.id;
              const isConfirmingDelete = confirmDeleteId === note.id;
              const wasEdited = note.updatedAt && note.updatedAt !== note.createdAt;

              return (
                <article
                  key={note.id}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:shadow-md ${
                    theme.bg
                  } ${theme.border} ${
                    isBeingEdited ? 'ring-2 ring-indigo-500 shadow-md' : ''
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-snug break-words">
                        {note.title}
                      </h2>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${theme.accent}`}
                      />
                    </div>

                    {note.content && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
                        {note.content}
                      </p>
                    )}
                  </div>

                  {/* Card Footer: Timestamp & Actions */}
                  <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {wasEdited ? 'Edited ' : ''}
                        {formatTimestamp(note.updatedAt || note.createdAt)}
                      </span>
                    </div>

                    {/* Action Buttons or Inline Delete Confirmation */}
                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(note.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors cursor-pointer"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(note)}
                          className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer"
                          title="Edit note"
                          aria-label={`Edit ${note.title}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(note.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          title="Delete note"
                          aria-label={`Delete ${note.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          /* Empty State */
          <section className="text-center py-16 px-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
              <StickyNote className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {notes.length === 0 ? 'No notes yet' : 'No matching notes found'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-5">
              {notes.length === 0
                ? 'Create your first note above. All changes are automatically stored in your browser.'
                : 'Try clearing your search query or selecting a different color filter.'}
            </p>
            {notes.length === 0 ? (
              <button
                type="button"
                onClick={() => focusEditorInput('title')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Write Your First Note
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setColorFilter('all');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}