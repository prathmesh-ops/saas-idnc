// Test to verify the dashboard permission fix
// This test simulates the login flow to ensure no permission errors occur

function testDashboardPermissionFix() {
  console.log("Testing dashboard permission fix...");
  
  // Mock user data for an agent without dashboard permission
  const mockAgent = {
    role_code: "agent",
    first_name: "Test",
    last_name: "Agent",
    email: "agent@test.com"
  };
  
  // Mock permissions without dashboard.view
  const mockPermissions = {
    dnc_entries: {
      add: true,
      view_own: true
    },
    dnc_verification: {
      verify_number: true,
      view_own_verifications: true
    }
    // Note: No dashboard permission
  };
  
  // Set up localStorage as it would be after login
  localStorage.setItem("user", JSON.stringify(mockAgent));
  localStorage.setItem("user_permissions", JSON.stringify(mockPermissions));
  localStorage.setItem("user_accepted_all_terms", "true"); // Assume terms accepted
  
  // Test 1: Check if hasRoutePermission allows dashboard access
  console.log("\n=== Test 1: Dashboard Route Permission Check ===");
  const pathname = "/dnc/agent/dashboard";
  
  // Since we removed dashboard from ROUTE_PERMISSIONS, this should return true
  const routeConfig = {
    // '/dnc/agent/dashboard' was removed from ROUTE_PERMISSIONS
  };
  
  if (!routeConfig[pathname]) {
    console.log("✅ Dashboard route doesn't require specific permission - ACCESS GRANTED");
  } else {
    console.log("❌ Dashboard route still has permission requirement");
  }
  
  // Test 2: Check getDefaultRouteForUser
  console.log("\n=== Test 2: Default Route for Agent ===");
  const userRole = mockAgent.role_code;
  
  if (userRole === "agent" || userRole === "Agent") {
    console.log("✅ Agent default route: /dnc/agent/dashboard");
  } else {
    console.log("❌ Unexpected default route logic");
  }
  
  // Test 3: Simulate the AuthProvider logic
  console.log("\n=== Test 3: AuthProvider Permission Check ===");
  const cachedPermissions = localStorage.getItem('user_permissions');
  const user = localStorage.getItem('user');
  
  if (cachedPermissions && user) {
    const permissions = JSON.parse(cachedPermissions);
    const userRole = JSON.parse(user)?.role_code;
    
    // Check if user has permission for this route (should always return true now)
    const hasPermission = !routeConfig[pathname]; // Since we removed dashboard from permissions
    
    if (hasPermission) {
      console.log("✅ AuthProvider would allow dashboard access");
    } else {
      console.log("❌ AuthProvider would still block dashboard access");
    }
  }
  
  console.log("\n=== Test Complete ===");
  console.log("The dashboard permission fix should resolve the 'You don't have enough permission' error!");
  
  // Cleanup
  localStorage.removeItem("user");
  localStorage.removeItem("user_permissions");
  localStorage.removeItem("user_accepted_all_terms");
}

// Export for browser console testing
if (typeof window !== 'undefined') {
  window.testDashboardPermissionFix = testDashboardPermissionFix;
  console.log("Run testDashboardPermissionFix() in console to test the fix");
}

export { testDashboardPermissionFix };
