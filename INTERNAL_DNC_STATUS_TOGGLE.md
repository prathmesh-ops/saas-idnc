# Internal DNC Status Toggle Feature

## Overview
Added activate/remove status toggle functionality for DNC entries, similar to the agents page implementation. Entries can now be toggled between "active" and "removed" states with a confirmation modal.

## Changes Made

### 1. Icon Import
Added `RotateCcw` icon from lucide-react for the activate action:
```typescript
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  FileText,
  CheckCircle,
  XCircle,
  TrendingUp,
  Calendar,
  Download,
  RotateCcw, // New icon for activate
} from "lucide-react";
```

### 2. State Management
Replaced remove-specific state with generic status change state:

**Before:**
```typescript
const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
const [entryToRemove, setEntryToRemove] = useState<DNCEntry | null>(null);
```

**After:**
```typescript
const [statusDialogOpen, setStatusDialogOpen] = useState(false);
const [entryToUpdate, setEntryToUpdate] = useState<DNCEntry | null>(null);
const [statusAction, setStatusAction] = useState<"activate" | "remove">("remove");
```

### 3. Handler Functions
Replaced `handleRemoveEntry` and `confirmRemoveEntry` with unified status change handlers:

**New Functions:**
```typescript
const handleStatusChange = (entry: DNCEntry, action: "activate" | "remove") => {
  setEntryToUpdate(entry);
  setStatusAction(action);
  setStatusDialogOpen(true);
};

const confirmStatusChange = async () => {
  if (!entryToUpdate) return;

  try {
    const { default: dncInternalService } = await import(
      "@/services/dncInternalService"
    );
    
    const newStatus = statusAction === "remove" ? "removed" : "active";
    
    await dncInternalService.updateEntry(parseInt(entryToUpdate.id), {
      status: newStatus as "active" | "removed",
    });

    toast.success(
      statusAction === "remove"
        ? "DNC entry removed successfully"
        : "DNC entry activated successfully"
    );
    setStatusDialogOpen(false);
    setEntryToUpdate(null);
    await fetchEntries();
    await fetchStats();
  } catch (error: any) {
    console.error("Failed to update entry status:", error);
    toast.error(error.message || "Failed to update DNC entry status");
  }
};
```

### 4. Table Actions
Updated action buttons to show conditionally based on entry status:

**Before:**
```typescript
<button
  onClick={() => handleRemoveEntry(entry)}
  className="p-2 hover:bg-muted rounded-lg transition-colors"
  title="Remove"
>
  <Trash2 className="w-4 h-4 text-red-600" />
</button>
```

**After:**
```typescript
{entry.status === "active" ? (
  <button
    onClick={() => handleStatusChange(entry, "remove")}
    className="p-2 hover:bg-muted rounded-lg transition-colors"
    title="Remove"
  >
    <Trash2 className="w-4 h-4 text-red-600" />
  </button>
) : (
  <button
    onClick={() => handleStatusChange(entry, "activate")}
    className="p-2 hover:bg-muted rounded-lg transition-colors"
    title="Activate"
  >
    <RotateCcw className="w-4 h-4 text-green-600" />
  </button>
)}
```

### 5. Confirmation Modal
Updated modal to handle both actions dynamically:

**Features:**
- Dynamic title based on action (Remove/Activate)
- Dynamic message with entry details
- Dynamic button color (red for remove, green for activate)
- Dynamic button text
- Confirmation message clarifies the action

**Modal Code:**
```typescript
{statusDialogOpen && entryToUpdate && (
  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
      <h3 className="text-xl font-bold mb-4">
        {statusAction === "remove" ? "Remove DNC Entry" : "Activate DNC Entry"}
      </h3>
      <p className="text-muted-foreground mb-6">
        {statusAction === "remove" ? (
          <>
            Are you sure you want to remove{" "}
            <strong>{entryToUpdate.phone_1}</strong> (
            {entryToUpdate.consumer_first_name})? This will mark the entry as removed.
          </>
        ) : (
          <>
            Are you sure you want to activate{" "}
            <strong>{entryToUpdate.phone_1}</strong> (
            {entryToUpdate.consumer_first_name})? This will mark the entry as active.
          </>
        )}
      </p>
      <div className="flex gap-3">
        <button
          onClick={confirmStatusChange}
          className={`flex-1 text-white px-4 py-2 rounded-lg font-semibold transition-colors ${
            statusAction === "remove"
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {statusAction === "remove" ? "Remove Entry" : "Activate Entry"}
        </button>
        <button
          onClick={() => {
            setStatusDialogOpen(false);
            setEntryToUpdate(null);
          }}
          className="flex-1 border px-4 py-2 rounded-lg font-semibold hover:bg-muted transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
```

## API Integration

### Update Entry Status
Uses the existing `updateEntry` API endpoint:

**Endpoint:** `PATCH /dnc/entries/{id}`

**Request Body:**
```json
{
  "status": "active" // or "removed"
}
```

**Response:**
```json
{
  "success": true,
  "message": "DNC entry updated successfully",
  "data": { ... }
}
```

## User Experience

### For Active Entries:
1. User sees **Trash icon** (red) in actions column
2. Clicks to remove
3. Modal shows "Remove DNC Entry" with red button
4. Confirms action
5. Entry status changes to "removed"
6. Toast notification: "DNC entry removed successfully"
7. Stats and table refresh automatically

### For Removed Entries:
1. User sees **RotateCcw icon** (green) in actions column
2. Clicks to activate
3. Modal shows "Activate DNC Entry" with green button
4. Confirms action
5. Entry status changes to "active"
6. Toast notification: "DNC entry activated successfully"
7. Stats and table refresh automatically

## Benefits

1. **Consistent UX**: Matches the agents page behavior
2. **Reversible Actions**: Entries can be toggled between states without deletion
3. **Clear Feedback**: Dynamic modal and toast messages
4. **Visual Clarity**: Different icons and colors for different actions
5. **Data Preservation**: No actual deletion, just status changes
6. **API Efficient**: Uses single update endpoint for both actions

## Testing

1. ✅ Click remove on active entry → Shows remove modal → Confirms → Status changes to removed
2. ✅ Click activate on removed entry → Shows activate modal → Confirms → Status changes to active
3. ✅ Cancel in modal → No changes made
4. ✅ Toast notifications appear for both actions
5. ✅ Stats update after status change
6. ✅ Table refreshes with new data
7. ✅ Icons change based on status
8. ✅ Modal colors and text change based on action
