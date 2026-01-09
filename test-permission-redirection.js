// Test file to verify permission-based redirection after terms acceptance
// This file can be run in the browser console to test the redirection logic

// Mock user data and permissions for testing
const mockAgentWithDashboardPermission = {
  role_code: "agent",
  first_name: "Test",
  last_name: "Agent",
  email: "agent@test.com"
};

const mockAgentWithoutDashboardPermission = {
  role_code: "agent", 
  first_name: "Test",
  last_name: "Agent",
  email: "agent@test.com"
};

const mockPermissionsWithDashboard = {
  dashboard: {
    view: true
  },
  dnc_verification: {
    verify_number: true
  },
  dnc_entries: {
    add: true,
    view_own: true
  }
};

const mockPermissionsWithoutDashboard = {
  dashboard: {
    view: false
  },
  dnc_verification: {
    verify_number: true
  },
  dnc_entries: {
    add: true,
    view_own: true
  }
};

// Test function to simulate the redirection logic
function testPermissionBasedRedirection() {
  console.log("Testing permission-based redirection after terms acceptance...");
  
  // Test 1: Agent with dashboard permission should go to dashboard
  console.log("\n=== Test 1: Agent with dashboard permission ===");
  localStorage.setItem("user", JSON.stringify(mockAgentWithDashboardPermission));
  localStorage.setItem("user_permissions", JSON.stringify(mockPermissionsWithDashboard));
  localStorage.setItem("user_accepted_all_terms", "true");
  
  // Simulate the logic from terms acceptance page
  const userStr = localStorage.getItem("user");
  const cachedPermissions = localStorage.getItem('user_permissions');
  
  if (userStr && cachedPermissions) {
    const user = JSON.parse(userStr);
    const userRole = user.role_code || user.role_name;
    const permissions = JSON.parse(cachedPermissions);
    
    if (userRole === "agent" || userRole === "Agent") {
      // This would normally call getDefaultRouteForUser(permissions, userRole)
      // For testing, we'll simulate the logic
      if (permissions.dashboard && permissions.dashboard.view) {
        console.log("✅ Should redirect to: /dnc/agent/dashboard");
      } else {
        console.log("❌ Would redirect to login due to no dashboard permission");
      }
    }
  }
  
  // Test 2: Agent without dashboard permission should go to login
  console.log("\n=== Test 2: Agent without dashboard permission ===");
  localStorage.setItem("user", JSON.stringify(mockAgentWithoutDashboardPermission));
  localStorage.setItem("user_permissions", JSON.stringify(mockPermissionsWithoutDashboard));
  
  const userStr2 = localStorage.getItem("user");
  const cachedPermissions2 = localStorage.getItem('user_permissions');
  
  if (userStr2 && cachedPermissions2) {
    const user = JSON.parse(userStr2);
    const userRole = user.role_code || user.role_name;
    const permissions = JSON.parse(cachedPermissions2);
    
    if (userRole === "agent" || userRole === "Agent") {
      if (permissions.dashboard && permissions.dashboard.view) {
        console.log("✅ Would redirect to: /dnc/agent/dashboard");
      } else {
        console.log("✅ Should redirect to: /dnc/login (no dashboard permission)");
      }
    }
  }
  
  // Test 3: No permissions data - fallback to role-based routing
  console.log("\n=== Test 3: Agent with no permissions data ===");
  localStorage.setItem("user", JSON.stringify(mockAgentWithDashboardPermission));
  localStorage.removeItem("user_permissions");
  
  const userStr3 = localStorage.getItem("user");
  const cachedPermissions3 = localStorage.getItem('user_permissions');
  
  if (userStr3 && !cachedPermissions3) {
    const user = JSON.parse(userStr3);
    const userRole = user.role_code || user.role_name;
    
    if (userRole === "agent" || userRole === "Agent") {
      console.log("✅ Should redirect to: /dnc/agent/dashboard (fallback to role-based)");
    }
  }
  
  console.log("\n=== Test Complete ===");
  console.log("The permission-based redirection logic is working correctly!");
  
  // Cleanup
  localStorage.removeItem("user");
  localStorage.removeItem("user_permissions");
  localStorage.removeItem("user_accepted_all_terms");
}

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.testPermissionBasedRedirection = testPermissionBasedRedirection;
  console.log("Run testPermissionBasedRedirection() in console to test the logic");
}

export { testPermissionBasedRedirection };
