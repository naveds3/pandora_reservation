import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Palette,
  Highlighter,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Table,
  Link2,
  Unlink,
  Undo2,
  Redo2,
  RemoveFormatting,
  Minus,
  Plus,
  Check,
  X
} from 'lucide-react';

const TEXT_COLORS = [
  { label: 'Charcoal (Default)', value: '#111827' },
  { label: 'Pandora Red', value: '#c9192e' },
  { label: 'Emerald Green', value: '#059669' },
  { label: 'Royal Blue', value: '#1d4ed8' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Muted Gray', value: '#6b7280' }
];

const HIGHLIGHT_COLORS = [
  { label: 'None', value: 'transparent' },
  { label: 'Soft Yellow', value: '#fef08a' },
  { label: 'Soft Green', value: '#dcfce7' },
  { label: 'Soft Rose', value: '#fee2e2' },
  { label: 'Soft Blue', value: '#dbeafe' }
];

function escapeHtmlText(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function GlossaryRichEditor({ initialHtml, onChange }) {
  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const lastHtmlRef = useRef(null);

  const [activePopover, setActivePopover] = useState(null); // 'color' | 'highlight' | 'table' | 'link' | null
  const [selectedTextColor, setSelectedTextColor] = useState('#c9192e');
  const [blockType, setBlockType] = useState('P');

  // Table insertion controls
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(2);
  const [tableHasHeader, setTableHasHeader] = useState(true);

  // URL insertion controls
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('https://');

  // Initialize editor HTML only on mount or when an external reset supplies new HTML
  useEffect(() => {
    const nextHtml = initialHtml || '';
    if (editorRef.current && nextHtml !== lastHtmlRef.current) {
      editorRef.current.innerHTML = nextHtml;
      lastHtmlRef.current = nextHtml;
    }
  }, [initialHtml]);

  const emitChange = () => {
    if (editorRef.current) {
      const currentHtml = editorRef.current.innerHTML;
      lastHtmlRef.current = currentHtml;
      if (onChange) {
        onChange(currentHtml);
      }
    }
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current) {
      const range = sel.getRangeAt(0);
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
      }
    }
  };

  const restoreSelection = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const execCommand = (command, value = null) => {
    restoreSelection();
    document.execCommand(command, false, value);
    saveSelection();
    emitChange();
  };

  const handleHeadingChange = (e) => {
    const tag = e.target.value;
    setBlockType(tag);
    execCommand('formatBlock', tag);
  };

  const togglePopover = (name) => {
    saveSelection();
    if (activePopover === name) {
      setActivePopover(null);
      return;
    }

    if (name === 'link') {
      const sel = window.getSelection();
      const selected = sel ? sel.toString().trim() : '';
      setLinkText(selected);
      setLinkUrl('https://');
    }

    setActivePopover(name);
  };

  const handleApplyTextColor = (color) => {
    setSelectedTextColor(color);
    execCommand('foreColor', color);
    setActivePopover(null);
  };

  const handleApplyHighlight = (color) => {
    execCommand('hiliteColor', color);
    setActivePopover(null);
  };

  const handleInsertTable = () => {
    const rows = Math.max(1, Math.min(20, Number(tableRows) || 3));
    const cols = Math.max(1, Math.min(8, Number(tableCols) || 2));

    let html = '<table>';
    if (tableHasHeader) {
      html += '<thead><tr>';
      for (let c = 0; c < cols; c++) {
        html += `<th>${c === 0 ? 'Term' : c === 1 ? 'Definition' : `Column ${c + 1}`}</th>`;
      }
      html += '</tr></thead>';
    }

    html += '<tbody>';
    const bodyRows = tableHasHeader ? Math.max(1, rows - 1) : rows;
    for (let r = 0; r < bodyRows; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        html += `<td>${c === 0 ? '<strong>New Term</strong>' : 'Add explanation here...'}</td>`;
      }
      html += '</tr>';
    }
    html += '</tbody></table><p><br /></p>';

    restoreSelection();
    document.execCommand('insertHTML', false, html);
    saveSelection();
    emitChange();
    setActivePopover(null);
  };

  const handleAddRowToCurrentTable = () => {
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let node = sel.anchorNode;
    while (node && node !== editorRef.current && node.nodeName !== 'TABLE') {
      node = node.parentNode;
    }
    if (node && node.nodeName === 'TABLE') {
      const tbody = node.querySelector('tbody') || node;
      const firstRow = node.querySelector('tr');
      const colCount = firstRow ? firstRow.children.length : 2;
      const tr = document.createElement('tr');
      for (let c = 0; c < colCount; c++) {
        const td = document.createElement('td');
        td.innerHTML = c === 0 ? '<strong>New Term</strong>' : 'Description...';
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
      emitChange();
    }
  };

  const handleInsertLink = () => {
    let cleanUrl = linkUrl.trim();
    if (!cleanUrl || cleanUrl === 'https://') {
      setActivePopover(null);
      return;
    }
    if (!/^https?:\/\//i.test(cleanUrl) && !cleanUrl.startsWith('mailto:')) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const displayLabel = linkText.trim() || cleanUrl;
    const anchorHtml = `<a href="${escapeHtmlText(cleanUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtmlText(displayLabel)}</a>&nbsp;`;

    restoreSelection();
    document.execCommand('insertHTML', false, anchorHtml);
    saveSelection();
    emitChange();
    setActivePopover(null);
  };

  const handleInsertCallout = () => {
    const calloutHtml = `<blockquote><strong>Note for Pandora Users:</strong> Add a helpful tip or business rule reminder here.</blockquote><p><br /></p>`;
    restoreSelection();
    document.execCommand('insertHTML', false, calloutHtml);
    saveSelection();
    emitChange();
  };

  return (
    <div className="glossary-editor-shell">
      {/* Rich Content Editor Toolbar */}
      <div className="editor-toolbar" role="toolbar" aria-label="Glossary content formatting toolbar">
        {/* Block Format */}
        <div className="toolbar-group">
          <select
            className="editor-heading-select"
            value={blockType}
            onChange={handleHeadingChange}
            onMouseDown={saveSelection}
            title="Text Style"
            aria-label="Text Style"
          >
            <option value="P">Paragraph</option>
            <option value="H2">Heading 2</option>
            <option value="H3">Heading 3</option>
          </select>
        </div>

        <div className="toolbar-divider" />

        {/* Basic Formatting: Bold, Italic, Underline, Strikethrough */}
        <div className="toolbar-group">
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}
            title="Bold (Ctrl+B)"
            aria-label="Bold"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}
            title="Italic (Ctrl+I)"
            aria-label="Italic"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}
            title="Underline (Ctrl+U)"
            aria-label="Underline"
          >
            <Underline size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('strikeThrough'); }}
            title="Strikethrough"
            aria-label="Strikethrough"
          >
            <Strikethrough size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Text Color & Highlight Color */}
        <div className="toolbar-group toolbar-popover-anchor">
          <button
            type="button"
            className={`editor-tool-btn ${activePopover === 'color' ? 'active' : ''}`}
            onMouseDown={(e) => { e.preventDefault(); togglePopover('color'); }}
            title="Text Colour"
            aria-label="Text Colour"
          >
            <Palette size={15} />
            <span className="color-indicator-bar" style={{ backgroundColor: selectedTextColor }} />
          </button>

          {activePopover === 'color' && (
            <div className="editor-popover color-popover fade-in">
              <div className="popover-header">
                <span>Text Colour</span>
                <button type="button" className="popover-close" onClick={() => setActivePopover(null)}>
                  <X size={13} />
                </button>
              </div>
              <div className="color-swatches-grid">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className="color-swatch-btn"
                    style={{ backgroundColor: c.value }}
                    title={c.label}
                    onMouseDown={(e) => { e.preventDefault(); handleApplyTextColor(c.value); }}
                  />
                ))}
              </div>
              <div className="custom-color-row">
                <label htmlFor="custom-text-color">Custom:</label>
                <input
                  id="custom-text-color"
                  type="color"
                  value={selectedTextColor}
                  onChange={(e) => handleApplyTextColor(e.target.value)}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            className={`editor-tool-btn ${activePopover === 'highlight' ? 'active' : ''}`}
            onMouseDown={(e) => { e.preventDefault(); togglePopover('highlight'); }}
            title="Highlight Colour"
            aria-label="Highlight Colour"
          >
            <Highlighter size={15} />
          </button>

          {activePopover === 'highlight' && (
            <div className="editor-popover highlight-popover fade-in">
              <div className="popover-header">
                <span>Highlight Colour</span>
                <button type="button" className="popover-close" onClick={() => setActivePopover(null)}>
                  <X size={13} />
                </button>
              </div>
              <div className="color-swatches-grid">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    className={`color-swatch-btn ${c.value === 'transparent' ? 'swatch-none' : ''}`}
                    style={{ backgroundColor: c.value === 'transparent' ? '#ffffff' : c.value }}
                    title={c.label}
                    onMouseDown={(e) => { e.preventDefault(); handleApplyHighlight(c.value); }}
                  >
                    {c.value === 'transparent' && <X size={11} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="toolbar-divider" />

        {/* Lists & Alignment */}
        <div className="toolbar-group">
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('insertUnorderedList'); }}
            title="Bullet List"
            aria-label="Bullet List"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('insertOrderedList'); }}
            title="Numbered List"
            aria-label="Numbered List"
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('justifyLeft'); }}
            title="Align Left"
            aria-label="Align Left"
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('justifyCenter'); }}
            title="Align Center"
            aria-label="Align Center"
          >
            <AlignCenter size={15} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('justifyRight'); }}
            title="Align Right"
            aria-label="Align Right"
          >
            <AlignRight size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Insert Table & URL */}
        <div className="toolbar-group toolbar-popover-anchor">
          <button
            type="button"
            className={`editor-tool-btn editor-tool-labeled ${activePopover === 'table' ? 'active' : ''}`}
            onMouseDown={(e) => { e.preventDefault(); togglePopover('table'); }}
            title="Insert Table"
          >
            <Table size={14} />
            <span>Table</span>
          </button>

          {activePopover === 'table' && (
            <div className="editor-popover table-popover fade-in">
              <div className="popover-header">
                <span>Insert Glossary Table</span>
                <button type="button" className="popover-close" onClick={() => setActivePopover(null)}>
                  <X size={13} />
                </button>
              </div>
              <div className="popover-grid-inputs">
                <label>
                  Rows
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={tableRows}
                    onChange={(e) => setTableRows(e.target.value)}
                  />
                </label>
                <label>
                  Columns
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={tableCols}
                    onChange={(e) => setTableCols(e.target.value)}
                  />
                </label>
              </div>
              <label className="popover-checkbox-row">
                <input
                  type="checkbox"
                  checked={tableHasHeader}
                  onChange={(e) => setTableHasHeader(e.target.checked)}
                />
                <span>Include header row</span>
              </label>
              <div className="popover-actions">
                <button
                  type="button"
                  className="btn-popover-secondary"
                  onClick={handleAddRowToCurrentTable}
                  title="Place cursor inside an existing table to append a row"
                >
                  <Plus size={12} /> Add Row to Current
                </button>
                <button
                  type="button"
                  className="btn-popover-primary"
                  onClick={handleInsertTable}
                >
                  <Check size={12} /> Insert Table
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            className={`editor-tool-btn editor-tool-labeled ${activePopover === 'link' ? 'active' : ''}`}
            onMouseDown={(e) => { e.preventDefault(); togglePopover('link'); }}
            title="Insert URL Link"
          >
            <Link2 size={14} />
            <span>URL</span>
          </button>

          {activePopover === 'link' && (
            <div className="editor-popover link-popover fade-in">
              <div className="popover-header">
                <span>Insert URL Link</span>
                <button type="button" className="popover-close" onClick={() => setActivePopover(null)}>
                  <X size={13} />
                </button>
              </div>
              <div className="popover-stack-inputs">
                <label>
                  Link Text
                  <input
                    type="text"
                    placeholder="e.g. Pandora Operations Wiki"
                    value={linkText}
                    onChange={(e) => setLinkText(e.target.value)}
                  />
                </label>
                <label>
                  Destination URL
                  <input
                    type="url"
                    placeholder="https://example.com"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleInsertLink();
                      }
                    }}
                  />
                </label>
              </div>
              <div className="popover-actions">
                <button
                  type="button"
                  className="btn-popover-secondary"
                  onClick={() => setActivePopover(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-popover-primary"
                  onClick={handleInsertLink}
                >
                  <Check size={12} /> Insert Link
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('unlink'); }}
            title="Remove Link"
            aria-label="Remove Link"
          >
            <Unlink size={14} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Extras: Callout, Divider, Clear, Undo/Redo */}
        <div className="toolbar-group">
          <button
            type="button"
            className="editor-tool-btn editor-tool-labeled"
            onMouseDown={(e) => { e.preventDefault(); handleInsertCallout(); }}
            title="Insert Note Callout"
          >
            <span>Note</span>
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('insertHorizontalRule'); }}
            title="Insert Divider Line"
            aria-label="Insert Divider Line"
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}
            title="Clear Formatting"
            aria-label="Clear Formatting"
          >
            <RemoveFormatting size={14} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('undo'); }}
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className="editor-tool-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('redo'); }}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 size={14} />
          </button>
        </div>
      </div>

      {/* Editable Rich Content Canvas */}
      <div
        ref={editorRef}
        dir="ltr"
        className="glossary-editor-surface glossary-prose"
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        aria-label="Glossary content editor"
      />
    </div>
  );
}
