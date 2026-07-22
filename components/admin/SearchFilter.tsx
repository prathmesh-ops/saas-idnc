"use client";

import { useState, useEffect, memo, useCallback, useRef } from "react";
import { Search, User, Phone } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Button } from "../ui/button";

interface SearchFilterProps {
  onSearchChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  value?: string; // Controlled value from parent - when empty string, clears the input
}

// Memoized SearchTypeSelect to prevent Radix UI ref issues
const SearchTypeSelect = memo(({ 
  searchType, 
  onTypeChange 
}: { 
  searchType: "name" | "phone"; 
  onTypeChange: (type: "name" | "phone") => void; 
}) => {
  return (
    <Select
      value={searchType}
      onValueChange={onTypeChange}
    >
      <SelectTrigger className="w-16 h-8 text-xs bg-transparent border-none outline-none cursor-pointer text-muted-foreground hover:text-primary transition-colors p-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="name">Name</SelectItem>
        <SelectItem value="phone">Phone</SelectItem>
      </SelectContent>
    </Select>
  );
}, (prevProps, nextProps) => {
  // Only re-render if searchType changes
  return prevProps.searchType === nextProps.searchType;
});

export function SearchFilter({
  onSearchChange,
  placeholder = "Search...",
  className = "",
  value: externalValue,
}: SearchFilterProps) {
  const [searchType, setSearchType] = useState<"name" | "phone">("name");
  const [inputValue, setInputValue] = useState("");
  const [displayValue, setDisplayValue] = useState("");
  
  // Use ref to store latest callback to avoid dependency issues
  const onSearchChangeRef = useRef(onSearchChange);
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  // Sync with external value (e.g. when parent clears filters)
  useEffect(() => {
    if (externalValue === "" || externalValue === undefined) {
      // Parent reset - clear internal state
      setInputValue("");
      setDisplayValue("");
    }
  }, [externalValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (searchType === "phone") {
      // Allow numbers and dashes, format as xxx-xxx-xxxx
      const phoneInput = value.replace(/[^0-9\-]/g, "");

      // Auto-format as user types
      let formatted = phoneInput;
      const numbersOnly = phoneInput.replace(/\-/g, "");

      if (numbersOnly.length > 0) {
        if (numbersOnly.length <= 3) {
          formatted = numbersOnly;
        } else if (numbersOnly.length <= 6) {
          formatted = `${numbersOnly.slice(0, 3)}-${numbersOnly.slice(3)}`;
        } else {
          formatted = `${numbersOnly.slice(0, 3)}-${numbersOnly.slice(3, 6)}-${numbersOnly.slice(6, 10)}`;
        }
      }

      setInputValue(formatted);
      setDisplayValue(formatted);
      // Don't call onSearchChange immediately - wait for button click
    } else {
      // For name search: only allow letters, spaces, hyphens, apostrophes, and periods
      const nameOnly = value.replace(/[^a-zA-Z\s\-\.\']/g, "");
      setInputValue(nameOnly);
      setDisplayValue(nameOnly);
      // Don't call onSearchChange immediately - wait for button click
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    
    if (searchType === "phone") {
      // Extract digits and dashes from pasted data, format as xxx-xxx-xxxx
      const phoneInput = pastedData.replace(/[^0-9\-]/g, "");
      const numbersOnly = phoneInput.replace(/\-/g, "").slice(0, 10);

      let formatted = numbersOnly;
      if (numbersOnly.length > 0) {
        if (numbersOnly.length <= 3) {
          formatted = numbersOnly;
        } else if (numbersOnly.length <= 6) {
          formatted = `${numbersOnly.slice(0, 3)}-${numbersOnly.slice(3)}`;
        } else {
          formatted = `${numbersOnly.slice(0, 3)}-${numbersOnly.slice(3, 6)}-${numbersOnly.slice(6, 10)}`;
        }
      }

      setInputValue(formatted);
      setDisplayValue(formatted);
    } else {
      // For name search: only allow letters, spaces, hyphens, apostrophes, and periods
      const nameOnly = pastedData.replace(/[^a-zA-Z\s\-\.\']/g, "");
      setInputValue(nameOnly);
      setDisplayValue(nameOnly);
    }
  };

  const handleTypeChange = useCallback((newType: "name" | "phone") => {
    setSearchType(newType);
    setInputValue("");
    setDisplayValue("");
    // setSearchValue("");
    onSearchChangeRef.current("");
  }, []);

  const handleSearchClick = useCallback(() => {
    const valueToSearch = displayValue;
    onSearchChangeRef.current(valueToSearch);
  }, [displayValue]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchClick();
    }
  }, [handleSearchClick]);

  // Show search button if at least 3 characters typed (for name) or any digits (for phone)
  const showSearchButton = searchType === "phone" 
    ? inputValue.length > 0 
    : displayValue.trim().length >= 3;

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
        <Search className="w-3.5 h-3.5" />
        Search
      </label>
      <div className="relative group">
        {/* Search Type Selector */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
          <SearchTypeSelect
            searchType={searchType}
            onTypeChange={handleTypeChange}
          />
          <div className="w-px h-3 bg-border mx-1" />
          {searchType === "name" ? (
            <User className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          ) : (
            <Phone className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          )}
        </div>

        {/* Input Field */}
        <input
          type="text"
          value={displayValue}
          onChange={handleInputChange}
          onPaste={handlePaste}
          onKeyPress={handleKeyPress}
          placeholder={searchType === "phone" ? "xxx-xxx-xxxx" : placeholder}
          className={`w-full pr-${showSearchButton ? '24' : '4'} pl-28 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all`}
        />

        {/* Search Button */}
        {showSearchButton && (
          <Button
            size="sm"
            onClick={handleSearchClick}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-6 px-2 text-xs bg-primary hover:bg-primary/90 transition-colors"
          >
            <Search className="w-3 h-3" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default memo(SearchFilter, (prevProps, nextProps) => {
  // Custom comparison that ignores onSearchChange callback since we use a ref
  return (
    prevProps.value === nextProps.value &&
    prevProps.placeholder === nextProps.placeholder &&
    prevProps.className === nextProps.className
  );
});
