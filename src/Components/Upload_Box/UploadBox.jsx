import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import './Upload_Box.css';

const UploadBox = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div
      className={`upload-box ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Upload size={48} className="upload-icon" />
      <h3>Drag and drop your document here</h3>
      <p>or</p>
      <label className="file-input-label">
        <span>Browse files</span>
        <input
          type="file"
          accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.tiff,.tif"
          onChange={handleFileChange}
          className="file-input"
        />
      </label>
      <p className="file-format">Supported formats: PDF, DOCX, PNG, JPG, JPEG, TIFF</p>
    </div>
  );
};

export default UploadBox;
