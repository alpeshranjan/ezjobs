# Resume Uploader Chrome Extension

A Chrome extension that allows you to upload resumes and store them in a database. The extension features a clean, modern UI with drag-and-drop file upload functionality.

## Features

- 📄 Upload PDF, DOC, and DOCX resume files
- 🎨 Modern, user-friendly interface
- 🖱️ Drag-and-drop file upload
- 💾 SQLite database storage
- 📊 RESTful API for managing resumes
- ✅ File validation (type and size)
- 🔄 Real-time upload status feedback

## Project Structure

```
resume-uploader-extension/
├── manifest.json          # Chrome extension manifest
├── popup.html            # Extension popup UI
├── popup.css             # Extension styles
├── popup.js              # Extension logic
├── icons/                # Extension icons (you'll need to add these)
├── server/               # Backend server
│   ├── server.js         # Express server with database
│   ├── package.json      # Node.js dependencies
│   └── uploads/          # Uploaded resume files (created automatically)
└── README.md             # This file
```

## Setup Instructions

### 1. Chrome Extension Setup

1. **Create Extension Icons** (Optional but recommended):
   - Create three icon files: `icon16.png`, `icon48.png`, and `icon128.png`
   - Place them in the `icons/` directory
   - If you don't have icons, the extension will still work but may show a default icon

2. **Load the Extension in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `resume-uploader-extension` folder
   - The extension should now appear in your extensions list

### 2. Backend Server Setup

1. **Navigate to the server directory**:
   ```bash
   cd server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Verify the server is running**:
   - The server will start on `http://localhost:3000`
   - You can test it by visiting `http://localhost:3000/api/health`

### 3. Configure the Extension

1. Click the extension icon in your Chrome toolbar
2. The default API endpoint is set to `http://localhost:3000/api/upload`
3. If your server is running on a different URL, update it in the extension popup

## Usage

1. **Click the extension icon** in your Chrome toolbar
2. **Upload a resume**:
   - Click the upload area or drag and drop a file
   - Supported formats: PDF, DOC, DOCX (max 10MB)
3. **Enter candidate information**:
   - Candidate Name (required)
   - Email (optional)
4. **Click "Upload Resume"**
5. Wait for the success confirmation

## API Endpoints

The backend server provides the following REST API endpoints:

- `POST /api/upload` - Upload a new resume
- `GET /api/resumes` - Get all resumes
- `GET /api/resumes/:id` - Get a specific resume
- `GET /api/resumes/:id/download` - Download a resume file
- `DELETE /api/resumes/:id` - Delete a resume
- `GET /api/health` - Health check endpoint

### Example API Usage

**Upload a resume:**
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "resume=@/path/to/resume.pdf" \
  -F "candidateName=John Doe" \
  -F "candidateEmail=john@example.com"
```

**Get all resumes:**
```bash
curl http://localhost:3000/api/resumes
```

**Download a resume:**
```bash
curl http://localhost:3000/api/resumes/1/download -o resume.pdf
```

## Database

The server uses SQLite to store resume metadata. The database file (`resumes.db`) is automatically created in the `server/` directory when you first run the server.

### Database Schema

```sql
CREATE TABLE resumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate_name TEXT NOT NULL,
  candidate_email TEXT,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Customization

### Change the Database

To use a different database (e.g., PostgreSQL, MySQL), modify `server/server.js`:

1. Install the appropriate database driver
2. Update the database connection code
3. Modify the SQL queries if needed

### Change the Upload Directory

Edit the `uploadsDir` variable in `server/server.js`:

```javascript
const uploadsDir = path.join(__dirname, 'uploads');
```

### Change File Size Limit

In `server/server.js`, modify the multer limits:

```javascript
limits: {
  fileSize: 10 * 1024 * 1024 // Change this value
}
```

And in `popup.js`, update the validation:

```javascript
const maxSize = 10 * 1024 * 1024; // Change this value
```

## Troubleshooting

### Extension not loading
- Make sure all files are in the correct directory structure
- Check the browser console for errors (F12)
- Verify the manifest.json is valid JSON

### Upload fails
- Ensure the backend server is running
- Check that the API endpoint URL is correct
- Verify CORS is enabled (it should be by default)
- Check server logs for errors

### Database errors
- Make sure the server directory has write permissions
- Check that SQLite3 is properly installed

## Security Considerations

⚠️ **Important**: This is a development setup. For production use:

1. Add authentication/authorization
2. Use environment variables for sensitive configuration
3. Implement rate limiting
4. Add input sanitization
5. Use HTTPS
6. Implement proper error handling
7. Add file virus scanning
8. Use a production database (PostgreSQL, MySQL, etc.)

## License

This project is open source and available for modification and distribution.

## Support

For issues or questions, please check:
- Chrome Extension documentation: https://developer.chrome.com/docs/extensions/
- Express.js documentation: https://expressjs.com/
- SQLite documentation: https://www.sqlite.org/docs.html

