# File Upload Cancellation - Causes and Solutions

## Overview
This document covers common causes of file upload cancellations in the DNC upload system and provides comprehensive solutions for each scenario.

## Common Causes and Solutions

### 1. Network Issues

#### **Causes:**
- Unstable internet connection
- Network timeout during large file uploads
- Intermittent connectivity loss
- Firewall or proxy blocking long-running requests

#### **Solutions:**
```typescript
// Add retry mechanism with exponential backoff
const uploadWithRetry = async (file: File, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await uploadFile(file);
      break;
    } catch (error) {
      if (attempt === maxRetries) throw error;
      
      const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay));
      
      toast.info(`Upload failed, retrying... (Attempt ${attempt}/${maxRetries})`);
    }
  }
};

// Add network status monitoring
const checkNetworkStatus = () => {
  if (!navigator.onLine) {
    toast.error("No internet connection. Please check your network.");
    return false;
  }
  return true;
};
```

#### **Prevention:**
- Check network status before upload
- Implement automatic retry mechanism
- Show connection status indicator
- Allow pause/resume functionality

---

### 2. File Size Limitations

#### **Causes:**
- File exceeds server upload limits
- Browser timeout for large files
- Insufficient memory on client/server
- CDN or proxy size restrictions

#### **Solutions:**
```typescript
// Enhanced file size validation
const validateFileSize = (file: File) => {
  const MAX_SIZE = 100 * 1024 * 1024; // 100MB
  const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
  
  if (file.size > MAX_SIZE) {
    toast.error(`File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds ${MAX_SIZE / 1024 / 1024}MB limit`);
    return false;
  }
  
  // For large files, suggest chunked upload
  if (file.size > CHUNK_SIZE) {
    return 'chunked';
  }
  
  return 'normal';
};

// Chunked upload implementation
const uploadInChunks = async (file: File) => {
  const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const chunk = file.slice(start, end);
    
    const formData = new FormData();
    formData.append('chunk', chunk);
    formData.append('chunkIndex', chunkIndex.toString());
    formData.append('totalChunks', totalChunks.toString());
    formData.append('fileName', file.name);
    
    await api.post('/national-dnc/upload-chunk', formData);
    
    toast.info(`Uploading chunk ${chunkIndex + 1}/${totalChunks}`);
  }
  
  // Notify server to combine chunks
  await api.post('/national-dnc/combine-chunks', { fileName: file.name });
};
```

#### **Prevention:**
- Implement chunked upload for large files
- Show progress indicators
- Allow file compression before upload
- Provide clear size limits upfront

---

### 3. Server-Side Issues

#### **Causes:**
- Server timeout during processing
- Insufficient server resources
- Database connection issues
- File system permissions
- Concurrent upload limits

#### **Solutions:**
```typescript
// Enhanced error handling with server feedback
const handleUpload = async () => {
  if (!selectedFile) {
    toast.error("Please select a file to upload");
    return;
  }

  // Pre-upload validation
  const validationResult = validateFileSize(selectedFile);
  if (validationResult === false) return;
  
  if (validationResult === 'chunked') {
    await uploadInChunks(selectedFile);
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);

  setUploading(true);
  const uploadStartTime = Date.now();
  
  try {
    // Add timeout handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10 * 60 * 1000); // 10 minutes

    const response = await api.post("/national-dnc/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal: controller.signal,
      onUploadProgress: (progressEvent) => {
        const progress = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setUploadingProgress(progress);
      },
    });

    clearTimeout(timeoutId);

    if (response.success) {
      const uploadTime = Date.now() - uploadStartTime;
      toast.success(`File uploaded successfully in ${(uploadTime / 1000).toFixed(1)}s. Processing started.`);
      setSelectedFile(null);
      setActiveTab("files");

      setTimeout(() => {
        fetchCurrentDnc();
        fetchFiles();
        fetchStatistics();
      }, 2000);
    }
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    let errorMessage = "Upload failed";
    
    if (error.name === 'AbortError') {
      errorMessage = "Upload timed out. Please try again or contact support.";
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = "Connection lost during upload. Please check your internet connection.";
    } else if (error.response?.status === 413) {
      errorMessage = "File too large. Please compress the file or contact support.";
    } else if (error.response?.status === 503) {
      errorMessage = "Server temporarily unavailable. Please try again in a few minutes.";
    } else {
      errorMessage = error.response?.data?.message || error.message || "Upload failed";
    }
    
    toast.error(errorMessage);
    
    // Log error for debugging
    console.error('Upload error:', {
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      error: error,
      timestamp: new Date().toISOString()
    });
  } finally {
    setUploading(false);
    setUploadingProgress(0);
  }
};
```

