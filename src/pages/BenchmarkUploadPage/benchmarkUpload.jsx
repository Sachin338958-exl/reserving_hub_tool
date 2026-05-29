import React, { useState } from 'react';
import ActionButton from '../../components/ActionButton/ActionButton';
import './benchmarkUpload.css';

const BenchmarkUpload = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const ALLOWED_EXTENSIONS = ['pdf', 'xlsx', 'docx', 'csv'];
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  const getFileExtension = (filename) => {
    return filename.split('.').pop().toLowerCase();
  };

  const isAllowedFile = (filename) => {
    const ext = getFileExtension(filename);
    return ALLOWED_EXTENSIONS.includes(ext);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 KB';
    const kb = (bytes / 1024).toFixed(2);
    return `${kb} KB`;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
  };

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files);
    processFiles(files);
  };

  const processFiles = (files) => {
    const newFiles = files
      .filter((file) => {
        if (!isAllowedFile(file.name)) {
          alert(`File ${file.name} is not supported. Please upload PDF, XLSX, DOCX, or CSV files.`);
          return false;
        }
        if (file.size > MAX_FILE_SIZE) {
          alert(`File ${file.name} is too large. Maximum size is 10MB.`);
          return false;
        }
        return true;
      })
      .map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        size: formatFileSize(file.size),
        sizeBytes: file.size,
        status: 'pending', // pending, uploading, success, error
        progress: 0,
        file: file,
      }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleUpload = async () => {
    const pendingFiles = uploadedFiles.filter(
      (f) => f.status === 'pending' || f.status === 'error'
    );

    if (pendingFiles.length === 0) {
      alert('No files to upload. Please add files first.');
      return;
    }

    setIsUploading(true);

    // Simulate upload for each file
    for (const fileItem of pendingFiles) {
      await uploadFile(fileItem);
    }

    setIsUploading(false);
  };

  const uploadFile = (fileItem) => {
    return new Promise((resolve) => {
      // Update status to uploading
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id ? { ...f, status: 'uploading', progress: 0 } : f
        )
      );

      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress > 100) progress = 100;

        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === fileItem.id ? { ...f, progress: Math.floor(progress) } : f
          )
        );

        if (progress >= 100) {
          clearInterval(interval);

          // Simulate success after a short delay
          setTimeout(() => {
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === fileItem.id
                  ? { ...f, status: 'success', progress: 100 }
                  : f
              )
            );
            resolve();
          }, 300);
        }
      }, 200);
    });
  };

  const handleRemoveFile = (fileId) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleClearAll = () => {
    setUploadedFiles([]);
  };

  return (
    <div className="benchmark-upload-container">
      <h1 className="benchmark-upload-title">Upload Bulk Allocation Files</h1>

      <div className="benchmark-upload-content">
        {/* Drag and Drop Area */}
        <div
          className={`drag-drop-area ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="drag-drop-content">
            <svg
              className="drag-drop-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2v20M2 12h20M6 6l12 12M18 6L6 18" />
            </svg>
            <p className="drag-drop-text">
              Drag and drop your files here or click to browse
            </p>
            <p className="drag-drop-subtext">
              Supported formats: PDF, XLSX, DOCX, CSV (Max 10MB)
            </p>
            <input
              type="file"
              multiple
              accept=".pdf,.xlsx,.docx,.csv"
              onChange={handleFileInputChange}
              className="file-input-hidden"
              id="file-input"
            />
            <label htmlFor="file-input" className="file-input-label">
              Browse Files
            </label>
          </div>
        </div>

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="uploaded-files-section">
            <div className="uploaded-files-header">
              <h2>Uploaded Files ({uploadedFiles.length})</h2>
              {uploadedFiles.length > 0 && (
                <button className="clear-all-btn" onClick={handleClearAll}>
                  Clear All
                </button>
              )}
            </div>

            <div className="uploaded-files-list">
              {uploadedFiles.map((fileItem) => (
                <div key={fileItem.id} className="file-item">
                  <div className="file-info">
                    <div className="file-details">
                      <p className="file-name">{fileItem.name}</p>
                      <p className="file-size">{fileItem.size}</p>
                    </div>
                  </div>

                  <div className="file-status">
                    {fileItem.status === 'pending' && (
                      <div className="status-badge pending">Pending</div>
                    )}
                    {fileItem.status === 'uploading' && (
                      <div className="status-progress">
                        <svg className="progress-circle" viewBox="0 0 100 100">
                          <circle className="progress-circle-bg" cx="50" cy="50" r="45" />
                          <circle
                            className="progress-circle-fill"
                            cx="50"
                            cy="50"
                            r="45"
                            style={{
                              strokeDashoffset: 282.7 - (282.7 * fileItem.progress) / 100,
                            }}
                          />
                        </svg>
                        <span className="progress-text">{fileItem.progress}%</span>
                      </div>
                    )}
                    {fileItem.status === 'success' && (
                      <div className="status-success">
                        <svg viewBox="0 0 24 24" className="success-icon">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      </div>
                    )}
                    {fileItem.status === 'error' && (
                      <div className="status-error">
                        <svg viewBox="0 0 24 24" className="error-icon">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {fileItem.status !== 'success' && (
                    <button
                      className="remove-file-btn"
                      onClick={() => handleRemoveFile(fileItem.id)}
                      title="Remove file"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Button */}
        <div className="upload-button-container">
          <ActionButton
            label="Upload Files"
            onClick={handleUpload}
            disabled={uploadedFiles.length === 0 || isUploading}
            className={`upload-btn ${isUploading ? 'uploading' : ''}`}
          >
            {isUploading ? 'Uploading...' : 'Upload Files'}
          </ActionButton>
        </div>
      </div>
    </div>
  );
};

export default BenchmarkUpload;
