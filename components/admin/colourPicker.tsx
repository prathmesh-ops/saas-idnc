import React, { useState } from "react";
import { ChromePicker } from "react-color";
import { Input } from "@/components/ui/input";

export function ColorPickers({ data, onChange }:any) {
  const [showPrimaryPicker, setShowPrimaryPicker] = useState(false);
  const [showSecondaryPicker, setShowSecondaryPicker] = useState(false);

  return (
    <>
      {/* Primary Color */}
      <div className="space-y-2 relative">
        <label className="text-sm font-medium text-foreground">
          Primary Color <span className="text-destructive">*</span>
        </label>

        <div className="flex items-center gap-3">
          {/* Color Preview Box */}
          <div
            className="h-10 w-10 rounded-md border border-input cursor-pointer"
            style={{ backgroundColor: data.primaryColor }}
            onClick={() => setShowPrimaryPicker((prev) => !prev)}
          />

          {/* Input Field */}
          <Input
            placeholder="#3B82F6"
            value={data.primaryColor}
            onChange={(e) =>
              onChange({
                primaryColor: e.target.value.startsWith("#")
                  ? e.target.value
                  : "#" + e.target.value,
              })
            }
            className="flex-1"
          />

          {/* Popover Picker */}
          {showPrimaryPicker && (
            <div className="absolute z-50 -mt-36 ml-11">
              <div
                className="fixed inset-0"
                onClick={() => setShowPrimaryPicker(false)}
              />
              <ChromePicker
                color={data.primaryColor}
                onChange={(color:any) => onChange({ primaryColor: color.hex })}
                disableAlpha
              />
            </div>
          )}
        </div>
      </div>

      {/* Secondary Color */}
      <div className="space-y-2 relative">
        <label className="text-sm font-medium text-foreground">
          Secondary Color <span className="text-destructive">*</span>
        </label>

        <div className="flex items-center gap-3">
          {/* Color Preview Box */}
          <div
            className="h-10 w-10 rounded-md border border-input cursor-pointer"
            style={{ backgroundColor: data.secondaryColor }}
            onClick={() => setShowSecondaryPicker((prev) => !prev)}
          />

          {/* Input Field */}
          <Input
            placeholder="#10B981"
            value={data.secondaryColor}
            onChange={(e) =>
              onChange({
                secondaryColor: e.target.value.startsWith("#")
                  ? e.target.value
                  : "#" + e.target.value,
              })
            }
            className="flex-1"
          />

          {/* Popover Picker */}
          {showSecondaryPicker && (
            <div className="absolute z-50 -mt-36 ml-11">
              <div
                className="fixed inset-0"
                onClick={() => setShowSecondaryPicker(false)}
              />
              <ChromePicker
                color={data.secondaryColor}
                onChange={(color:any) =>
                  onChange({ secondaryColor: color.hex })
                }
                disableAlpha
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
