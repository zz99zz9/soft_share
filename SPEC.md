# Software Share - 软件分享页面

## 1. Project Overview
- **Project Name**: Software Share
- **Type**: Simple file sharing web application
- **Core Functionality**: Upload and download software files with metadata management
- **Target Users**: Local network users sharing software

## 2. UI/UX Specification

### Layout Structure
- Single page application
- Header with title
- Main content area split into:
  - Upload section (top)
  - Software list section (bottom)
- Responsive design, centered content max-width 900px

### Visual Design
- **Color Palette**:
  - Background: #0f0f0f (near black)
  - Card background: #1a1a2e
  - Primary accent: #e94560 (coral red)
  - Secondary: #16213e (dark blue)
  - Text primary: #eaeaea
  - Text secondary: #a0a0a0
  - Border: #2a2a4a

- **Typography**:
  - Font: "JetBrains Mono", monospace (code aesthetic)
  - Title: 28px, bold
  - Headings: 18px, semi-bold
  - Body: 14px, regular

- **Spacing**:
  - Container padding: 40px
  - Card padding: 24px
  - Gap between elements: 16px

- **Visual Effects**:
  - Cards: subtle box-shadow with primary color glow on hover
  - Buttons: scale(1.02) on hover with 0.2s transition
  - Upload area: dashed border animation on drag-over

### Components
- **Header**: App title with terminal-style decoration
- **Upload Area**:
  - Dashed border drop zone
  - File input button
  - Fields: name, description (optional)
  - Upload button
  - Progress indicator
- **Software Card**:
  - Software name (bold)
  - Description (if provided)
  - File size
  - Upload date
  - Download button (primary style)
  - Delete button (danger style, small)

### Component States
- Default, hover, active for all buttons
- Drag-over state for upload zone (border color change)
- Empty state message when no software uploaded

## 3. Functionality Specification

### Core Features
1. **Upload Software**
   - Drag-and-drop or click to select file
   - Enter software name (required)
   - Enter description (optional)
   - Show upload progress
   - Store file metadata in JSON

2. **List Software**
   - Display all uploaded software as cards
   - Show name, description, size, date, download count
   - Sort by upload date (newest first)

3. **Download Software**
   - Click download button to get file
   - Increment download count
   - Direct file download via API

4. **Delete Software**
   - Delete button on each card
   - Remove file and metadata
   - No confirmation (simple app)

### Data Model
```json
{
  "software": [
    {
      "id": "uuid",
      "name": "Software Name",
      "description": "Description text",
      "filename": "original-filename.exe",
      "filepath": "uploads/uuid-filename",
      "size": 1024000,
      "uploadDate": "2026-03-25T10:00:00Z",
      "downloadCount": 0
    }
  ]
}
```

### API Endpoints
- `GET /api/software` - List all software
- `POST /api/upload` - Upload new software (multipart)
- `GET /api/download/:id` - Download file
- `DELETE /api/software/:id` - Delete software
- `GET /` - Serve frontend

### Storage
- JSON file: `data.json` in project root
- Uploaded files: `uploads/` directory

## 4. Acceptance Criteria
- [ ] App runs on port 999
- [ ] Can upload a file with name and optional description
- [ ] Uploaded files appear in the list
- [ ] Can download files
- [ ] Can delete files
- [ ] Data persists in JSON file
- [ ] File count and download count track correctly
- [ ] Responsive layout works
- [ ] Visual design matches spec
