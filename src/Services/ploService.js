// Mock PLO Service

const mockPLOs = [
  {
    id: 'PLO1',
    description: 'Academic Education',
    coverage: 85
  },
  {
    id: 'PLO2',
    description: 'Knowledge for Solving Computing',
    coverage: 92
  },
  {
    id: 'PLO3',
    description: 'Problem Analysis',
    coverage: 78
  },
  {
    id: 'PLO4',
    description: 'Design/Development of Solutions',
    coverage: 88
  },
  {
    id: 'PLO5',
    description: 'Modern Tool Usage',
    coverage: 95
  },
  {
    id: 'PLO6',
    description: 'Individual and Teamwork',
    coverage: 80
  },
  {
    id: 'PLO7',
    description: 'Communication',
    coverage: 85
  },
  {
    id: 'PLO8',
    description: 'Computing Professionalism and Society',
    coverage: 70
  },
  {
    id: 'PLO9',
    description: 'Ethics',
    coverage: 90
  },
  {
    id: 'PLO10',
    description: 'Life-long Learning',
    coverage: 75
  }
];

export const getPLOs = async () => {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      resolve(mockPLOs);
    }, 500);
  });
};

export const getPLOCoverage = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockPLOs.map(plo => ({ name: plo.id, coverage: plo.coverage })));
    }, 500);
  });
};
