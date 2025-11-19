// DOM elements
const generalUploadArea = document.getElementById('generalUploadArea');
const generalFileInput = document.getElementById('generalFileInput');
const generalFileInfo = document.getElementById('generalFileInfo');
const generalFileName = document.getElementById('generalFileName');
const generalFileSize = document.getElementById('generalFileSize');
const generalRemoveBtn = document.getElementById('generalRemoveBtn');

const specificUploadArea = document.getElementById('specificUploadArea');
const specificFileInput = document.getElementById('specificFileInput');
const specificFileInfo = document.getElementById('specificFileInfo');
const specificFileName = document.getElementById('specificFileName');
const specificFileSize = document.getElementById('specificFileSize');
const specificRemoveBtn = document.getElementById('specificRemoveBtn');

const extractBtn = document.getElementById('extractBtn');
const submitBtn = document.getElementById('submitBtn');
const statusMessage = document.getElementById('statusMessage');
const apiUrlInput = document.getElementById('apiUrl');

// Job data fields
const companyNameInput = document.getElementById('companyName');
const jobTitleInput = document.getElementById('jobTitle');
const jobDescriptionInput = document.getElementById('jobDescription');
const locationInput = document.getElementById('location');
const salaryInput = document.getElementById('salary');
const jobUrlInput = document.getElementById('jobUrl');

let generalResume = null;
let specificResume = null;

// Load saved data from storage
chrome.storage.sync.get(['apiUrl', 'generalResume', 'specificResume'], (result) => {
  if (result.apiUrl) {
    apiUrlInput.value = result.apiUrl;
  }
  // Could load saved resume data here if needed
});

// Save API URL when changed
apiUrlInput.addEventListener('change', () => {
  chrome.storage.sync.set({ apiUrl: apiUrlInput.value });
});

// Get current tab URL
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs[0]) {
    jobUrlInput.value = tabs[0].url;
  }
});

// Extract job data from current page
extractBtn.addEventListener('click', async () => {
  try {
    extractBtn.disabled = true;
    extractBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> Extracting...';
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, { action: 'extractJobData' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus('Could not extract data. Make sure you are on a job posting page.', 'error');
        extractBtn.disabled = false;
        extractBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"></path><line x1="7" y1="11" x2="17" y2="11"></line><line x1="7" y1="15" x2="17" y2="15"></line><line x1="7" y1="19" x2="17" y2="19"></line><line x1="9" y1="7" x2="9" y2="21"></line></svg> Extract from Page';
        return;
      }
      
      if (response && response.success) {
        const data = response.data;
        companyNameInput.value = data.companyName || '';
        jobTitleInput.value = data.jobTitle || '';
        jobDescriptionInput.value = data.jobDescription || '';
        locationInput.value = data.location || '';
        salaryInput.value = data.salary || '';
        jobUrlInput.value = data.jobUrl || tab.url;
        
        showStatus('Job data extracted successfully!', 'success');
        setTimeout(hideStatus, 2000);
      } else {
        showStatus('No job data found on this page.', 'info');
      }
      
      extractBtn.disabled = false;
      extractBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"></path><line x1="7" y1="11" x2="17" y2="11"></line><line x1="7" y1="15" x2="17" y2="15"></line><line x1="7" y1="19" x2="17" y2="19"></line><line x1="9" y1="7" x2="9" y2="21"></line></svg> Extract from Page';
    });
  } catch (error) {
    console.error('Extraction error:', error);
    showStatus('Error extracting job data', 'error');
    extractBtn.disabled = false;
    extractBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"></path><line x1="7" y1="11" x2="17" y2="11"></line><line x1="7" y1="15" x2="17" y2="15"></line><line x1="7" y1="19" x2="17" y2="19"></line><line x1="9" y1="7" x2="9" y2="21"></line></svg> Extract from Page';
  }
});

// General Resume Upload Handlers
setupFileUpload(
  generalUploadArea,
  generalFileInput,
  generalFileInfo,
  generalFileName,
  generalFileSize,
  generalRemoveBtn,
  (file) => { generalResume = file; updateSubmitButton(); },
  () => { generalResume = null; updateSubmitButton(); }
);

// Job-Specific Resume Upload Handlers
setupFileUpload(
  specificUploadArea,
  specificFileInput,
  specificFileInfo,
  specificFileName,
  specificFileSize,
  specificRemoveBtn,
  (file) => { specificResume = file; updateSubmitButton(); },
  () => { specificResume = null; updateSubmitButton(); }
);

