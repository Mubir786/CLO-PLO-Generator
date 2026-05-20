import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadBox from '../../Components/Upload_Box/UploadBox';
import Navbar from '../../Components/Navbar/Navbar';
import Sidebar from '../../Components/Sidebar/Sidebar';
import './Upload.css';

const Upload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    // Store the file itself in sessionStorage (as base64 or just keep reference)
    // We'll store it as a File object reference, or use a more efficient method
    sessionStorage.setItem('uploadedFileName', file.name);
    sessionStorage.setItem('uploadedFileSize', file.size);
    
    // Store file for later use using a data URL (for smaller files)
    const reader = new FileReader();
    reader.onload = (e) => {
      // Store as base64 data URL
      sessionStorage.setItem('uploadedFileData', e.target.result);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleGenerate = async () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }
    
    // Store the actual file object for use in Generate page
    // We'll use a more direct approach
    sessionStorage.setItem('uploadedFile', JSON.stringify({
      name: selectedFile.name,
      size: selectedFile.size,
      type: selectedFile.type,
      lastModified: selectedFile.lastModified
    }));
    
    // Store the file in a global variable (or context) for transfer
    // For now, we'll store it in window object temporarily
    window.uploadedFile = selectedFile;
    
    navigate('/generate');
  };

  return (
    <div className="upload-page">
      <Navbar />
      <div className="upload-container">
        <Sidebar />
        <div className="upload-content">
          <div className="upload-header">
            <h1>Upload Course Document</h1>
            <p>Upload a PDF, DOCX, or image file containing your course information to extract and generate CLOs</p>
          </div>
          <UploadBox onFileSelect={handleFileSelect} />
          {selectedFile && (
            <div className="file-info">
              <p><strong>Selected file:</strong> {selectedFile.name}</p>
              <p><strong>File size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
              <button className="btn btn-primary" onClick={handleGenerate}>
                Generate CLOs
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Upload;
