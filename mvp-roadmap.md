# DNC SaaS Application - MVP Roadmap

## Overview
This document outlines the development roadmap organized into 5 MVPs, prioritizing critical functionality and user experience improvements.

---

## 🎯 MVP 1: Core Authentication & Security
**Focus**: Critical security issues and basic authentication functionality

### To Do Tasks (3)
- **Sign In Page- Form validation errors do not auto-focus on the specific input field**
  - Priority: High - Core user experience
  - Module: Authentication

- **Organization Admin-Role Management-Sub-Admins-Actions-View Details-Delete Sub-Admin button functionality is not working**
  - Issue: "Request failed with code 404" error
  - Priority: Critical - Security vulnerability

- **Organization Admin-Role Management-Sub-Admin-Actions-View Details-Sub Admin Details Form-Activate/Deactivate button not working**
  - Issue: "Request Failed with status code 404" and incorrect icons
  - Priority: Critical - User management security

### Re-open Tasks (2)
- **Organization Admin-Login & Access-When Organization Admin Deactivate agent and that agent remain logged in even he is gets deactivated by Organization admin, Continue the using the system**
  - Priority: Critical - Major security flaw

- **Sign In Page-Password Field-A second "Show Password" option appears when typing the password even though one is already present**
  - Priority: Medium - UX issue in authentication

**MVP 1 Timeline**: 1-2 weeks
**Success Criteria**: All authentication flows work securely, no unauthorized access

---

## 🎯 MVP 2: Form Validation & User Experience
**Focus**: Improving form usability and validation across the application

### To Do Tasks (1)
- **Organization Admin-Compliance-Create-Create form fields do not auto-focus when validation errors occur**
  - Priority: High - Core form UX

### Re-open Tasks (4)
- **Login Page-Create Account Page-Form validation errors do not auto-focus on the specific input field**
  - Priority: High - User onboarding experience

- **Organization Admin-Role Management-Sub Admins-Actions-Edit-Edit Sub-Admin-Edit Sub-Admin form missing mandatory fields symball "*" and Form validation errors do not auto-focus on the specific input field**
  - Priority: High - Form clarity and usability

- **Organization Admin-Compliance-Create-Multiple validation messages are displayed when creating a compliance with an existing compliance type**
  - Priority: Medium - Confusing error messages

- **Organization Admin-Compliance-Add Compliance-Validation message for Compliance Title is incorrect.it repeats validation message of Compliance Type**
  - Priority: Medium - Incorrect validation messages

**MVP 2 Timeline**: 1-2 weeks
**Success Criteria**: All forms have proper validation, auto-focus, and clear error messages

---

## 🎯 MVP 3: Role Management & Permissions
**Focus**: Fixing permission system and role management functionality

### To Do Tasks (4)
- **Organization Admin-Role Management-After giving Sub-Admin permissions Sub-Admin unable to perform that activities**
  - Priority: Critical - Core functionality broken

- **Organization Admin-Role Management-Roles & Permissions-Organization Sub-Admin- Clicking "View Users" Button display error**
  - Priority: High - Navigation broken

- **Organization Admin-Role Management-Roles & Permissions-Organization Sub-Admin-"Manage Permissions" button incorrectly navigating to Organization Admin dashboard**
  - Priority: High - Navigation broken

- **Organization Admin-Agent Management-Action Buttons-Manage Permissions-"View Verification History" and "View Own Verifications Only" permissions are not working**
  - Priority: High - Permission system broken

### Re-open Tasks (1)
- **Organization Admin-Role Management-Same ID created every sub admin**
  - Priority: High - Data integrity issue

**MVP 3 Timeline**: 2-3 weeks
**Success Criteria**: Permission system works correctly, all role management functions operational

---

## 🎯 MVP 4: Data Management & Core Features
**Focus**: Essential data operations and core business functionality

### To Do Tasks (4)
- **Organization Admin-Compliance-Compliance List-Archived compliance is removed completely from the compliance list**
  - Priority: High - Data visibility issue

- **Organization Admin-Compliance-Actions-Archive Button Not Working and not archived the Compliances & No Confirmation Message Appeared**
  - Priority: High - Core functionality broken

- **Organization Admin-Activity Logs-Peak Hour Activity Graph-Peak Hour Activity Graph not displaying today's data**
  - Priority: Medium - Analytics not working

- **Organization Admin-Dashboard-Dashboard take extra time to load than other pages and loader appeared**
  - Priority: Medium - Performance issue

### Re-open Tasks (3)
- **Agent-Verify DNC-In some cases when user Copy-Paste any number it only paste 8 digit of that number**
  - Priority: High - Core functionality broken

- **Organization Admin-Agent Management-All Agents List-Agent Details Page-Activity Summary-Activity Summary does not display Total Entries and Last Activity**
  - Priority: Medium - Data display issue

- **Oraganization Admin-Compliance-Search functionality does not trim leading and trailing spaces**
  - Priority: Medium - Search functionality issue

