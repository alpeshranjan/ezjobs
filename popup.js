// DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeBtn = document.getElementById('removeBtn');
const uploadBtn = document.getElementById('uploadBtn');
const statusMessage = document.getElementById('statusMessage');
const candidateNameInput = document.getElementById('candidateName');
const candidateEmailInput = document.getElementById('candidateEmail');
const apiUrlInput = document.getElementById('apiUrl');

let selectedFile = null;

// Load saved API URL from storage
chrome.storage.sync.get(['apiUrl'], (result) => {
  if (result.apiUrl) {
    apiUrlInput.value = result.apiUrl;
  }
});

// Save API URL when changed
apiUrlInput.addEventListener('change', () => {
  chrome.storage.sync.set({ apiUrl: apiUrlInput.value });
});

// Click to upload
uploadArea.addEventListener('click', () => {
  fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
  handleFileSelect(e.target.files[0]);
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
    handleFileSelect(file);
  }
});

// Handle file selection
function handleFileSelect(file) {
  if (!file) return;

  // Validate file type
  const validTypes = ['application/pdf', 'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (!validTypes.includes(file.type)) {
    showStatus('Please upload a PDF, DOC, or DOCX file', 'error');
    return;
  }

  // Validate file size (10MB)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxSize) {
    showStatus('File size must be less than 10MB', 'error');
    return;
  }

  selectedFile = file;
  displayFileInfo(file);
  updateUploadButton();
}

// Display file info
function displayFileInfo(file) {
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  fileInfo.style.display = 'flex';
  uploadArea.style.display = 'none';
}

// Remove file
removeBtn.addEventListener('click', () => {
  selectedFile = null;
  fileInput.value = '';
  fileInfo.style.display = 'none';
  uploadArea.style.display = 'block';
  updateUploadButton();
  hideStatus();
});

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Update upload button state
function updateUploadButton() {
  const hasFile = selectedFile !== null;
  const hasName = candidateNameInput.value.trim() !== '';
  uploadBtn.disabled = !(hasFile && hasName);
}

// Input validation
candidateNameInput.addEventListener('input', updateUploadButton);
candidateEmailInput.addEventListener('input', updateUploadButton);

// Upload button click
uploadBtn.addEventListener('click', async () => {
  if (!selectedFile || uploadBtn.disabled) return;

  const name = candidateNameInput.value.trim();
  const email = candidateEmailInput.value.trim();
  const apiUrl = apiUrlInput.value.trim();

  if (!name) {
    showStatus('Please enter candidate name', 'error');
    return;
  }

  if (!apiUrl) {
    showStatus('Please enter API endpoint URL', 'error');
    return;
  }

  await uploadResume(selectedFile, name, email, apiUrl);
});

// Upload resume to server
async function uploadResume(file, name, email, apiUrl) {
  try {
    // Show loading state
    uploadBtn.disabled = true;
    uploadBtn.querySelector('.btn-text').style.display = 'none';
    uploadBtn.querySelector('.btn-loader').style.display = 'block';
    hideStatus();

    // Create FormData
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('candidateName', name);
    if (email) {
      formData.append('candidateEmail', email);
    }

    // Send to server
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Upload failed');
    }

    // Success
    showStatus('Resume uploaded successfully!', 'success');
    
    // Reset form after 2 seconds
    setTimeout(() => {
      selectedFile = null;
      fileInput.value = '';
      fileInfo.style.display = 'none';
      uploadArea.style.display = 'block';
      candidateNameInput.value = '';
      candidateEmailInput.value = '';
      updateUploadButton();
      hideStatus();
    }, 2000);

  } catch (error) {
    console.error('Upload error:', error);
    showStatus(error.message || 'Failed to upload resume. Please check your API endpoint.', 'error');
  } finally {
    // Reset button state
    uploadBtn.disabled = false;
    uploadBtn.querySelector('.btn-text').style.display = 'block';
    uploadBtn.querySelector('.btn-loader').style.display = 'none';
    updateUploadButton();
  }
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

