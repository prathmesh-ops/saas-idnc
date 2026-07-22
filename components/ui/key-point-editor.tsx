"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Bold, 
  Italic, 
  Underline, 
  Highlighter,
  Palette,
} from "lucide-react";
import { Button } from "./button";

interface KeyPointEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function KeyPointEditor({ 
  value, 
  onChange, 
  placeholder = "Enter key point...", 
  className = "",
  disabled = false
}: KeyPointEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [textColor, setTextColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");

  useEffect(() => {
    if (editorRef.current && !disabled) {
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
        
        editorRef.current.innerHTML = value || '';
        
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
  }, [value, disabled]);

  const execCommand = (command: string, value?: string) => {
    // Focus the editor before executing command
    if (editorRef.current && !disabled) {
      editorRef.current.focus();
      document.execCommand(command, false, value);
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current && !disabled) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const changeTextColor = (color: string) => {
    execCommand("foreColor", color);
    setTextColor(color);
  };

  const changeBgColor = (color: string) => {
    execCommand("hiliteColor", color);
    setBgColor(color);
  };

  const getPlainText = (html: string) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || "";
  };

  const characterCount = getPlainText(value).length;

  return (
    <>
      <style jsx>{`
        .key-point-editor {
          line-height: 1.5;
          min-height: 60px;
          position: relative;
        }
        .key-point-editor p {
          margin: 0;
          padding: 0;
        }
        .key-point-editor:focus {
          outline: none;
        }
        .key-point-editor:empty::before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
          position: absolute;
          top: 12px;
          left: 12px;
        }
      `}</style>
      
      <div className={`border rounded-lg overflow-hidden ${className}`}>
        {/* Mini Toolbar */}
        <div className="border-b bg-gray-50 p-2">
          <div className="flex items-center gap-1">
            {/* Text Formatting */}
            <div className="flex items-center gap-1 border-r pr-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => execCommand("bold")}
                className="h-7 w-7 p-0"
                title="Bold"
                disabled={disabled}
              >
                <Bold className="w-3 h-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => execCommand("italic")}
                className="h-7 w-7 p-0"
                title="Italic"
                disabled={disabled}
              >
                <Italic className="w-3 h-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => execCommand("underline")}
                className="h-7 w-7 p-0"
                title="Underline"
                disabled={disabled}
              >
                <Underline className="w-3 h-3" />
              </Button>
            </div>

            {/* Colors */}
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="h-7 w-7 p-0"
                title="Text Color"
                disabled={disabled}
              >
                <Palette className="w-3 h-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => changeBgColor("#ffeb3b")}
                className="h-7 w-7 p-0"
                title="Highlight"
                disabled={disabled}
              >
                <Highlighter className="w-3 h-3" />
              </Button>
            </div>

            {/* Character count */}
            <div className="ml-auto text-xs text-gray-500">
              {characterCount} chars
            </div>
          </div>

          {/* Color Picker */}
          {showColorPicker && (
            <div className="border-t mt-2 pt-2 flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs">Text:</label>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => changeTextColor(e.target.value)}
                  className="w-6 h-6 border rounded cursor-pointer"
                  disabled={disabled}
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs">Highlight:</label>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => changeBgColor(e.target.value)}
                  className="w-6 h-6 border rounded cursor-pointer"
                  disabled={disabled}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowColorPicker(false)}
                className="h-6 px-2 text-xs"
                disabled={disabled}
              >
                Close
              </Button>
            </div>
          )}
        </div>

        {/* Editor */}
        <div
          ref={editorRef}
          contentEditable={!disabled}
          onInput={handleInput}
          onPaste={(e) => {
            // Handle paste to strip unwanted formatting
            e.preventDefault();
            const text = e.clipboardData?.getData('text/plain') || '';
            document.execCommand('insertText', false, text);
          }}
          className="key-point-editor p-3 min-h-[60px] focus:outline-none bg-white"
          style={{
            backgroundColor: disabled ? '#f9fafb' : 'white'
          }}
          data-placeholder={placeholder}
          suppressContentEditableWarning={true}
        />
      </div>
    </>
  );
}
