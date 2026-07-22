"use client";

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Link, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  ChevronDown,
  Eye,
  Edit3,
  Code,
  Palette,
  Image,
  Type,
  Heading1,
  Heading2,
  Heading3
} from "lucide-react";
import { Button } from "./button";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
}

const RichTextEditor = forwardRef<HTMLDivElement | null, RichTextEditorProps>(
  ({ 
    value, 
    onChange, 
    placeholder = "Enter content...", 
    className = "",
    rows = 4 
  }, ref) => {
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);
    const [showLinkDialog, setShowLinkDialog] = useState(false);
    const [linkUrl, setLinkUrl] = useState("");
    const [linkText, setLinkText] = useState("");
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [selectedColor, setSelectedColor] = useState("#000000");
    const [showImageDialog, setShowImageDialog] = useState(false);
    const [imageUrl, setImageUrl] = useState("");
    const [imageAlt, setImageAlt] = useState("");

    // Expose the editor's focus method to parent components
    //@ts-ignore
    useImperativeHandle(ref, () => editorRef.current || null, []);

  useEffect(() => {
    if (editorRef.current && !isPreviewMode) {
      editorRef.current.innerHTML = value;
    }
  }, [value, isPreviewMode]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const addLink = () => {
    if (linkUrl && linkText) {
      const selection = window.getSelection();
      if (selection && selection.toString()) {
        execCommand("createLink", linkUrl);
      } else {
        execCommand("insertHTML", `<a href="${linkUrl}" target="_blank">${linkText}</a>`);
      }
      setLinkUrl("");
      setLinkText("");
      setShowLinkDialog(false);
    }
  };

  const insertList = (ordered: boolean) => {
    execCommand(ordered ? "insertOrderedList" : "insertUnorderedList");
  };

  const insertCodeBlock = () => {
    const selection = window.getSelection();
    const selectedText = selection ? selection.toString() : "";
    execCommand("insertHTML", `<pre style="background-color: #f4f4f4; padding: 10px; border-radius: 5px; font-family: monospace; white-space: pre-wrap;"><code>${selectedText || "Code here"}</code></pre>`);
  };

  const insertHighlight = () => {
    const selection = window.getSelection();
    const selectedText = selection ? selection.toString() : "";
    execCommand("insertHTML", `<span style="background-color: yellow; padding: 2px 4px;">${selectedText || "Highlighted text"}</span>`);
  };

  const insertHeading = (level: 1 | 2 | 3) => {
    const selection = window.getSelection();
    const selectedText = selection ? selection.toString() : "";
    const tag = `h${level}`;
    const size = level === 1 ? "2em" : level === 2 ? "1.5em" : "1.2em";
    execCommand("insertHTML", `<${tag} style="font-size: ${size}; font-weight: bold; margin: 10px 0;">${selectedText || `Heading ${level}`}</${tag}>`);
  };

  const changeTextColor = (color: string) => {
    execCommand("foreColor", color);
    setShowColorPicker(false);
  };

  const changeBackgroundColor = (color: string) => {
    execCommand("hiliteColor", color);
    setShowColorPicker(false);
  };

  const insertImage = () => {
    if (imageUrl) {
      const imgHtml = `<img src="${imageUrl}" alt="${imageAlt || 'Image'}" style="max-width: 100%; height: auto; border-radius: 5px;" />`;
      execCommand("insertHTML", imgHtml);
      setImageUrl("");
      setImageAlt("");
      setShowImageDialog(false);
    }
  };

  const getPlainText = (html: string) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || "";
  };

  const toolbarButtons = [
    { icon: Bold, command: "bold", title: "Bold" },
    { icon: Italic, command: "italic", title: "Italic" },
    { icon: Underline, command: "underline", title: "Underline" },
    { icon: Code, command: () => insertCodeBlock(), title: "Code Block", custom: true },
    { icon: Palette, command: () => setShowColorPicker(true), title: "Text Color", custom: true },
    { icon: Image, command: () => setShowImageDialog(true), title: "Insert Image", custom: true },
    { icon: Type, command: () => insertHighlight(), title: "Highlight", custom: true },
    { icon: Heading1, command: () => insertHeading(1), title: "Heading 1", custom: true },
    { icon: Heading2, command: () => insertHeading(2), title: "Heading 2", custom: true },
    { icon: Heading3, command: () => insertHeading(3), title: "Heading 3", custom: true },
    { icon: List, command: () => insertList(false), title: "Bullet List", custom: true },
    { icon: ListOrdered, command: () => insertList(true), title: "Numbered List", custom: true },
    { icon: AlignLeft, command: "justifyLeft", title: "Align Left" },
    { icon: AlignCenter, command: "justifyCenter", title: "Align Center" },
    { icon: AlignRight, command: "justifyRight", title: "Align Right" },
    { icon: Link, command: () => setShowLinkDialog(true), title: "Insert Link", custom: true },
  ];

  return (
    <div className={`border rounded-xl overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="border-b bg-muted/50 p-2 flex items-center gap-1 flex-wrap">
        {toolbarButtons.map(({ icon: Icon, command, title, custom }) => (
          <Button
            key={title}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => custom ? command() : execCommand(command as string)}
            className="h-8 w-8 p-0"
            title={title}
          >
            <Icon className="w-4 h-4" />
          </Button>
        ))}
        
        <div className="w-px h-6 bg-border mx-1" />
        
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowLinkDialog(true)}
          className="h-8 w-8 p-0"
          title="Insert Link"
        >
          <Link className="w-4 h-4" />
        </Button>

        <div className="flex-1" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setIsPreviewMode(!isPreviewMode)}
          className="h-8 px-2"
          title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
        >
          {isPreviewMode ? <Edit3 className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
          {isPreviewMode ? "Edit" : "Preview"}
        </Button>
      </div>

      {/* Editor/Preview */}
      <div className="min-h-[100px]">
        {isPreviewMode ? (
          <div className="p-4 prose prose-sm max-w-none">
            <div dangerouslySetInnerHTML={{ __html: value }} />
            {!value && (
              <p className="text-muted-foreground italic">{placeholder}</p>
            )}
          </div>
        ) : (
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            className="p-4 min-h-[100px] focus:outline-none"
            style={{ minHeight: `${rows * 25}px` }}
            suppressContentEditableWarning={true}
            dangerouslySetInnerHTML={{ __html: value }}
          />
        )}
      </div>

      {/* Link Dialog */}
      {showLinkDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Add Link</h3>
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
                <label className="block text-sm font-medium mb-1">Text</label>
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
              <Button type="button" onClick={addLink}>
                Add Link
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Color Picker Dialog */}
      {showColorPicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Choose Color</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Text Color</label>
                <div className="grid grid-cols-6 gap-2 mb-4">
                  {["#000000", "#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080", "#FFC0CB", "#A52A2A", "#808080"].map(color => (
                    <button
                      key={color}
                      className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-400"
                      style={{ backgroundColor: color }}
                      onClick={() => changeTextColor(color)}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-full h-10 rounded cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Background Color</label>
                <div className="grid grid-cols-6 gap-2">
                  {["#FFFF00", "#00FF00", "#00FFFF", "#FF00FF", "#FFA500", "#FFC0CB"].map(color => (
                    <button
                      key={color}
                      className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-400"
                      style={{ backgroundColor: color }}
                      onClick={() => changeBackgroundColor(color)}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowColorPicker(false)}
              >
                Cancel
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

      {/* Character count (optional) */}
      <div className="border-t px-3 py-2 text-xs text-muted-foreground">
        {getPlainText(value).length} characters
      </div>
    </div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;
