# DNC SaaS Application - Issues and Bug Report

## Overview
This document outlines various issues and bugs identified in the DNC SaaS application across different user roles and functionalities.

## Issues by Category

### 1. Compliance and Dashboard Issues

#### 1.1 Compliance Update Notification
- **Issue**: When compliance is updated, agents don't receive any popup notification
- **Impact**: Agents are not aware of compliance changes
- **Priority**: High
- **Expected Behavior**: Agents should receive a popup notification when compliance is updated

#### 1.2 Dashboard Data Loading Error
- **Issue**: Validation message displays "Failed to load dashboard data" after compliance updates
- **Workaround**: Page refresh resolves the issue and loads dashboard automatically
- **Priority**: High
- **Expected Behavior**: Dashboard should load data automatically without requiring refresh

### 2. Organization Admin - Fed DNC Issues

#### 2.1 Archived Files Summary Card
- **Issue**: "Archived Files" summary card displays static "0" count
- **Location**: Organization Admin - Fed DNC Dashboard
- **Priority**: Medium
- **Expected Behavior**: Should display actual count of archived files

#### 2.2 File Upload Validation
- **Issue**: Fed DNC file upload fails without showing validation reasons for:
  - Invalid phone number format (alphabets)
  - Numbers with more than 10 digits
- **Location**: Organization Admin - Fed DNC - Upload File
- **Priority**: High
- **Expected Behavior**: Should display specific validation error messages

#### 2.3 File Management - Uploaded By Field
- **Issue**: "Uploaded by" field displays "Unknown" in file details view
- **Location**: Organization Admin - Fed DNC - File Management - View Details
- **Priority**: Medium
- **Expected Behavior**: Should display actual user who uploaded the file

### 3. Organization Admin - Activity Logs Issues

#### 3.1 Pagination Problems
- **Issue**: Activity Logs list displays only first 10 activities
- **Problem**: When user clicks page 2 from pagination, it displays "No activities found"
- **Location**: Organization Admin - Activity Logs - Activity Logs List
- **Priority**: High
- **Expected Behavior**: Should display correct activities on all pagination pages

#### 3.2 Missing Logout Activity
- **Issue**: Activity Logs list does not display logout activities
- **Location**: Organization Admin - Activity Logs - Activity Logs List
- **Priority**: Medium
- **Expected Behavior**: Should log and display user logout activities

#### 3.3 Date Filter Not Working
- **Issue**: Start Date and End Date filters are not functioning
- **Location**: Organization Admin - Activity Logs
- **Priority**: High
- **Expected Behavior**: Should filter activities based on selected date range

#### 3.4 Activity Type Filter Issues
- **Issue**: Compliance Type filter does not filter the activity list
- **Location**: Organization Admin - Activity Logs - Activity Type Filter
- **Priority**: High
- **Expected Behavior**: Should filter activities based on selected compliance type

### 4. Organization Admin - Dashboard Issues

#### 4.1 Misdirected Summary Card
- **Issue**: "Active Today" summary card redirects to Activity Logs instead of Internal DNC filtered view
- **Location**: Organization Admin - Dashboard
- **Priority**: Medium
- **Expected Behavior**: Should redirect to Internal DNC filtered view

### 5. Agent Issues

#### 5.1 Missing Compliance Popup
- **Issue**: Missing compliance acceptance popup when 1 or more compliances remain unaccepted
- **Location**: Agent Dashboard/Compliance Section
- **Priority**: High
- **Expected Behavior**: Should show popup for unaccepted compliances

#### 5.2 National DNC Verification Form Issues
- **Issue**: National DNC Verification result form displays:
  - Invalid Date
  - Empty Collection field
  - Status field not aligned
  - Collection displayed in wrong place
- **Location**: Agent - Verify DNC - National DNC Verification Result Form
- **Priority**: High
- **Expected Behavior**: Should display correct date, collection data, and proper field alignment

#### 5.3 Phone Number Paste Issue
- **Issue**: When user pastes a number in "Add another number" field, it only pastes 8 digits
- **Location**: Agent - Verify DNC - Add another number
- **Priority**: Medium
- **Expected Behavior**: Should paste complete phone number

#### 5.4 Add Entry Button Issue
- **Issue**: "Add Another Entry" saves only the first number. Other manually added numbers are not saved
- **Location**: Agent - Add Entry - Add Another Entry Button
- **Priority**: High
- **Expected Behavior**: Should save all manually added numbers

### 6. Organization Admin - Settings Issues

#### 6.1 Domain Access Control Issues

##### 6.1.1 Invalid Date Display
- **Issue**: "Last Updated" field displays "Invalid Date"
- **Location**: Organization Admin - Setting - Domain Access Control
- **Priority**: Medium
- **Expected Behavior**: Should display correct last updated date

##### 6.1.2 Missing Close Button
- **Issue**: Missing Close/Exit button in Edit Domain Access form
- **Location**: Organization Admin - Setting - Edit Domain Access
- **Priority**: Medium
- **Expected Behavior**: Should have a close/exit button

##### 6.1.3 Duplicate Domain Names
- **Issue**: System allows duplicate domain names without validation
- **Location**: Organization Admin - Setting - Add Domain
- **Priority**: High
- **Expected Behavior**: Should validate and prevent duplicate domain names

##### 6.1.4 Description Field Validation
- **Issue**: Description field does not have validation for maximum characters
- **Location**: Organization Admin - Setting - Domain Access Control - Add/Edit Domain
- **Priority**: Low
- **Expected Behavior**: Should have character limit validation

##### 6.1.5 Button Styling Issues
- **Issue**: Activate or Deactivate buttons don't look like buttons
- **Location**: Organization Admin - Setting - Domain Access Control
- **Priority**: Low
- **Expected Behavior**: Should have proper button styling

#### 6.2 Compliance Issues

##### 6.2.1 Missing Agent Acceptance History
- **Issue**: No Agent Acceptance History is displayed
- **Location**: Organization Admin - Compliances - Agent Logs
- **Priority**: Medium
- **Expected Behavior**: Should display agent compliance acceptance history

### 7. Terms & Conditions Issues

#### 7.1 Navigation Issues
- **Issue**: Terms And Conditions Page does not have proper navigation after accepting for readability
- **Location**: Terms & Conditions Page
- **Priority**: Medium
- **Expected Behavior**: Should provide proper navigation options after acceptance

## Priority Summary

### High Priority Issues

3. File upload validation issues
8. National DNC verification form issues
10. Duplicate domain names allowed

### Medium Priority Issues
1. Archived files static count
5. Invalid date display
6. Missing close button
7. Missing agent acceptance history

### Low Priority Issues
1. Description field character validation
2. Button styling issues

## Recommendations

1. **Immediate Action Required**: Address all high-priority issues as they impact core functionality
2. **User Experience Focus**: Prioritize issues that affect user workflow and data visibility
3. **Data Integrity**: Fix issues related to data display and validation
4. **Consistency**: Ensure consistent behavior across all similar features
5. **Testing**: Implement comprehensive testing for pagination, filters, and form validations

## Technical Notes

- Many issues seem to be related to data loading and validation
- Pagination and filtering functionality needs thorough review
- Form validations need improvement across the application
- User notification system requires enhancement
- Date handling and display needs standardization

## Next Steps

1. Create detailed technical tasks for each issue
2. Assign priorities based on business impact
3. Estimate development effort for each fix
4. Plan testing strategy for fixed issues
5. Implement monitoring to prevent similar issues in future
