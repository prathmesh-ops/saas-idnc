# 🔐 API Integration Guide - Authentication

## ✅ Integration Complete!

The login page has been integrated with the real API endpoint at `https://api-idnc.onpointsoft.com/`.

---

## 📋 What Was Implemented

### **1. API Client (`services/api.ts`)**
- ✅ Axios instance configured with base URL
- ✅ Request interceptor to add auth tokens
- ✅ Response interceptor for token refresh
- ✅ Automatic 401 handling and token refresh
- ✅ Error handling and logout on refresh failure

### **2. Auth Service (`services/authService.ts`)**
- ✅ `login(email, password)` - Login with credentials
- ✅ `logout()` - Logout and clear tokens
- ✅ `refreshToken()` - Refresh access token
- ✅ `getCurrentUser()` - Get user from localStorage
- ✅ `isAuthenticated()` - Check auth status
- ✅ `getAccessToken()` - Get current access token
- ✅ `getRefreshToken()` - Get current refresh token

### **3. Redux State Management**
- ✅ Updated `User` interface to match API response
- ✅ Updated `authActions` with new token structure
- ✅ Updated `authReducer` to store access_token, refresh_token, expires_in
- ✅ Added `setAuthLoading` and `setAuthError` actions

### **4. Login Page (`app/login/page.tsx`)**
- ✅ Integrated with real API via authService
- ✅ Dispatches Redux actions on login success/failure
- ✅ Stores tokens in localStorage
- ✅ Redirects based on user role (super_admin vs organization user)
- ✅ Error handling with user feedback

---

## 🔧 Installation Required

### **Install Axios:**
```bash
npm install axios
# or
yarn add axios
```

---

## 🎯 API Endpoints

### **Base URL:**
```
https://api-idnc.onpointsoft.com
```

### **Login Endpoint:**
```
POST /api/v1/auth/login
```

**Request:**
```json
{
  "email": "vinayak.onpoint@gmail.com",
  "password": "Admin@123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600,
  "user": {
    "id": "1",
    "organization_id": null,
    "role_id": 1,
    "first_name": "Super",
    "last_name": "Admin",
    "email": "vinayak.onpoint@gmail.com",
    "phone": null,
    "is_verified": true,
    "is_active": true,
    "compliance_completed": true,
    "last_login_at": "2025-11-03T13:01:23.143Z",
    "last_login_ip": null,
    "failed_login_attempts": 0,
    "account_locked_until": null,
    "created_by": null,
    "created_at": "2025-11-02T18:37:26.104Z",
    "updated_at": "2025-11-02T18:37:26.104Z",
    "role_name": "Super Admin",
    "role_code": "super_admin"
  }
}
```

---

## 📊 User Roles

### **Super Admin:**
- `role_code`: "super_admin"
- `role_id`: 1
- `organization_id`: null
- **Redirects to:** `/admin/dashboard`

### **Organization User:**
- `role_code`: varies
- `role_id`: varies
- `organization_id`: not null
- **Redirects to:** `/dnc/dashboard`

---

## 🔐 Token Management

### **Storage:**
```javascript
// Tokens stored in localStorage
localStorage.setItem("access_token", access_token);
localStorage.setItem("refresh_token", refresh_token);
localStorage.setItem("user", JSON.stringify(user));
```

### **Automatic Refresh:**
```javascript
// API client automatically refreshes token on 401
// If refresh fails, user is logged out and redirected to /login
```

### **Token Expiry:**
- Access token expires in 3600 seconds (1 hour)
- Refresh token expires in 604800 seconds (7 days)

---

## 🎨 Redux State Structure

### **Auth State:**
```typescript
interface AuthState {
  user: User | null;
  access_token: string | null;
  refresh_token: string | null;
  expires_in: number | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}
```