#### **Prevention:**
- Implement proper timeout handling
- Add server health checks
- Monitor server resources
- Use queue system for large uploads

---

### 4. Browser/Client-Side Issues

#### **Causes:**
- Browser tab closed during upload
- Computer goes to sleep/hibernate
- Browser memory limits exceeded
- JavaScript errors in upload process
- Browser extensions interfering

#### **Solutions:**
```typescript
// Add browser state monitoring
const setupUploadProtection = () => {
  // Warn before closing tab during upload
  const beforeUnloadHandler = (e: BeforeUnloadEvent) => {
    if (uploading) {
      e.preventDefault();
      e.returnValue = 'Upload in progress. Are you sure you want to leave?';
      return e.returnValue;
    }
  };

  window.addEventListener('beforeunload', beforeUnloadHandler);

  // Handle page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && uploading) {
      toast.warning('Upload continuing in background. Keep this tab open.');
    }
  });

  return () => {
    window.removeEventListener('beforeunload', beforeUnloadHandler);
  };
};

// Add memory management
const optimizeMemoryUsage = () => {
  // Clear unnecessary data during upload
  if (uploading) {
    // Clear caches, temporary data, etc.
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => caches.delete(name));
      });
    }
  }
};

// Add error boundary for upload process
const uploadErrorBoundary = async (uploadFunction: () => Promise<void>) => {
  try {
    await uploadFunction();
  } catch (error) {
    // Check if it's a recoverable error
    if (isRecoverableError(error)) {
      const shouldRetry = window.confirm(
        'Upload failed. Would you like to retry?'
      );
      if (shouldRetry) {
        await uploadFunction();
      }
    } else {
      throw error;
    }
  }
};
```

#### **Prevention:**
- Add beforeunload event listeners
- Implement background upload with service workers
- Monitor memory usage
- Add error boundaries

---

### 5. File Format Issues

#### **Causes:**
- Unsupported file format
- Corrupted file data
- Invalid file encoding
- Malformed CSV/Excel structure

#### **Solutions:**
```typescript
// Enhanced file validation
const validateFileFormat = (file: File) => {
  const allowedTypes = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ];
  
  const allowedExtensions = ['.csv', '.xlsx', '.xls', '.txt'];
  
  // Check file type
  if (!allowedTypes.includes(file.type)) {
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(extension)) {
      toast.error(`Unsupported file format. Allowed formats: ${allowedExtensions.join(', ')}`);
      return false;
    }
  }
  
  // Validate file content (for CSV files)
  if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
    return validateCSVStructure(file);
  }
  
  return true;
};

const validateCSVStructure = async (file: File) => {
  try {
    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      toast.error('CSV file must contain at least a header and one data row');
      return false;
    }
    
    // Check for required columns
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const requiredColumns = ['phone', 'name', 'email']; // Adjust as needed
    
    const missingColumns = requiredColumns.filter(col => 
      !headers.some(header => header.includes(col))
    );
    
    if (missingColumns.length > 0) {
      toast.error(`CSV missing required columns: ${missingColumns.join(', ')}`);
      return false;
    }
    
    return true;
  } catch (error) {
    toast.error('Invalid CSV file format');
    return false;
  }
};
```

#### **Prevention:**
- Pre-validate file formats
- Provide file format templates
- Show format requirements clearly
- Offer file conversion tools

---

## Enhanced Upload Component