// Setup file upload functionality
function setupFileUpload(uploadArea, fileInput, fileInfo, fileNameEl, fileSizeEl, removeBtn, onSelect, onRemove) {
  // Click to upload
  uploadArea.addEventListener('click', () => {
    fileInput.click();
  });

  // File input change
  fileInput.addEventListener('change', (e) => {
    handleFileSelect(e.target.files[0], uploadArea, fileInfo, fileNameEl, fileSizeEl, onSelect);
  });

  // Drag and drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file, uploadArea, fileInfo, fileNameEl, fileSizeEl, onSelect);
    }
  });

  // Remove file
  removeBtn.addEventListener('click', () => {
    fileInput.value = '';
    fileInfo.style.display = 'none';
    uploadArea.style.display = 'block';
    onRemove();
    hideStatus();
  });
}

// Handle file selection
function handleFileSelect(file, uploadArea, fileInfo, fileNameEl, fileSizeEl, onSelect) {
  if (!file) return;

  // Validate file type (PDF only)
  if (file.type !== 'application/pdf') {
    showStatus('Please upload a PDF file', 'error');
    return;
  }

  // Validate file size (10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    showStatus('File size must be less than 10MB', 'error');
    return;
  }

  displayFileInfo(file, uploadArea, fileInfo, fileNameEl, fileSizeEl);
  onSelect(file);
}

// Display file info
function displayFileInfo(file, uploadArea, fileInfo, fileNameEl, fileSizeEl) {
  fileNameEl.textContent = file.name;
  fileSizeEl.textContent = formatFileSize(file.size);
  fileInfo.style.display = 'flex';
  uploadArea.style.display = 'none';
}

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Update submit button state
function updateSubmitButton() {
  const hasGeneralResume = generalResume !== null;
  const hasSpecificResume = specificResume !== null;
  const hasApiUrl = apiUrlInput.value.trim() !== '';
  
  // At least one resume and API URL required
  submitBtn.disabled = !((hasGeneralResume || hasSpecificResume) && hasApiUrl);
}

apiUrlInput.addEventListener('input', updateSubmitButton);

// Submit button click
submitBtn.addEventListener('click', async () => {
  if (submitBtn.disabled) return;

  const apiUrl = apiUrlInput.value.trim();
  if (!apiUrl) {
    showStatus('Please enter API endpoint URL', 'error');
    return;
  }

  if (!generalResume && !specificResume) {
    showStatus('Please upload at least one resume', 'error');
    return;
  }

  await sendToAPI(apiUrl);
});

// API Integration Boilerplate
async function sendToAPI(apiUrl) {
  try {
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').style.display = 'none';
    submitBtn.querySelector('.btn-loader').style.display = 'block';
    hideStatus();

    // Prepare job data
    const jobData = {
      companyName: companyNameInput.value.trim(),
      jobTitle: jobTitleInput.value.trim(),
      jobDescription: jobDescriptionInput.value.trim(),
      location: locationInput.value.trim(),
      salary: salaryInput.value.trim(),
      jobUrl: jobUrlInput.value.trim()
    };

    // Create FormData
    const formData = new FormData();
    
    // Add resumes
    if (generalResume) {
      formData.append('generalResume', generalResume);
    }
    if (specificResume) {
      formData.append('specificResume', specificResume);
    }

    // Add job data as JSON string (or you can append each field separately)
    formData.append('jobData', JSON.stringify(jobData));

    // TODO: Replace this with your actual API call
    // This is a boilerplate - customize based on your API requirements
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData
      // Add headers if your API requires them
      // headers: {
      //   'Authorization': 'Bearer YOUR_TOKEN',
      // }
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();

    // Success
    showStatus('Data sent to LLM API successfully!', 'success');
    
    // Optionally reset form after success
    // setTimeout(() => {
    //   resetForm();
    // }, 3000);

  } catch (error) {
    console.error('API error:', error);
    showStatus(error.message || 'Failed to send data to API. Please check your endpoint.', 'error');
  } finally {
    // Reset button state
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn-text').style.display = 'block';
    submitBtn.querySelector('.btn-loader').style.display = 'none';
    updateSubmitButton();
  }
}

// Helper function to reset form (optional)
function resetForm() {
  generalResume = null;
  specificResume = null;
  generalFileInput.value = '';
  specificFileInput.value = '';
  generalFileInfo.style.display = 'none';
  specificFileInfo.style.display = 'none';
  generalUploadArea.style.display = 'block';
  specificUploadArea.style.display = 'block';
  companyNameInput.value = '';
  jobTitleInput.value = '';
  jobDescriptionInput.value = '';
  locationInput.value = '';
  salaryInput.value = '';
  updateSubmitButton();
  hideStatus();
}

// Show status message
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

// Hide status message
function hideStatus() {
  statusMessage.className = 'status-message';
  statusMessage.textContent = '';
}