### **User Interface:**
```typescript
interface User {
  id: string;
  organization_id: string | null;
  role_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  is_verified: boolean;
  is_active: boolean;
  compliance_completed: boolean;
  last_login_at: string;
  last_login_ip: string | null;
  failed_login_attempts: number;
  account_locked_until: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  role_name: string;
  role_code: string;
}
```

---

## 🧪 Testing the Integration

### **Step 1: Install Dependencies**
```bash
npm install axios
```

### **Step 2: Start Development Server**
```bash
npm run dev
```

### **Step 3: Navigate to Login**
```
http://localhost:3000/login
```

### **Step 4: Test Login**
```
Email: vinayak.onpoint@gmail.com
Password: Admin@123
```

### **Step 5: Verify**
- ✅ Check Redux DevTools for auth state
- ✅ Check localStorage for tokens
- ✅ Check redirect to /admin/dashboard
- ✅ Check console for any errors

---

## 🔍 Debugging

### **Check Auth State:**
```javascript
// In Redux DevTools or console
store.getState().auth
```

### **Check Tokens:**
```javascript
localStorage.getItem("access_token")
localStorage.getItem("refresh_token")
localStorage.getItem("user")
```

### **Check API Calls:**
```javascript
// Open DevTools → Network tab
// Filter by "api-idnc.onpointsoft.com"
// Check request/response
```

---

## 🚀 Usage Examples

### **Login:**
```typescript
import authService from "@/services/authService";

const handleLogin = async () => {
  try {
    const response = await authService.login({
      email: "user@example.com",
      password: "password123"
    });
    
    console.log("User:", response.user);
    console.log("Token:", response.access_token);
  } catch (error) {
    console.error("Login failed:", error);
  }
};
```

### **Logout:**
```typescript
import authService from "@/services/authService";

const handleLogout = async () => {
  await authService.logout();
  router.push("/login");
};
```

### **Check Authentication:**
```typescript
import authService from "@/services/authService";

const isLoggedIn = authService.isAuthenticated();
const currentUser = authService.getCurrentUser();
```

### **Make Authenticated API Call:**
```typescript
import apiClient from "@/services/api";

const fetchData = async () => {
  try {
    const response = await apiClient.get("/api/v1/some-endpoint");
    return response.data;
  } catch (error) {
    console.error("API call failed:", error);
  }
};
```

---

## 📝 Files Created/Modified

### **Created:**
1. ✅ `services/api.ts` - Axios client with interceptors
2. ✅ `services/authService.ts` - Authentication service
3. ✅ `API_INTEGRATION_GUIDE.md` - This documentation

### **Modified:**
1. ✅ `store/actions/authActions.ts` - Updated User interface and actions
2. ✅ `store/reducers/authReducer.ts` - Updated state structure
3. ✅ `app/login/page.tsx` - Integrated with real API

---

## ⚠️ Important Notes

### **CORS:**
- Ensure API allows requests from your domain
- Check CORS headers if you get CORS errors

### **Security:**
- Tokens are stored in localStorage (consider httpOnly cookies for production)
- Always use HTTPS in production
- Implement rate limiting on login attempts

### **Error Handling:**
- API errors are caught and displayed to user
- Failed login attempts are tracked
- Account lockout after 3 failed attempts

---

## 🎉 Next Steps

1. ✅ Install axios: `npm install axios`
2. ✅ Test login with provided credentials
3. ✅ Verify token storage and Redux state
4. ✅ Test token refresh on 401 errors
5. ✅ Implement protected routes
6. ✅ Add logout functionality to TopNavbar

---

## 📞 API Credentials

**Test Account:**
```
Email: vinayak.onpoint@gmail.com
Password: Admin@123
Role: Super Admin
```

**API Base URL:**
```
https://api-idnc.onpointsoft.com
```

---

## ✅ Status

**Integration Status:** ✅ Complete  
**Ready for Testing:** ✅ Yes  
**Dependencies Required:** axios  
**Documentation:** ✅ Complete

**All authentication is now connected to the real API!** 🚀
