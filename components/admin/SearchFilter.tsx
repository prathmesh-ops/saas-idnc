"use client";

import { useState, useEffect } from "react";
import { Search, User, Phone } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

interface SearchFilterProps {
  onSearchChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  value?: string; // Controlled value from parent - when empty string, clears the input
}

export function SearchFilter({
  onSearchChange,
  placeholder = "Search...",
  className = "",
  value: externalValue,
}: SearchFilterProps) {
  const [searchType, setSearchType] = useState<"name" | "phone">("name");
  const [inputValue, setInputValue] = useState("");
  const [displayValue, setDisplayValue] = useState("");

  // Sync with external value (e.g. when parent clears filters)
  useEffect(() => {
    if (externalValue === "" || externalValue === undefined) {
      // Parent reset - clear internal state
      if (inputValue !== "" || displayValue !== "") {
        setInputValue("");
        setDisplayValue("");
      }
    }
  }, [externalValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (searchType === "phone") {
      // Only allow numbers, max 10 digits
      const numbersOnly = value.replace(/\D/g, "").slice(0, 10);
      setInputValue(numbersOnly);

      // Format for display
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
      setDisplayValue(formatted);
      onSearchChange(numbersOnly);
    } else {
      setInputValue(value);
      setDisplayValue(value);
      onSearchChange(value);
    }
  };

  const handleTypeChange = (newType: "name" | "phone") => {
    setSearchType(newType);
    setInputValue("");
    setDisplayValue("");
    onSearchChange("");
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
        <Search className="w-3.5 h-3.5" />
        Search
      </label>
      <div className="relative group">
        {/* Search Type Selector */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
          <Select
            value={searchType}
            onValueChange={(value) => handleTypeChange(value as "name" | "phone")}
          >
            <SelectTrigger className="w-16 h-8 text-xs bg-transparent border-none outline-none cursor-pointer text-muted-foreground hover:text-primary transition-colors p-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="phone">Phone</SelectItem>
            </SelectContent>
          </Select>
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
          placeholder={searchType === "phone" ? "xxx-xxx-xxxx" : placeholder}
          className="w-full pl-28 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all"
        />
      </div>
    </div>
  );
}
