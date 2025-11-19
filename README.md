# Job Application Assistant Chrome Extension

A Chrome extension that helps streamline job applications by uploading resumes and extracting job data from job posting websites. Designed to work with LLM-powered APIs (like LangChain) for intelligent job application processing.

## Features

- 📄 **Dual Resume Upload**: Upload both a general resume and a job-specific resume
- 🎯 **Job Data Extraction**: Automatically extract job information from popular job sites (LinkedIn, Indeed, Glassdoor, and more)
- 🖱️ **Drag & Drop**: Easy file upload with drag-and-drop support
- 🤖 **LLM API Integration**: Ready-to-use boilerplate for connecting to LangChain or other LLM APIs
- 🎨 **Modern UI**: Clean, professional interface with gradient design
- ✅ **File Validation**: PDF-only uploads with size validation
- 💾 **Local Storage**: Saves API endpoint configuration

## Project Structure

```
resume-uploader-extension/
├── manifest.json          # Chrome extension manifest
├── popup.html            # Extension popup UI
├── popup.css             # Extension styles
├── popup.js              # Extension logic
├── content.js            # Content script for job data extraction
├── icons/                # Extension icons
└── README.md             # This file
```

## Setup Instructions

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `resume-uploader-extension` folder
5. The extension should now appear in your extensions list

### 2. Create Extension Icons (Optional)

- Create three icon files: `icon16.png`, `icon48.png`, and `icon128.png`
- Place them in the `icons/` directory
- If you don't have icons, the extension will still work but may show a default icon

## Usage

### Step 1: Navigate to a Job Posting

Visit a job posting page on:
- LinkedIn
- Indeed
- Glassdoor
- Or any other job site (generic extraction will be attempted)

### Step 2: Open the Extension

Click the extension icon in your Chrome toolbar.

### Step 3: Extract Job Data

1. Click the **"Extract from Page"** button
2. The extension will automatically extract:
   - Company Name
   - Job Title
   - Job Description
   - Location
   - Salary (if available)
   - Job URL

### Step 4: Upload Resumes

1. **General Resume**: Upload your standard resume (PDF only)
   - Click the upload area or drag & drop
   - This is your general-purpose resume

2. **Job-Specific Resume**: Upload your customized resume (PDF only)
   - Click the upload area or drag & drop
   - This is your resume tailored for the specific job

**Note**: You can upload one or both resumes. At least one resume is required to proceed.

### Step 5: Configure API Endpoint

Enter your LLM API endpoint URL (e.g., `https://your-api.com/process`)

### Step 6: Send to API

Click **"Send to LLM API"** to send:
- Both resumes (if uploaded)
- All extracted job data
- To your configured API endpoint

## API Integration

The extension sends data to your API in the following format:

### Request Format

**Method**: `POST`  
**Content-Type**: `multipart/form-data`

**Form Data**:
- `generalResume`: File (PDF) - Optional
- `specificResume`: File (PDF) - Optional
- `jobData`: JSON string containing:
  ```json
  {
    "companyName": "Company Name",
    "jobTitle": "Job Title",
    "jobDescription": "Full job description...",
    "location": "City, State",
    "salary": "Salary range",
    "jobUrl": "https://job-posting-url.com"
  }
  ```

### API Boilerplate

The `sendToAPI()` function in `popup.js` contains a boilerplate implementation. Customize it based on your API requirements:

```javascript
// In popup.js - sendToAPI() function
const response = await fetch(apiUrl, {
  method: 'POST',
  body: formData
  // Add custom headers if needed:
  // headers: {
  //   'Authorization': 'Bearer YOUR_TOKEN',
  //   'X-Custom-Header': 'value'
  // }
});
```

### Example API Response Handling

Modify the success handler in `sendToAPI()` to process your API's response:

```javascript
const result = await response.json();
// Process result based on your API's response format
```

## Job Data Extraction

The extension uses a content script (`content.js`) that runs on all web pages to extract job information. It includes:

- **Site-specific selectors** for LinkedIn, Indeed, and Glassdoor
- **Generic fallback selectors** for other job sites
- **Meta tag extraction** as a fallback
- **Smart text filtering** to separate location and salary information

### Supported Sites

- ✅ LinkedIn
- ✅ Indeed
- ✅ Glassdoor
- ✅ Generic job sites (with fallback extraction)

## Customization

### Change File Size Limit

In `popup.js`, modify the validation:

```javascript
const maxSize = 10 * 1024 * 1024; // Change this value
```

### Modify Job Data Extraction

Edit `content.js` to add custom selectors for specific job sites:

```javascript
const selectors = {
  yourSite: {
    company: ['your-selector'],
    title: ['your-selector'],
    // ...
  }
}
```

### Change UI Colors

Edit `popup.css` to customize the color scheme:

```css
/* Main gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Accent colors */
color: #667eea;
```

## API Endpoint Examples

### LangChain Integration

Your API endpoint should:
1. Receive the FormData with resumes and job data
2. Process PDFs (extract text, analyze content)
3. Use LangChain to:
   - Compare resumes with job description
   - Generate insights or recommendations
   - Create tailored responses
4. Return results to the extension (optional)

### Example Backend Structure

```python
# Example Flask/FastAPI endpoint
@app.post("/process")
async def process_application(
    generalResume: UploadFile = None,
    specificResume: UploadFile = None,
    jobData: str = Form(...)
):
    # Parse job data
    job_info = json.loads(jobData)
    
    # Process resumes with LangChain
    # ... your LLM processing logic ...
    
    return {"status": "success", "results": {...}}
```

## Troubleshooting

### Extension not loading
- Make sure all files are in the correct directory structure
- Check the browser console for errors (F12)
- Verify the manifest.json is valid JSON

### Job data not extracting
- Make sure you're on a job posting page
- Try manually entering the data if extraction fails
- Check browser console for content script errors

### API call fails
- Verify your API endpoint URL is correct
- Check CORS settings on your API server
- Ensure your API accepts multipart/form-data
- Check browser console for detailed error messages

### File upload issues
- Make sure files are PDF format
- Check file size (max 10MB)
- Try refreshing the extension popup

## Security Considerations

⚠️ **Important**: This extension sends data to external APIs. For production use:

1. Add authentication/authorization
2. Use HTTPS for all API calls
3. Implement rate limiting
4. Add input sanitization
5. Encrypt sensitive data
6. Implement proper error handling
7. Add user consent dialogs

## Development

### Testing Job Data Extraction

1. Open a job posting page
2. Open browser DevTools (F12)
3. Go to Console tab
4. Type: `extractJobData()`
5. See the extracted data object

### Debugging

- Check `chrome://extensions/` → "Errors" button
- Use browser DevTools console
- Check Network tab for API calls

## License

This project is open source and available for modification and distribution.

## Support

For issues or questions:
- Chrome Extension docs: https://developer.chrome.com/docs/extensions/
- LangChain docs: https://python.langchain.com/
