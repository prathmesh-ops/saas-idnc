"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  List, 
  ListOrdered, 
  Link, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  AlignJustify,
  Quote,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Table,
  Palette,
  Highlighter,
  Undo,
  Redo,
  ChevronDown,
  Eye,
  Edit3,
  Plus,
  Minus,
  Type,
  Superscript,
  Subscript
} from "lucide-react";
import { Button } from "./button";

interface AdvancedRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  height?: string;
  rows?: number;
  disabled?: boolean;
}

export function AdvancedRichTextEditor({ 
  value, 
  onChange, 
  placeholder = "Enter content...", 
  className = "",
  height = "400px",
  rows = 4,
  disabled = false
}: AdvancedRichTextEditorProps) {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showTableDialog, setShowTableDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [textColor, setTextColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");

  useEffect(() => {
    if (editorRef.current && !isPreviewMode) {
      const currentContent = editorRef.current.innerHTML;
      // Only update if the content is actually different
      if (currentContent !== value) {
        // Save cursor position
        const selection = window.getSelection();
        let range: Range | null = null;
        let startOffset = 0;
        let endOffset = 0;
        
        if (selection && selection.rangeCount > 0) {
          range = selection.getRangeAt(0);
          startOffset = range.startOffset;
          endOffset = range.endOffset;
        }
        
        editorRef.current.innerHTML = value || '<p><br></p>';
        
        // Restore cursor position if possible
        if (range && editorRef.current.firstChild) {
          try {
            const newRange = document.createRange();
            const textNode = editorRef.current.firstChild as HTMLElement;
            if (textNode.firstChild) {
              newRange.setStart(textNode.firstChild, Math.min(startOffset, textNode.firstChild.textContent?.length || 0));
              newRange.setEnd(textNode.firstChild, Math.min(endOffset, textNode.firstChild.textContent?.length || 0));
              selection?.removeAllRanges();
              selection?.addRange(newRange);
            }
          } catch (e) {
            // If cursor restoration fails, just focus at the end
            editorRef.current.focus();
            if (editorRef.current.lastChild) {
              const range = document.createRange();
              range.selectNodeContents(editorRef.current.lastChild);
              range.collapse(false);
              selection?.removeAllRanges();
              selection?.addRange(range);
            }
          }
        }
      }
    }
  }, [value, isPreviewMode]);

  const execCommand = (command: string, value?: string) => {
    // Focus the editor before executing command
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand(command, false, value);
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Handle Enter key for better line breaks
    if (e.key === 'Enter') {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const br = document.createElement('br');
        range.insertNode(br);
        range.setStartAfter(br);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
        e.preventDefault();
        onChange(editorRef.current?.innerHTML || '');
      }
    }
  };

  const insertLink = () => {
    if (linkUrl) {
      const selection = window.getSelection();
      const selectedText = selection ? selection.toString() : linkText;
      if (selectedText) {
        execCommand("createLink", linkUrl);
      } else {
        execCommand("insertHTML", `<a href="${linkUrl}" target="_blank" rel="noopener noreferrer">${linkText || linkUrl}</a>`);
      }
      setLinkUrl("");
      setLinkText("");
      setShowLinkDialog(false);
    }
  };

  const insertImage = () => {
    if (imageUrl) {
      execCommand("insertHTML", `<img src="${imageUrl}" alt="${imageAlt}" style="max-width: 100%; height: auto;" />`);
      setImageUrl("");
      setImageAlt("");
      setShowImageDialog(false);
    }
  };

  const insertTable = () => {
    let tableHTML = '<table border="1" style="border-collapse: collapse; width: 100%;">';
    for (let i = 0; i < tableRows; i++) {
      tableHTML += '<tr>';
      for (let j = 0; j < tableCols; j++) {
        tableHTML += '<td style="padding: 8px; border: 1px solid #ddd;">Cell</td>';
      }
      tableHTML += '</tr>';
    }
    tableHTML += '</table>';
    execCommand("insertHTML", tableHTML);
    setShowTableDialog(false);
  };

  const changeTextColor = (color: string) => {
    execCommand("foreColor", color);
    setTextColor(color);
    setShowColorPicker(false); // Hide color picker after selection
  };

  const changeBgColor = (color: string) => {
    execCommand("hiliteColor", color);
    setBgColor(color);
    setShowColorPicker(false); // Hide color picker after selection
  };

  const formatBlock = (tag: string) => {
    execCommand("formatBlock", tag);
  };

  const insertList = (ordered: boolean) => {
    if (!editorRef.current) return;
    
    editorRef.current.focus();
    const command = ordered ? "insertOrderedList" : "insertUnorderedList";
    
    // Execute the command directly
    document.execCommand(command, false);
    
    // Update the content
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const getPlainText = (html: string) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || "";
  };

  const wordCount = getPlainText(value).split(/\s+/).filter(word => word.length > 0).length;

  interface ToolbarButton {
  icon: any;
  command?: string | (() => void);
  value?: string;
  title: string;
  custom?: boolean;
}

interface ToolbarGroup {
  title: string;
  buttons: ToolbarButton[];
}

const formattingGroups: ToolbarGroup[] = [
    {
      title: "Text Formatting",
      buttons: [
        { icon: Bold, command: "bold", title: "Bold" },
        { icon: Italic, command: "italic", title: "Italic" },
        { icon: Underline, command: "underline", title: "Underline" },
        { icon: Strikethrough, command: "strikeThrough", title: "Strikethrough" },
        { icon: Superscript, command: "superscript", title: "Superscript" },
        { icon: Subscript, command: "subscript", title: "Subscript" },
      ]
    },
    // {
    //   title: "Headings",
    //   buttons: [
    //     { icon: Heading1, command: () => formatBlock("h1"), title: "Heading 1", custom: true },
    //     { icon: Heading2, command: () => formatBlock("h2"), title: "Heading 2", custom: true },
    //     { icon: Heading3, command: () => formatBlock("h3"), title: "Heading 3", custom: true },
    //     { icon: Type, command: () => formatBlock("p"), title: "Paragraph", custom: true },
    //   ]
    // },
    // {
    //   title: "Alignment",
    //   buttons: [
    //     { icon: AlignLeft, command: "justifyLeft", title: "Align Left" },
    //     { icon: AlignCenter, command: "justifyCenter", title: "Align Center" },
    //     { icon: AlignRight, command: "justifyRight", title: "Align Right" },
    //     { icon: AlignJustify, command: "justifyFull", title: "Justify" },
    //   ]
    // },
    // {
    //   title: "Lists",
    //   buttons: [
    //     { icon: List, command: () => insertList(false), title: "Bullet List", custom: true },
    //     { icon: ListOrdered, command: () => insertList(true), title: "Numbered List", custom: true },
    //   ]
    // },
    {
      title: "Insert",
      buttons: [
        { icon: Link, command: () => setShowLinkDialog(true), title: "Insert Link", custom: true },
        { icon: Image, command: () => setShowImageDialog(true), title: "Insert Image", custom: true },
        // { icon: Table, command: () => setShowTableDialog(true), title: "Insert Table", custom: true },
        // { icon: Quote, command: "formatBlock", value: "blockquote", title: "Blockquote" },
        // { icon: Code, command: "formatBlock", value: "pre", title: "Code Block" },
      ]
    },
    // {
    //   title: "Colors",
    //   buttons: [
    //     { icon: Palette, command: () => setShowColorPicker(!showColorPicker), title: "Text Color", custom: true },
    //     { icon: Highlighter, command: () => changeBgColor(bgColor), title: "Highlight" },
    //   ]
    // },
    {
      title: "History",
      buttons: [
        { icon: Undo, command: "undo", title: "Undo" },
        { icon: Redo, command: "redo", title: "Redo" },
      ]
    }
  ];

  return (
    <>
      <style jsx>{`
        .rich-editor ul, .rich-editor-container ul {
          list-style-type: none;
          margin-left: 0;
          margin-bottom: 10px;
          padding-left: 0;
        }
        .rich-editor ol {
          list-style-type: decimal;
          margin-left: 20px;
          margin-bottom: 10px;
        }
        .rich-editor ul li {
          margin-bottom: 8px;
          line-height: 1.6;
          min-height: 1.6em;
          padding-left: 32px;
          position: relative;
        }
        .rich-editor ul li::before {
          content: "✓";
          position: absolute;
          left: 0;
          top: 2px;
          width: 20px;
          height: 20px;
          background-color: transparent;
          border: 2px solid #10b981;
          border-radius: 50%;
          color: #10b981;
          font-size: 11px;
          font-weight: bold;
          text-align: center;
          line-height: 18px;
        }
        .rich-editor ol li {
          margin-bottom: 5px;
          line-height: 1.6;
          min-height: 1.6em;
        }
        .rich-editor li:empty::after {
          content: " ";
          white-space: pre;
        }
        .rich-editor p {
          margin-bottom: 10px;
          line-height: 1.6;
        }
        .rich-editor h1, .rich-editor h2, .rich-editor h3 {
          margin-top: 20px;
          margin-bottom: 10px;
          font-weight: bold;
        }
        .rich-editor h1 { font-size: 2em; }
        .rich-editor h2 { font-size: 1.5em; }
        .rich-editor h3 { font-size: 1.17em; }
        .rich-editor blockquote {
          border-left: 4px solid #ddd;
          margin: 15px 0;
          padding: 10px 20px;
          background-color: #f9f9f9;
          font-style: italic;
        }
        .rich-editor pre {
          background-color: #f4f4f4;
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 10px;
          overflow-x: auto;
          font-family: monospace;
        }
        .rich-editor code {
          background-color: #f4f4f4;
          padding: 2px 4px;
          border-radius: 3px;
          font-family: monospace;
        }
        .rich-editor a {
          color: #0066cc;
          text-decoration: underline;
        }
        .rich-editor table {
          border-collapse: collapse;
          width: 100%;
          margin-bottom: 15px;
        }
        .rich-editor th, .rich-editor td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        .rich-editor th {
          background-color: #f2f2f2;
          font-weight: bold;
        }
      `}</style>
      <div className={`rich-editor-container border rounded-xl overflow-hidden ${className}`}>
        {/* Toolbar */}
      <div className="border-b bg-muted/50 p-2">
        <div className="flex flex-wrap gap-2">
          {formattingGroups.map((group) => (
            <div key={group.title} className="flex items-center gap-1 border-r pr-2 last:border-r-0">
              {group.buttons.map(({ icon: Icon, command, title, custom, value }) => (
                <Button
                  key={title}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => custom ? (command as () => void)() : execCommand(command as string, value)}
                  className="h-8 w-8 p-0 min-w-[32px] flex items-center justify-center"
                  title={title}
                  disabled={disabled}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                </Button>
              ))}
            </div>
          ))}
        </div>

        {/* Color Picker */}
        {showColorPicker && (
          <div className="border-t mt-2 pt-2 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm">Text:</label>
              <input
                type="color"
                value={textColor}
                onChange={(e) => changeTextColor(e.target.value)}
                className="w-8 h-8 border rounded cursor-pointer"
                disabled={disabled}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm">Background:</label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => changeBgColor(e.target.value)}
                className="w-8 h-8 border rounded cursor-pointer"
                disabled={disabled}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowColorPicker(false)}
              disabled={disabled}
            >
              Close
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between mt-2 pt-2 border-t">
          <div className="text-xs text-muted-foreground">
            {wordCount} words • {getPlainText(value).length} characters
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className="h-8 px-2"
            disabled={disabled}
          >
            {isPreviewMode ? <Edit3 className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
            {isPreviewMode ? "Edit" : "Preview"}
          </Button>
        </div>
      </div>

      {/* Editor/Preview */}
      <div style={{ height }} key={isPreviewMode ? 'preview' : 'edit'}>
        {isPreviewMode ? (
          <div className="rich-editor p-4 h-full overflow-auto prose prose-sm max-w-none">
            <div dangerouslySetInnerHTML={{ __html: value || '' }} />
            {!value && (
              <p className="text-muted-foreground italic">{placeholder}</p>
            )}
          </div>
        ) : (
          <div
            ref={editorRef}
            contentEditable={!disabled}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={(e) => {
              // Handle paste to strip unwanted formatting
              e.preventDefault();
              const text = e.clipboardData?.getData('text/html') || e.clipboardData?.getData('text/plain') || '';
              const cleanText = text.replace(/<[^>]*>/g, '');
              document.execCommand('insertText', false, cleanText);
            }}
            onFocus={() => {
              // Ensure proper focus handling
              if (editorRef.current && editorRef.current.innerHTML === '') {
                editorRef.current.innerHTML = '<p><br></p>';
              }
            }}
            className="rich-editor p-4 h-full overflow-auto focus:outline-none"
            style={{
              minHeight: height ? height : `${rows * 25}px`,
              lineHeight: '1.6',
              backgroundColor: disabled ? '#f9fafb' : 'transparent'
            }}
            suppressContentEditableWarning={true}
          />
        )}
      </div>

      {/* Link Dialog */}
      {showLinkDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Insert Link</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">URL</label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Text (optional)</label>
                <input
                  type="text"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Link text"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowLinkDialog(false);
                  setLinkUrl("");
                  setLinkText("");
                }}
              >
                Cancel
              </Button>
              <Button type="button" onClick={insertLink}>
                Insert Link
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Image Dialog */}
      {showImageDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Insert Image</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Alt Text</label>
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Image description"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowImageDialog(false);
                  setImageUrl("");
                  setImageAlt("");
                }}
              >
                Cancel
              </Button>
              <Button type="button" onClick={insertImage}>
                Insert Image
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Table Dialog */}
      {showTableDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Insert Table</h3>
            <div className="space-y-3">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Rows</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={tableRows}
                    onChange={(e) => setTableRows(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Columns</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={tableCols}
                    onChange={(e) => setTableCols(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowTableDialog(false)}
              >
                Cancel
              </Button>
              <Button type="button" onClick={insertTable}>
                Insert Table
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
