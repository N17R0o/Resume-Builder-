import { useState, useEffect } from 'react';
import './index.css';
import Editor from './components/Editor';
import Preview from './components/Preview';

const DEFAULT_DATA = {
  personal: {
    fullName: 'Jane Doe',
    jobTitle: 'Senior Software Engineer',
    email: 'jane.doe@example.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
    website: 'janedoe.com',
    github: 'github.com/janedoe',
    linkedin: 'linkedin.com/in/janedoe',
    summary: '<p>A highly motivated and experienced software engineer with a passion for developing innovative programs that expedite the efficiency and effectiveness of organizational success. Well-versed in technology and writing code to create systems that are reliable and user-friendly.</p>'
  },
  experience: [
    {
      id: '1',
      title: 'Lead Product Designer',
      company: 'Tech Innovators Inc.',
      startDate: 'Mar 2021',
      endDate: 'Present',
      description: '<ul><li>Spearheaded the redesign of the core SaaS platform, increasing user retention by 25%.</li><li>Managed a team of 4 UI/UX designers, establishing a new global design system.</li><li>Collaborated cross-functionally with engineering and product management.</li></ul>'
    },
    {
      id: '2',
      title: 'UX/UI Designer',
      company: 'Creative Solutions LLC',
      startDate: 'Jun 2017',
      endDate: 'Feb 2021',
      description: '<ul><li>Designed end-to-end mobile experiences for 5 major client apps.</li><li>Conducted user research and <strong>A/B testing</strong> that improved conversion rates by 15%.</li></ul>'
    }
  ],
  education: [
    {
      id: '1',
      degree: 'B.F.A. in Interaction Design',
      school: 'California College of the Arts',
      dates: '2013 - 2017'
    }
  ],
  projects: [
    {
      id: '1',
      name: 'Open Source E-Commerce Platform',
      techStack: 'React, Node.js, MongoDB, Stripe',
      link: 'github.com/janedoe/ecommerce',
      date: 'Jan 2023 - Mar 2023',
      description: '<p>Built a full-stack e-commerce platform with secure payment processing and real-time inventory management. Achieved 98% test coverage and reduced API response time by 40%.</p>'
    }
  ],
  certifications: [
    {
      id: '1',
      title: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: 'Aug 2023',
      credentialId: 'AWS-12345678'
    }
  ],
  languages: [
    { id: '1', language: 'English', proficiency: 'Native' },
    { id: '2', language: 'Spanish', proficiency: 'Conversational' }
  ],
  skills: 'Figma, Sketch, Adobe Creative Suite, HTML/CSS, React', // Legacy simple skills
  categorizedSkills: [
    { id: '1', category: 'Languages', items: 'JavaScript, TypeScript, Python, Go' },
    { id: '2', category: 'Frameworks', items: 'React, Node.js, Express, Next.js' },
    { id: '3', category: 'Tools', items: 'Git, Docker, AWS, Figma' }
  ],
  customSections: [], // Array of objects { id, title, items: [{id, title, subtitle, date, description}] }
  photoUrl: null,
  sectionVisibility: {
    personal: true,
    summary: true,
    experience: true,
    education: true,
    projects: true,
    certifications: true,
    languages: true,
    skills: true,
    custom: {}
  }
};

const DEFAULT_DESIGN = {
  template: 'modern',
  colorAccent: '#6366f1',
  colorText: '#1f2937',
  fontFamily: 'Inter',
  spacing: '1.5rem',
  paperSize: 'a4',
  photoShape: 'circle',
  baseFontSize: 14,
  headerAlignment: 'left',
  // New V5 Design settings
  lineHeight: 1.5,
  pageMargin: '2rem',
  backgroundTexture: 'none',
  // Advanced Section Styles
  sectionTitleSize: '1.125em',
  sectionTitleColor: '',
  itemTitleSize: '1em',
  itemTitleColor: ''
};

function App() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('resume-builder-data-v8');
    if (saved) return JSON.parse(saved);
    const savedV7 = localStorage.getItem('resume-builder-data-v7');
    if (savedV7) {
      const parsed = JSON.parse(savedV7);
      return { 
        ...DEFAULT_DATA, 
        ...parsed, 
        personal: { ...DEFAULT_DATA.personal, ...parsed.personal },
        categorizedSkills: parsed.categorizedSkills || DEFAULT_DATA.categorizedSkills,
        certifications: parsed.certifications || DEFAULT_DATA.certifications
      };
    }
    return DEFAULT_DATA;
  });

  const [design, setDesign] = useState(() => {
    const saved = localStorage.getItem('resume-builder-design-v8');
    if (saved) return JSON.parse(saved);
    // Deliberately ignoring v7 design to force a reset to light mode and fix the invisible text bug!
    return DEFAULT_DESIGN;
  });

  useEffect(() => {
    localStorage.setItem('resume-builder-data-v8', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem('resume-builder-design-v8', JSON.stringify(design));
  }, [design]);

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset to default data? All your changes will be lost.")) {
      setData(DEFAULT_DATA);
      setDesign(DEFAULT_DESIGN);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-900 text-gray-100 font-sans">
      <Editor 
        data={data} 
        setData={setData} 
        design={design} 
        setDesign={setDesign}
        onPrint={handlePrint}
        onReset={handleReset}
      />
      <Preview 
        data={data} 
        design={design} 
      />
    </div>
  );
}

export default App;
