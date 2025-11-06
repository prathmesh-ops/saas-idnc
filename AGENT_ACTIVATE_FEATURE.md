# Agent Activate/Disable Feature

## Overview
Added dynamic activate/disable functionality for agents with a unified modal that adapts based on the agent's current status.

## Changes Made

### 1. Added Activate Button
- **Active Agents**: Show red "Disable" button (UserX icon)
- **Inactive Agents**: Show green "Activate" button (UserCheck icon)
- Buttons conditionally render based on agent status

### 2. Unified Status Change Modal
Replaced the single-purpose "Disable Agent" dialog with a dynamic "Status Change" dialog that handles both actions:

#### Modal Features:
- **Dynamic Title**: "Activate Agent" or "Disable Agent"
- **Dynamic Message**: 
  - Activate: "They will be able to access the system again"
  - Disable: "They will no longer be able to access the system"
- **Dynamic Button Color**:
  - Activate: Green (bg-green-600)
  - Disable: Red (bg-red-600)
- **Dynamic Button Text**: "Activate Agent" or "Disable Agent"

### 3. State Management Updates

#### New State Variables:
```typescript
const [statusDialogOpen, setStatusDialogOpen] = useState(false);
const [agentToUpdate, setAgentToUpdate] = useState<Agent | null>(null);
const [statusAction, setStatusAction] = useState<"activate" | "disable">("disable");
```

#### New Handler Functions:
- `handleActivateAgent(agent)`: Opens modal for activation
- `handleDisableAgent(agent)`: Opens modal for deactivation
- `confirmStatusChange()`: Unified function to handle both activate and disable

### 4. Action Buttons in Table

```tsx
{(agent.status || "active") === "active" ? (
  <button onClick={() => handleDisableAgent(agent)} title="Disable">
    <UserX className="w-4 h-4 text-red-600" />
  </button>
) : (
  <button onClick={() => handleActivateAgent(agent)} title="Activate">
    <UserCheck className="w-4 h-4 text-green-600" />
  </button>
)}
```

### 5. API Integration
The `confirmStatusChange()` function:
- Determines new status based on action: `"active"` or `"inactive"`
- Calls `dncAgentsService.updateAgent()` with new status
- Shows success/error toast messages
- Refreshes agent list after successful update

## User Experience

### For Active Agents:
1. Click red UserX icon
2. Modal appears: "Disable Agent"
3. Confirm to disable
4. Agent status changes to inactive
5. Button changes to green UserCheck icon

### For Inactive Agents:
1. Click green UserCheck icon
2. Modal appears: "Activate Agent"
3. Confirm to activate
4. Agent status changes to active
5. Button changes to red UserX icon

## Visual Indicators

### Status Badge:
- **Active**: Green badge with "active" text
- **Inactive**: Gray badge with "inactive" text

### Action Buttons:
- **Disable**: Red UserX icon (for active agents)
- **Activate**: Green UserCheck icon (for inactive agents)
- **View**: Blue Eye icon (always visible)
- **Edit**: Green Edit icon (always visible)

## Toast Notifications
- Success: "Agent activated successfully" or "Agent disabled successfully"
- Error: "Failed to activate agent" or "Failed to disable agent"

## Code Structure

### Handler Flow:
```
User clicks button
  ↓
handleActivateAgent() or handleDisableAgent()
  ↓
Sets statusAction ("activate" or "disable")
Sets agentToUpdate (selected agent)
Opens statusDialogOpen
  ↓
User confirms in modal
  ↓
confirmStatusChange()
  ↓
API call to update agent status
  ↓
Success toast + refresh agent list
```

## Benefits
1. **Single Modal Component**: Reduces code duplication
2. **Dynamic UI**: Adapts to agent status automatically
3. **Clear Visual Feedback**: Color-coded buttons and messages
4. **Consistent UX**: Same flow for both activate and disable
5. **Immediate Reflection**: Status updates reflected in UI after confirmation