### **Complete Implementation:**
```typescript
const [uploading, setUploading] = useState(false);
const [uploadingProgress, setUploadingProgress] = useState(0);
const [uploadStartTime, setUploadStartTime] = useState<number | null>(null);
const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<number | null>(null);

const handleUpload = async () => {
  if (!selectedFile) {
    toast.error("Please select a file to upload");
    return;
  }

  // Comprehensive validation
  if (!validateFileSize(selectedFile)) return;
  if (!validateFileFormat(selectedFile)) return;
  if (!checkNetworkStatus()) return;

  const formData = new FormData();
  formData.append("file", selectedFile);

  setUploading(true);
  setUploadingProgress(0);
  setUploadStartTime(Date.now());
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15 * 60 * 1000); // 15 minutes

    const response = await api.post("/national-dnc/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal: controller.signal,
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadingProgress(progress);
          
          // Calculate estimated time remaining
          if (uploadStartTime && progressEvent.loaded > 0) {
            const elapsed = Date.now() - uploadStartTime;
            const rate = progressEvent.loaded / elapsed;
            const remaining = (progressEvent.total - progressEvent.loaded) / rate;
            setEstimatedTimeRemaining(remaining);
          }
        }
      },
    });

    clearTimeout(timeoutId);

    if (response.success) {
      toast.success("File uploaded successfully. Processing started.");
      setSelectedFile(null);
      setActiveTab("files");

      setTimeout(() => {
        fetchCurrentDnc();
        fetchFiles();
        fetchStatistics();
      }, 2000);
    }
  } catch (error: any) {
    handleUploadError(error, selectedFile);
  } finally {
    setUploading(false);
    setUploadingProgress(0);
    setUploadStartTime(null);
    setEstimatedTimeRemaining(null);
  }
};

const handleUploadError = (error: any, file: File) => {
  let errorMessage = "Upload failed";
  let actionRequired = "";
  
  if (error.name === 'AbortError') {
    errorMessage = "Upload timed out";
    actionRequired = "Try a smaller file or check your connection";
  } else if (error.code === 'ECONNABORTED') {
    errorMessage = "Connection lost";
    actionRequired = "Check your internet connection and retry";
  } else if (error.response?.status === 413) {
    errorMessage = "File too large";
    actionRequired = "Compress the file or split into smaller chunks";
  } else if (error.response?.status === 503) {
    errorMessage = "Server busy";
    actionRequired = "Wait a few minutes and retry";
  } else {
    errorMessage = error.response?.data?.message || error.message || "Upload failed";
    actionRequired = "Contact support if the problem persists";
  }
  
  toast.error(`${errorMessage}. ${actionRequired}`);
  
  // Log for debugging
  console.error('Upload error details:', {
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    error: error,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  });
};
```

## User Experience Improvements

### **Progress Indicators:**
```typescript
// Progress bar with time estimation
const UploadProgress = () => (
  <div className="space-y-2">
    <div className="flex justify-between text-sm">
      <span>Uploading... {uploadingProgress}%</span>
      {estimatedTimeRemaining && (
        <span>{Math.ceil(estimatedTimeRemaining / 1000)}s remaining</span>
      )}
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div 
        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
        style={{ width: `${uploadingProgress}%` }}
      />
    </div>
    <div className="flex gap-2">
      <button 
        onClick={() => {/* Cancel upload logic */}}
        className="text-red-600 hover:text-red-700 text-sm"
      >
        Cancel
      </button>
      <button 
        onClick={() => {/* Pause upload logic */}}
        className="text-blue-600 hover:text-blue-700 text-sm"
      >
        Pause
      </button>
    </div>
  </div>
);
```

### **Upload Status Messages:**
- Clear progress indicators
- Time remaining estimates
- Error recovery options
- Retry mechanisms
- Cancel/pause functionality

## Monitoring and Analytics

### **Track Upload Metrics:**
```typescript
const trackUploadMetrics = (file: File, success: boolean, duration: number, error?: any) => {
  const metrics = {
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    success,
    duration,
    timestamp: new Date().toISOString(),
    error: error?.message,
    userAgent: navigator.userAgent,
    connectionType: (navigator as any).connection?.effectiveType
  };
  
  // Send to analytics service
  analytics.track('file_upload', metrics);
  
  // Log for monitoring
  console.log('Upload metrics:', metrics);
};
```

## Best Practices Summary

1. **Pre-upload Validation**: Check file size, format, and network status
2. **Progress Tracking**: Show real-time progress and time estimates
3. **Error Handling**: Provide specific error messages and recovery options
4. **Retry Logic**: Implement automatic retry with exponential backoff
5. **Chunked Upload**: Handle large files with chunked upload
6. **User Protection**: Prevent accidental tab closure during upload
7. **Monitoring**: Track upload metrics for optimization
8. **Fallback Options**: Provide alternative upload methods

## Support Checklist

When users report upload cancellations, check:
- [ ] Network connection status
- [ ] File size and format
- [ ] Server logs and error messages
- [ ] Browser console errors
- [ ] Upload timing and duration
- [ ] Concurrent upload limits
- [ ] Server resource availability
- [ ] CDN/proxy configuration

This comprehensive guide should help diagnose and resolve most file upload cancellation issues in the DNC system.
