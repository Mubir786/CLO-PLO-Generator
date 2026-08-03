// Mock CLO Service

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const mockCLOs = [
  {
    id: 'CLO1',
    description: 'Understand the fundamental concepts of software engineering and development life cycles.',
    bloomLevel: 'Understand',
    mappedPLOs: ['PLO1', 'PLO2']
  },
  {
    id: 'CLO2',
    description: 'Design scalable and maintainable software architectures using established design patterns.',
    bloomLevel: 'Create',
    mappedPLOs: ['PLO2', 'PLO3', 'PLO5']
  },
  {
    id: 'CLO3',
    description: 'Analyze user requirements and translate them into technical specifications.',
    bloomLevel: 'Analyze',
    mappedPLOs: ['PLO1', 'PLO4']
  },
  {
    id: 'CLO4',
    description: 'Evaluate the performance and security of modern web applications.',
    bloomLevel: 'Evaluate',
    mappedPLOs: ['PLO3', 'PLO6']
  }
];

// We will keep a local cache of the last generated CLOs
let cachedCLOs = null;

export const generateCLOs = async (fileData) => {
  if (!fileData) {
    throw new Error("No file provided");
  }

  const formData = new FormData();
  formData.append('document', fileData);

  try {
    const token = localStorage.getItem('token');
    const headers = {};
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/generate_clos`, {
      method: 'POST',
      body: formData,
      headers: headers,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to generate CLOs');
    }

    const data = await response.json();
    cachedCLOs = data;
    return data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const generateCLOsFromCourse = async (courseName, industryContext) => {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/generate_course_syllabus`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        course_name: courseName,
        industry_context: industryContext
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to generate course syllabus and CLOs');
    }

    const data = await response.json();
    cachedCLOs = data; // Cache the whole course data object (projects, syllabus, clos)
    return data;
  } catch (error) {
    console.error("API Error generating course syllabus:", error);
    throw error;
  }
};

export const getCLOs = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(cachedCLOs || mockCLOs); // fallback to mock if direct navigation
    }, 500);
  });
};

export const generatePLOMapping = async (clos) => {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/map_plos`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(clos),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to map PLOs');
    }

    const mappedCLOs = await response.json();
    cachedCLOs = mappedCLOs; // Update the cache with mapped PLOs
    return mappedCLOs;
  } catch (error) {
    console.error("API Error mapping PLOs:", error);
    throw error;
  }
};

