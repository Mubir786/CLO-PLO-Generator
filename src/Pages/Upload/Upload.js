import React from 'react';
import UploadBox from '../../Components/Upload_Box/Upload_Box';

const Upload = () => {
  return (
    <div className="page-container">
      <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Generate Outcomes</h1>
        <p className="text-muted" style={{ fontSize: '1.1rem' }}>
          Upload your course syllabus or description document, and our AI will automatically extract and map Course Learning Outcomes (CLOs) to Program Learning Outcomes (PLOs).
        </p>
      </div>
      
      <UploadBox />
    </div>
  );
};

export default Upload;
