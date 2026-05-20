import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Upload_Box.css';

const UploadBox = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = function(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = function(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = function(e) {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile) => {
    // Check if it's a valid document type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (validTypes.includes(selectedFile.type)) {
      setFile(selectedFile);
    } else {
      alert("Please upload a PDF, DOCX, or TXT file.");
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  const handleGenerate = () => {
    if (file) {
      navigate('/generate', { state: { file: file } });
    }
  };

  return (
    <div className="upload-container">
      {!file ? (
        <form 
          className={`upload-box ${dragActive ? "drag-active" : ""}`} 
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current.click()}
        >
          <input 
            ref={inputRef}
            type="file" 
            className="upload-input" 
            onChange={handleChange} 
            accept=".pdf,.docx,.txt" 
          />
          <Upload size={48} className="upload-icon mb-4" />
          <h3>Drag and drop your syllabus here</h3>
          <p className="text-muted mt-4">or click to browse files</p>
          <p className="upload-hint">Supports PDF, DOCX, TXT</p>
        </form>
      ) : (
        <div className="file-preview-card">
          <div className="file-info">
            <div className="file-icon-box">
              <FileText size={32} />
            </div>
            <div className="file-details">
              <h4>{file.name}</h4>
              <p className="text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button className="remove-btn" onClick={removeFile}>
              <X size={20} />
            </button>
          </div>
          
          <div className="file-success">
            <CheckCircle size={20} className="success-icon" />
            <span>File ready for processing</span>
          </div>
          
          <button className="btn btn-primary generate-btn mt-4" onClick={handleGenerate}>
            Generate Outcomes
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadBox;
