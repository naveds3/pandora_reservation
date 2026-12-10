import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  SlidersHorizontal,
  PackageCheck,
  Database,
  Layers,
  Search,
  ArrowLeft,
  ArrowRight,
  Pencil,
  Save,
  X,
  RotateCcw,
  Plus,
  Clock,
  User,
  FileText,
  Sparkles,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import GlossaryRichEditor from './GlossaryRichEditor';
import { initialUserGuideSections, sanitizeGlossaryHtml } from '../data/userGuideData';

const ICON_MAP = {
  SlidersHorizontal,
  PackageCheck,
  Database,
  Layers,
  BookOpen,
  FileText
};

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function UserGuideView({
  sections,
  selectedSectionId,
  onSelectSection,
  onSaveSection,
  onAddSection,
  onResetSection,
  onDeleteSection,
  isAdmin = true
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [editorInitialHtml, setEditorInitialHtml] = useState('');
  const [draftHtml, setDraftHtml] = useState('');
  const [editorSessionKey, setEditorSessionKey] = useState(0);

  // Add New Section modal state
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newCategory, setNewCategory] = useState('Portal Module');

  // Admin Delete Confirmation state
  const [pendingDeleteSection, setPendingDeleteSection] = useState(null);

  const activeSection = useMemo(
    () => sections.find((s) => s.id === selectedSectionId) || null,
    [sections, selectedSectionId]
  );

  const isBuiltInSection = useMemo(
    () => (activeSection ? initialUserGuideSections.some((s) => s.id === activeSection.id) : false),
    [activeSection]
  );

  const filteredSections = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((section) => {
      const plainBody = stripHtmlTags(section.content).toLowerCase();
      return (
        section.title.toLowerCase().includes(q) ||
        section.subtitle.toLowerCase().includes(q) ||
        section.category.toLowerCase().includes(q) ||
        plainBody.includes(q)
      );
    });
  }, [sections, searchTerm]);

  const handleOpenSection = (sectionId) => {
    setIsEditing(false);
    onSelectSection(sectionId);
  };

  const handleStartEdit = () => {
    if (!activeSection) return;
    setDraftTitle(activeSection.title);
    setDraftSubtitle(activeSection.subtitle);
    setEditorInitialHtml(activeSection.content);
    setDraftHtml(activeSection.content);
    setEditorSessionKey((k) => k + 1);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    if (!activeSection) return;
    const sanitized = sanitizeGlossaryHtml(draftHtml);
    onSaveSection(activeSection.id, {
      title: draftTitle.trim() || activeSection.title,
      subtitle: draftSubtitle.trim() || activeSection.subtitle,
      content: sanitized
    });
    setIsEditing(false);
  };

  const handleResetToDefault = () => {
    if (!activeSection || !isBuiltInSection) return;
    const defaultSection = initialUserGuideSections.find((s) => s.id === activeSection.id);
    if (!defaultSection) return;
    onResetSection(activeSection.id);
    setDraftTitle(defaultSection.title);
    setDraftSubtitle(defaultSection.subtitle);
    setEditorInitialHtml(defaultSection.content);
    setDraftHtml(defaultSection.content);
    setEditorSessionKey((k) => k + 1);
  };

  const handleCreateNewSection = (e) => {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;

    const id = `${trimmedTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const starterContent = `
      <h2>${trimmedTitle} — Page Guide &amp; Glossary</h2>
      <p>Explain the purpose of the <strong>${trimmedTitle}</strong> screen and define the key terminologies used for Pandora business users.</p>
      <table>
        <thead>
          <tr>
            <th>Term / Column</th>
            <th>Plain-Language Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Sample Term</strong></td>
            <td>Add a clear definition here...</td>
          </tr>
        </tbody>
      </table>
    `;

    const created = {
      id,
      title: trimmedTitle,
      subtitle: newSubtitle.trim() || `Terminology guide and glossary for ${trimmedTitle}`,
      category: newCategory.trim() || 'Portal Module',
      icon: 'FileText',
      badge: 'Custom Guide',
      lastUpdated: new Date().toLocaleString(),
      updatedBy: 'Naved Siddiqui',
      content: starterContent
    };

    onAddSection(created);
    setNewTitle('');
    setNewSubtitle('');
    setNewCategory('Portal Module');
    setIsAddingSection(false);

    // Open directly in Edit mode so the Admin can author the glossary immediately
    setDraftTitle(created.title);
    setDraftSubtitle(created.subtitle);
    setEditorInitialHtml(created.content);
    setDraftHtml(created.content);
    setEditorSessionKey((k) => k + 1);
    setIsEditing(true);
  };

  const handleRequestDelete = (section, e) => {
    if (e) e.stopPropagation();
    if (!isAdmin || !section) return;
    setPendingDeleteSection(section);
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteSection || !onDeleteSection) return;
    onDeleteSection(pendingDeleteSection.id);
    setPendingDeleteSection(null);
    setIsEditing(false);
  };

  const renderDeleteConfirmModal = () => {
    if (!pendingDeleteSection) return null;
    return (
      <div className="modal-backdrop" onClick={() => setPendingDeleteSection(null)}>
        <div
          className="modal-card guide-delete-modal fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-guide-modal-title"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <div className="flex-align">
              <AlertTriangle size={18} className="delete-modal-icon" />
              <h3 id="delete-guide-modal-title" className="modal-title">Delete Page Guide (Admin)</h3>
            </div>
            <button
              type="button"
              className="close-btn"
              onClick={() => setPendingDeleteSection(null)}
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>
          </div>
          <div className="modal-body guide-delete-modal-body">
            <p>
              Are you sure you want to permanently delete the page guide{' '}
              <strong>&ldquo;{pendingDeleteSection.title}&rdquo;</strong>?
            </p>
            <p className="guide-delete-subnote">
              This will remove the guide and its glossary content from the IIS App User Guide directory.
            </p>
          </div>
          <div className="modal-footer guide-delete-modal-footer">
            <button
              type="button"
              className="btn btn-outline-gray"
              onClick={() => setPendingDeleteSection(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-guide-danger-solid"
              onClick={handleConfirmDelete}
            >
              <Trash2 size={14} />
              <span>Delete Page Guide</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- VIEW 1: PORTAL SECTIONS HUB (DIRECTORY) ---
  if (!activeSection) {
    return (
      <div className="stock-view-container user-guide-page fade-in">
        <div className="page-header page-header-with-toggle">
          <div className="page-header-left">
            <div className="guide-eyebrow">
              <BookOpen size={14} />
              <span>PANDORA KNOWLEDGE BASE &amp; GLOSSARY</span>
            </div>
            <h1 className="page-title">IIS App User Guide</h1>
            <p className="page-subtitle">
              Select any portal page below to understand IIS terminologies, column definitions, and business logic in plain language.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              className="btn btn-guide-primary"
              onClick={() => setIsAddingSection(true)}
            >
              <Plus size={15} />
              <span>Add Page Guide (Admin)</span>
            </button>
          )}
        </div>

        {/* Search & Helper Banner */}
        <div className="guide-search-bar-card">
          <div className="guide-search-input-wrap">
            <Search size={16} className="guide-search-icon" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search any IIS term, acronym, or page (e.g., OMS, C&C, On Hand, ATP, Bypass, SFS)..."
              className="guide-search-input"
            />
            {searchTerm && (
              <button
                type="button"
                className="guide-search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="guide-admin-hint">
            <Sparkles size={14} />
            <span>Admins can open any section and click <strong>Edit Glossary</strong> to format text, colours, tables &amp; URLs.</span>
          </div>
        </div>

        {/* Add New Guide Inline Form */}
        {isAddingSection && (
          <form className="new-guide-form-card fade-in" onSubmit={handleCreateNewSection}>
            <div className="new-guide-form-header">
              <h3>Create New Portal Page Guide</h3>
              <button type="button" className="close-btn-sm" onClick={() => setIsAddingSection(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="new-guide-form-grid">
              <label>
                Portal Page / Section Name *
                <input
                  type="text"
                  required
                  placeholder="e.g. Store Replenishment"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </label>
              <label>
                Category
                <input
                  type="text"
                  placeholder="e.g. Fulfillment Module"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                />
              </label>
              <label className="full-width">
                Short Description
                <input
                  type="text"
                  placeholder="Briefly summarize what terminologies this page covers..."
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                />
              </label>
            </div>
            <div className="new-guide-form-actions">
              <button type="button" className="btn btn-outline-gray" onClick={() => setIsAddingSection(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-guide-primary">
                <Plus size={14} /> Create &amp; Open Editor
              </button>
            </div>
          </form>
        )}

        {/* Section Directory Grid */}
        {filteredSections.length === 0 ? (
          <div className="guide-empty-state">
            <BookOpen size={32} />
            <h3>No matching glossary sections found</h3>
            <p>Try searching another keyword like &ldquo;OMS&rdquo;, &ldquo;Reservation&rdquo;, &ldquo;C&amp;C&rdquo;, or &ldquo;ATP&rdquo;.</p>
          </div>
        ) : (
          <div className="guide-sections-grid">
            {filteredSections.map((section) => {
              const Icon = ICON_MAP[section.icon] || FileText;
              return (
                <div
                  key={section.id}
                  role="button"
                  tabIndex={0}
                  className="guide-section-card"
                  onClick={() => handleOpenSection(section.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenSection(section.id);
                    }
                  }}
                >
                  <div className="guide-card-top-row">
                    <div className="guide-card-icon-wrap">
                      <Icon size={20} />
                    </div>
                    <div className="guide-card-top-right">
                      <span className="guide-category-badge">{section.category}</span>
                      {isAdmin && (
                        <button
                          type="button"
                          className="guide-card-delete-btn"
                          onClick={(e) => handleRequestDelete(section, e)}
                          title={`Delete "${section.title}" Page Guide (Admin only)`}
                          aria-label={`Delete ${section.title} page guide`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="guide-card-body">
                    <h3 className="guide-card-title">{section.title}</h3>
                    <p className="guide-card-subtitle">{section.subtitle}</p>
                  </div>

                  <div className="guide-card-footer">
                    <span className="guide-card-updated">
                      <Clock size={12} /> Updated {section.lastUpdated}
                    </span>
                    <span className="guide-card-cta">
                      Open Glossary <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {renderDeleteConfirmModal()}
      </div>
    );
  }

  // --- VIEW 2: SELECTED SECTION GUIDE / GLOSSARY PAGE (READER OR ADMIN EDITOR) ---
  const ActiveIcon = ICON_MAP[activeSection.icon] || FileText;

  return (
    <div className="stock-view-container user-guide-page fade-in">
      {/* Breadcrumb & Quick Portal Section Switcher */}
      <div className="guide-detail-topbar">
        <button
          type="button"
          className="guide-back-btn"
          onClick={() => handleOpenSection(null)}
        >
          <ArrowLeft size={15} />
          <span>All Portal Guides</span>
        </button>

        <div className="guide-quick-switcher" role="tablist" aria-label="Portal guide sections">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              role="tab"
              aria-selected={section.id === activeSection.id}
              className={`guide-switcher-pill ${section.id === activeSection.id ? 'active' : ''}`}
              onClick={() => handleOpenSection(section.id)}
            >
              {section.title}
            </button>
          ))}
        </div>
      </div>

      {/* Article Header Card */}
      <div className="guide-article-header-card">
        <div className="guide-article-header-left">
          <div className="guide-article-icon">
            <ActiveIcon size={22} />
          </div>
          <div className="guide-article-title-wrap">
            <div className="guide-article-badges">
              <span className="guide-category-badge">{activeSection.category}</span>
              {isEditing && <span className="guide-editing-badge">Admin Editor Mode</span>}
            </div>

            {isEditing ? (
              <div className="guide-meta-edit-fields">
                <input
                  type="text"
                  className="guide-title-edit-input"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Section Title"
                  aria-label="Section Title"
                />
                <input
                  type="text"
                  className="guide-subtitle-edit-input"
                  value={draftSubtitle}
                  onChange={(e) => setDraftSubtitle(e.target.value)}
                  placeholder="Short description of this portal section"
                  aria-label="Section Subtitle"
                />
              </div>
            ) : (
              <>
                <h1 className="guide-article-title">{activeSection.title}</h1>
                <p className="guide-article-subtitle">{activeSection.subtitle}</p>
              </>
            )}

            <div className="guide-article-meta">
              <span><User size={12} /> Last edited by <strong>{activeSection.updatedBy}</strong></span>
              <span>•</span>
              <span><Clock size={12} /> {activeSection.lastUpdated}</span>
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="guide-article-actions">
            {!isEditing ? (
              <>
                <button
                  type="button"
                  className="btn btn-guide-danger"
                  onClick={() => handleRequestDelete(activeSection)}
                  title="Delete this Page Guide (Admin only)"
                >
                  <Trash2 size={14} />
                  <span>Delete Guide (Admin)</span>
                </button>
                <button
                  type="button"
                  className="btn btn-guide-primary"
                  onClick={handleStartEdit}
                >
                  <Pencil size={14} />
                  <span>Edit Glossary (Admin)</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-guide-danger"
                  onClick={() => handleRequestDelete(activeSection)}
                  title="Delete this Page Guide (Admin only)"
                >
                  <Trash2 size={13} />
                  <span>Delete Guide</span>
                </button>
                {isBuiltInSection && (
                  <button
                    type="button"
                    className="btn btn-outline-gray"
                    onClick={handleResetToDefault}
                    title="Restore default glossary template for this section"
                  >
                    <RotateCcw size={13} />
                    <span>Reset Default</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline-gray"
                  onClick={handleCancelEdit}
                >
                  <X size={14} />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  className="btn btn-guide-save"
                  onClick={handleSaveEdit}
                >
                  <Save size={14} />
                  <span>Save Glossary</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Article Body: Reader Mode vs Rich Content Editor */}
      {isEditing ? (
        <div className="guide-editor-container fade-in">
          <div className="guide-editor-banner">
            <strong>Admin Content Editor Active:</strong> Use the toolbar below to apply <em>Bold</em>, <em>Italic</em>, <em>Text/Highlight Colours</em>, insert formatted <em>Tables</em>, or add clickable <em>URLs</em>. Click <strong>Save Glossary</strong> when done.
          </div>
          <GlossaryRichEditor
            key={`${activeSection.id}-${editorSessionKey}`}
            initialHtml={editorInitialHtml}
            onChange={setDraftHtml}
          />
        </div>
      ) : (
        <div className="guide-reader-card fade-in">
          <div
            className="glossary-prose"
            dangerouslySetInnerHTML={{ __html: sanitizeGlossaryHtml(activeSection.content) }}
          />
        </div>
      )}

      {renderDeleteConfirmModal()}
    </div>
  );
}