**MVP 4 Timeline**: 2-3 weeks
**Success Criteria**: Core data operations work, analytics display correctly, search functions properly

---

## 🎯 MVP 5: UI Polish & Advanced Features
**Focus**: User interface improvements and advanced functionality

### To Do Tasks (3)
- **Agent -When the Admin does not grant any permissions to an agent, the agent is still redirected to the Dashboard and can perform Quick Actions**
  - Priority: High - Permission bypass issue

- **Organization Admin-After Refresh on any page,refresh navigate automatically to dashboard page**
  - Priority: Medium - Navigation persistence

- **Organization admin-Internal DNC-Actions-Edit Entry-Status dropdown giving option "removed" instead of "Deactivate"**
  - Priority: Low - UI consistency

### Re-open Tasks (5)
- **Organization Admin-Compliance-Create-Description Field-Text Format Buttons-Inserted image is not displayed successfully in the Description field**
  - Priority: Low - Rich text editor feature

- **Organization Admin-Compliance-Create-Description Field-Text Format Buttons-Description field text format buttons for Code Block and Highlight are not working**
  - Priority: Low - Rich text editor feature

- **Organization Admin-Compliance-Create-Description Field-Text Format Buttons-Description field text format button for Text Color is not changing the background color**
  - Priority: Low - Rich text editor feature

- **Organization Admin-Compliance-Create-Description Field-Text Format Buttons-Heading Buttons(H1,H2,H3)**
  - Priority: Low - Rich text editor feature

- **Organization Admin-Compliance-Create-Description Field-Text Format Buttons-Bullet List & Numbered List functionalities are not working**
  - Priority: Low - Rich text editor feature

**MVP 5 Timeline**: 3-4 weeks
**Success Criteria**: Polished UI, advanced features working, consistent user experience

---

## 📊 MVP Summary

| MVP | To Do | Re-open | Total | Focus Area |
|-----|-------|---------|-------|------------|
| **MVP 1** | 3 | 2 | 5 | Authentication & Security |
| **MVP 2** | 1 | 4 | 5 | Form Validation & UX |
| **MVP 3** | 4 | 1 | 5 | Role Management & Permissions |
| **MVP 4** | 4 | 3 | 7 | Data Management & Core Features |
| **MVP 5** | 3 | 5 | 8 | UI Polish & Advanced Features |
| **Total** | 15 | 15 | 30 | **Complete Application** |

---

## 🚀 Implementation Strategy

### Phase 1: MVP 1 & 2 (Weeks 1-4)
**Critical Foundation**
- Fix all security vulnerabilities
- Implement proper form validation
- Ensure authentication flows work correctly

### Phase 2: MVP 3 (Weeks 5-7)
**Permission System**
- Complete role management functionality
- Fix permission-based access control
- Resolve navigation issues

### Phase 3: MVP 4 (Weeks 8-10)
**Core Business Logic**
- Fix data management operations
- Implement proper analytics
- Optimize performance

### Phase 4: MVP 5 (Weeks 11-14)
**Polish & Enhancement**
- Improve UI consistency
- Implement advanced features
- Complete user experience improvements

---

## 🎯 Success Metrics

### MVP 1 Success Metrics
- ✅ Zero unauthorized access incidents
- ✅ All authentication flows complete successfully
- ✅ Admin can manage user activation/deactivation

### MVP 2 Success Metrics
- ✅ 100% forms have proper validation
- ✅ Auto-focus works on all invalid fields
- ✅ Clear, actionable error messages

### MVP 3 Success Metrics
- ✅ Permission system works 100% correctly
- ✅ All role management functions operational
- ✅ No navigation errors in role management

### MVP 4 Success Metrics
- ✅ All core data operations work
- ✅ Analytics display real-time data
- ✅ Search functionality works efficiently

### MVP 5 Success Metrics
- ✅ Consistent UI across all modules
- ✅ Advanced features fully functional
- ✅ Excellent user experience scores

---

## 📋 Quick Reference

### Critical Issues (Fix Immediately)
1. **Security**: Deactivated agents staying logged in
2. **API**: 404 errors on delete operations
3. **Permissions**: Users accessing without proper permissions
4. **Core Functions**: Copy-paste truncating phone numbers

### High Priority (Fix Within 2 Weeks)
1. **Form Validation**: Auto-focus on all forms
2. **Role Management**: Permission system fixes
3. **Navigation**: Incorrect routing issues
4. **Data Display**: Missing or incorrect data

### Medium Priority (Fix Within 4 Weeks)
1. **UI/UX**: Button states and alignment
2. **Performance**: Dashboard loading time
3. **Analytics**: Graph data accuracy
4. **Search**: Filter improvements

### Low Priority (Fix Within 6 Weeks)
1. **Rich Text**: Editor formatting features
2. **UI Polish**: Visual consistency
3. **Advanced Features**: Nice-to-have functionality

---

*Last Updated: January 21, 2026*
*Total MVPs: 5*
*Total Tasks: 30*
*Estimated Timeline: 14 weeks*
