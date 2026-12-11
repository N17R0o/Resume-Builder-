import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { 
  User, Briefcase, GraduationCap, Folder, 
  Languages, Sparkles, Paintbrush, RotateCcw,
  Trash2, Plus, GripVertical, Wand2, Check, Settings,
  Upload, DownloadCloud, PlusSquare, File,
  Eye, EyeOff, X, LayoutTemplate, Cloud
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

// --- Rich Text Area Component (WYSIWYG) ---
const RichTextArea = ({ value, onChange, placeholder, minHeight = "100px" }) => {
  const modules = {
    toolbar: [
      [{ 'font': [] }, { 'size': ['small', false, 'large', 'huge'] }],
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }, { 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['blockquote', 'link'],
      ['clean']
    ],
  };

  return (
    <div className="bg-white border-gray-200 rounded-lg overflow-hidden [&_.ql-toolbar]:bg-gray-50 [&_.ql-toolbar]:border-t-0 [&_.ql-toolbar]:border-x-0 [&_.ql-container]:border-transparent [&_.ql-editor]:min-h-[120px]">
      <ReactQuill 
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={modules}
        placeholder={placeholder}
      />
    </div>
  );
};

// --- AI Autocomplete Input Component ---
const AiInput = ({ value, onChange, placeholder, fieldName, context, apiKey, className }) => {
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (!value || value.length < 3) {
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      if (!apiKey) return;
      setIsSuggesting(true);
      setShowDropdown(true);
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error?.message || 'API request failed');
        }
        const data = await response.json();
        const result = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parts = result.split('|||').map(s => s.trim()).filter(s => s && s.toLowerCase() !== value.toLowerCase());
        if (parts.length > 0) {
          setSuggestions(parts);
        } else {
          setShowDropdown(false);
        }
      } catch (e) {
        console.error("AI Autocomplete error", e);
        setShowDropdown(false);
      }
      setIsSuggesting(false);
    }, 800); // 800ms debounce

    return () => clearTimeout(timer);
  }, [value, apiKey, fieldName, context]);

  return (
    <div className="relative">
      <input 
        className={`input-field w-full ${className || ''}`}
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
        placeholder={placeholder}
      />
      
      <AnimatePresence>
        {showDropdown && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
            className="absolute z-50 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden"
          >
            <div className="flex justify-between items-center p-2 border-b border-gray-100 bg-gray-50">
              <span className="text-xs font-bold text-brand-700 flex items-center gap-1"><Sparkles size={12}/> AI Autocomplete</span>
              <button type="button" onClick={() => setShowDropdown(false)} className="text-gray-400 hover:text-gray-700 p-1"><X size={14}/></button>
            </div>
            <div className="max-h-48 overflow-y-auto p-1">
              {isSuggesting ? (
                <div className="p-3 text-center text-xs font-bold text-gray-400 animate-pulse flex items-center justify-center gap-2">
                  <div className="w-3 h-3 border-2 border-brand-400 border-t-transparent rounded-full animate-spin"></div>
                  Searching...
                </div>
              ) : suggestions.map((sug, i) => (
                <button 
                  key={i} 
                  type="button"
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-900 rounded-md transition-colors"
                  onClick={() => { onChange(sug); setShowDropdown(false); }}
                >
                  {sug}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function Editor({ data, setData, design, setDesign, onPrint, onReset }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [isSimulatingAI, setIsSimulatingAI] = useState(false);
  const [apiKey, setApiKey] = useState(() => {
    const saved = localStorage.getItem('gemini-api-key');
    if (saved && saved.length > 10) return saved;
    return import.meta.env.VITE_GEMINI_API_KEY || '';
  });
  
  // AI Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTarget, setAiTarget] = useState(null); // { type, targetId, customSectionId }
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiError, setAiError] = useState('');
  
  // Cloud Save State
  const [firebaseConfig, setFirebaseConfig] = useState(localStorage.getItem('resume-builder-firebase-config') || '');
  const [cloudStatus, setCloudStatus] = useState('');
  const [cloudDocId, setCloudDocId] = useState(localStorage.getItem('resume-builder-cloud-id') || '');

  const [newSectionName, setNewSectionName] = useState('');

  const TABS = [
    { id: 'personal', icon: User, label: 'Personal Info' },
    { id: 'experience', icon: Briefcase, label: 'Experience' },
    { id: 'education', icon: GraduationCap, label: 'Education' },
    { id: 'projects', icon: Folder, label: 'Projects' },
    { id: 'certifications', icon: Check, label: 'Certifications' },
    { id: 'languages', icon: Languages, label: 'Languages' },
    { id: 'skills', icon: Sparkles, label: 'Skills' }
  ];

  const handleApiKeyChange = (e) => {
    const val = e.target.value;
    setApiKey(val);
    localStorage.setItem('gemini-api-key', val);
  };

  const handleFirebaseConfigChange = (e) => {
    const val = e.target.value;
    setFirebaseConfig(val);
    localStorage.setItem('resume-builder-firebase-config', val);
  };
  
  const handleCloudDocIdChange = (e) => {
    const val = e.target.value;
    setCloudDocId(val);
    localStorage.setItem('resume-builder-cloud-id', val);
  };

  const handleSaveToCloud = async () => {
    if (!firebaseConfig || !cloudDocId) {
      setCloudStatus('Error: Missing Firebase Config or Document ID');
      return;
    }
    setCloudStatus('Saving...');
    try {
      const { initFirebase, saveToCloud } = await import('../FirebaseManager.js');
      if (initFirebase(firebaseConfig)) {
        await saveToCloud(cloudDocId, { data, design });
        setCloudStatus('Saved successfully to cloud!');
        setTimeout(() => setCloudStatus(''), 3000);
      } else {
        setCloudStatus('Error initializing Firebase (check config)');
      }
    } catch (e) {
      setCloudStatus('Error saving: ' + e.message);
    }
  };

  const handleLoadFromCloud = async () => {
    if (!firebaseConfig || !cloudDocId) {
      setCloudStatus('Error: Missing Firebase Config or Document ID');
      return;
    }
    setCloudStatus('Loading...');
    try {
      const { initFirebase, loadFromCloud } = await import('../FirebaseManager.js');
      if (initFirebase(firebaseConfig)) {
        const loadedData = await loadFromCloud(cloudDocId);
        if (loadedData) {
          if (loadedData.data) setData(loadedData.data);
          if (loadedData.design) setDesign(loadedData.design);
          setCloudStatus('Loaded successfully!');
          setTimeout(() => setCloudStatus(''), 3000);
        } else {
          setCloudStatus('No document found with this ID');
        }
      } else {
        setCloudStatus('Error initializing Firebase (check config)');
      }
    } catch (e) {
      setCloudStatus('Error loading: ' + e.message);
    }
  };

  // --- Handlers for Data ---
  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, personal: { ...prev.personal, [name]: value } }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setData(prev => ({ ...prev, photoUrl: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const addItem = (section, defaultObj) => {
    setData(prev => ({ ...prev, [section]: [...prev[section], { id: Date.now().toString(), pageBreak: false, ...defaultObj }] }));
  };

  const updateItem = (section, id, field, value) => {
    setData(prev => ({
      ...prev,
      [section]: prev[section].map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeItem = (section, id) => {
    setData(prev => ({ ...prev, [section]: prev[section].filter(item => item.id !== id) }));
  };

  const handleArrayAdd = (field, emptyItem) => {
    setData(prev => ({ ...prev, [field]: [...(prev[field] || []), emptyItem] }));
  };

  const handleArrayChange = (field, id, itemField, value) => {
    setData(prev => ({ ...prev, [field]: prev[field].map(item => item.id === id ? { ...item, [itemField]: value } : item) }));
  };

  const handleArrayRemove = (field, id) => {
    setData(prev => ({ ...prev, [field]: prev[field].filter(item => item.id !== id) }));
  };

  const handleDragEnd = (result, field) => {
    if (!result.destination) return;
    const items = Array.from(data[field] || []);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setData(prev => ({ ...prev, [field]: items }));
  };

  const reorderSection = (section, newOrder) => {
    setData(prev => ({ ...prev, [section]: newOrder }));
  };
  
  const toggleVisibility = (section) => {
    setData(prev => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [section]: !prev.sectionVisibility[section]
      }
    }));
  };
  
  const toggleCustomVisibility = (sectionId) => {
    setData(prev => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        custom: {
          ...prev.sectionVisibility.custom,
          [sectionId]: !prev.sectionVisibility.custom?.[sectionId]
        }
      }
    }));
  };

  // --- Handlers for Categorized Skills ---
  const addCategory = () => {
    setData(prev => ({...prev, categorizedSkills: [...(prev.categorizedSkills || []), { id: Date.now().toString(), category: '', items: '' }]}));
  };
  const updateCategory = (id, field, value) => {
    setData(prev => ({...prev, categorizedSkills: (prev.categorizedSkills || []).map(c => c.id === id ? { ...c, [field]: value } : c)}));
  };
  const removeCategory = (id) => {
    setData(prev => ({...prev, categorizedSkills: (prev.categorizedSkills || []).filter(c => c.id !== id)}));
  };

  // --- Handlers for Custom Sections ---
  const handleCreateCustomSection = () => {
    if (!newSectionName.trim()) return;
    const newSection = {
      id: `custom_${Date.now()}`,
      title: newSectionName,
      items: []
    };
    setData(prev => ({
      ...prev,
      customSections: [...(prev.customSections || []), newSection],
      sectionVisibility: {
        ...prev.sectionVisibility,
        custom: { ...prev.sectionVisibility.custom, [newSection.id]: true }
      }
    }));
    setNewSectionName('');
    setActiveTab(newSection.id);
  };

  const handleDeleteCustomSection = (sectionId) => {
    if(window.confirm("Are you sure you want to delete this custom section?")) {
      setData(prev => ({
        ...prev,
        customSections: prev.customSections.filter(s => s.id !== sectionId)
      }));
      setActiveTab('personal');
    }
  };

  const addCustomItem = (sectionId) => {
    setData(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => {
        if(s.id === sectionId) {
          return {
            ...s,
            items: [...s.items, { id: Date.now().toString(), pageBreak: false, title: '', subtitle: '', date: '', description: '' }]
          };
        }
        return s;
      })
    }));
  };

  const updateCustomItem = (sectionId, itemId, field, value) => {
    setData(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => {
        if(s.id === sectionId) {
          return {
            ...s,
            items: s.items.map(i => i.id === itemId ? { ...i, [field]: value } : i)
          };
        }
        return s;
      })
    }));
  };

  const removeCustomItem = (sectionId, itemId) => {
    setData(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => {
        if(s.id === sectionId) {
          return {
            ...s,
            items: s.items.filter(i => i.id !== itemId)
          };
        }
        return s;
      })
    }));
  };

  const reorderCustomSection = (sectionId, newOrder) => {
    setData(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => {
        if(s.id === sectionId) return { ...s, items: newOrder };
        return s;
      })
    }));
  };


  // --- Handlers for Design ---
  const handleDesignChange = (field, value) => {
    setDesign(prev => ({ ...prev, [field]: value }));
  };

  const exportJson = () => {
    const backup = { data, design };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = "resume-backup.json";
    a.click();
  };

  const importJson = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (parsed.data && parsed.design) {
            setData(parsed.data);
            setDesign(parsed.design);
            alert("Resume imported successfully!");
          } else {
            alert("Invalid resume file.");
          }
        } catch(err) {
          alert("Error parsing file.");
        }
      };
      reader.readAsText(file);
    }
  };

  // --- Real AI Suggestion Engine ---
  const openAISuggestions = async (type, targetId = null, customSectionId = null) => {
    if (!apiKey) {
      alert("Please provide a Gemini API Key in the AI Settings tab first.");
      setActiveTab('ai');
      return;
    }
    
    setAiTarget({ type, targetId, customSectionId });
    setAiSuggestions([]);
    setAiError('');
    setAiModalOpen(true);
    setIsSimulatingAI(true);

    try {
      // Removed SDK initialization
      
      let prompt = '';
      if (type === 'summary') {
        prompt = `Generate 3 distinct, highly professional, ATS-optimized resume summaries for someone with this current profile. Use strong action verbs. Return the 3 options separated by "|||". Do not include any other text.\n\nTitle: ${data.personal.jobTitle}\nSkills: ${data.skills}`;
      } else if (type === 'experience' && targetId) {
        const exp = data.experience.find(e => e.id === targetId);
        prompt = `Generate 3 distinct, powerful, quantifiable bullet points for a resume experience section. Use strong action verbs. Return the 3 options separated by "|||". Do not include any other text.\n\nJob Title: ${exp.title}\nCompany: ${exp.company}`;
      } else if (type === 'custom' && customSectionId && targetId) {
        const sec = data.customSections.find(s => s.id === customSectionId);
        const item = sec.items.find(i => i.id === targetId);
        prompt = `Generate 3 distinct, powerful bullet points for a resume section titled "${sec.title}". Use strong action verbs. Return the 3 options separated by "|||". Do not include any other text.\n\nTitle: ${item.title}`;
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || 'API request failed');
      }

      const dataObj = await response.json();
      const resultText = dataObj.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const options = resultText.split('|||').map(s => s.trim().replace(/^- /, '')).filter(s => s);
      setAiSuggestions(options);

    } catch (err) {
      console.error(err);
      setAiError(`Failed to generate suggestions. Error: ${err.message}`);
    } finally {
      setIsSimulatingAI(false);
    }
  };

  const appendSuggestion = (text) => {
    const { type, targetId, customSectionId } = aiTarget;
    if (type === 'summary') {
      setData(prev => ({ ...prev, personal: { ...prev.personal, summary: text } }));
    } else if (type === 'experience' && targetId) {
      const exp = data.experience.find(e => e.id === targetId);
      const newDesc = exp.description ? `${exp.description}\n- ${text}` : `- ${text}`;
      updateItem('experience', targetId, 'description', newDesc);
    } else if (type === 'custom' && customSectionId && targetId) {
      const sec = data.customSections.find(s => s.id === customSectionId);
      const item = sec.items.find(i => i.id === targetId);
      const newDesc = item.description ? `${item.description}\n- ${text}` : `- ${text}`;
      updateCustomItem(customSectionId, targetId, 'description', newDesc);
    }
    setAiModalOpen(false);
  };


  // --- Render Helpers ---
  const renderTabBtn = (id, icon, label) => (
    <motion.button 
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${
        activeTab === id 
          ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' 
          : 'text-gray-400 hover:text-gray-800 hover:bg-gray-100'
      }`}
      onClick={() => setActiveTab(id)}
      title={label}
      key={id}
    >
      {icon}
      {activeTab === id && (
        <motion.div layoutId="activeTabIndicator" className="absolute -left-0 w-1 h-8 bg-brand-600 rounded-r-full" />
      )}
    </motion.button>
  );
  
  const getVisibility = (section, customId = null) => {
    if (customId) {
      return data.sectionVisibility.custom?.[customId] ?? true;
    }
    return data.sectionVisibility[section] ?? true;
  };

  return (
    <div className="flex h-full w-[550px] z-10 shadow-2xl no-print relative">
      
      {/* Sleek Sidebar */}
      <aside className="editor-sidebar">
        <div className="mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-xl shadow-lg flex items-center justify-center text-white font-black text-xl">
            R
          </div>
        </div>
        
        {TABS.map(tab => renderTabBtn(tab.id, React.createElement(tab.icon, { size: 22 }), tab.label))}
        
        {/* Dynamic Custom Sections */}
        {(data.customSections || []).map(sec => 
          renderTabBtn(sec.id, <File size={22} />, sec.title)
        )}

        <div className="w-10 h-px bg-gray-200 my-2"></div>
        {renderTabBtn('add-section', <PlusSquare size={22} className="text-gray-400" />, 'Add Custom Section')}
        
        <div className="w-10 h-px bg-gray-200 my-2"></div>
        {renderTabBtn('design', <Paintbrush size={22} />, 'Design Customization')}
        {renderTabBtn('ai', <Wand2 size={22} />, 'AI Settings')}
        {renderTabBtn('cloud', <Cloud size={22} />, 'Cloud Save')}
      </aside>

      {/* Main Editor Panel */}
      <section className="editor-panel">
        
        <div className="editor-header">
          <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
            {activeTab === 'personal' && <><User size={24} className="text-brand-600"/> Personal Info</>}
            {activeTab === 'experience' && <><Briefcase size={24} className="text-brand-600"/> Experience</>}
            {activeTab === 'education' && <><GraduationCap size={24} className="text-brand-600"/> Education</>}
            {activeTab === 'projects' && <><Folder size={24} className="text-brand-600"/> Projects</>}
            {activeTab === 'certifications' && <><Check size={24} className="text-brand-600"/> Certifications</>}
            {activeTab === 'languages' && <><Languages size={24} className="text-brand-600"/> Languages</>}
            {activeTab === 'skills' && <><Sparkles size={24} className="text-brand-600"/> Skills</>}
            {activeTab === 'add-section' && <><PlusSquare size={24} className="text-brand-600"/> Add Section</>}
            {activeTab === 'design' && <><Paintbrush size={24} className="text-brand-600"/> Design Options</>}
            {activeTab === 'ai' && <><Wand2 size={24} className="text-brand-600"/> AI Settings</>}
            {activeTab === 'cloud' && <><Cloud size={24} className="text-brand-600"/> Cloud Save</>}
            {activeTab.startsWith('custom_') && <><LayoutTemplate size={24} className="text-brand-600"/> {data.customSections.find(s => s.id === activeTab)?.title}</>}
          </h2>
          <div className="flex gap-2 items-center">
            <label className="p-2 text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all cursor-pointer" title="Import JSON">
              <Upload size={18} />
              <input type="file" accept=".json" onChange={importJson} className="hidden" />
            </label>
            <button onClick={exportJson} className="p-2 text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all" title="Export JSON">
              <DownloadCloud size={18} />
            </button>
            <button onClick={onReset} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Reset Data">
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
        
        {/* Visibility Toggle Bar (For section tabs) */}
        {['experience', 'education', 'projects', 'certifications', 'languages', 'skills'].includes(activeTab) && (
          <div className="bg-white px-8 py-3 border-b border-gray-100 flex justify-between items-center text-sm shadow-sm z-10 relative">
            <span className="font-semibold text-gray-600 flex items-center gap-2">
              Section Visibility
            </span>
            <button 
              onClick={() => toggleVisibility(activeTab)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-all ${getVisibility(activeTab) ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
            >
              {getVisibility(activeTab) ? <Eye size={14} /> : <EyeOff size={14} />}
              {getVisibility(activeTab) ? 'Visible' : 'Hidden'}
            </button>
          </div>
        )}
        
        {activeTab.startsWith('custom_') && (
          <div className="bg-white px-8 py-3 border-b border-gray-100 flex justify-between items-center text-sm shadow-sm z-10 relative">
            <span className="font-semibold text-gray-600 flex items-center gap-2">
              Section Visibility
            </span>
            <button 
              onClick={() => toggleCustomVisibility(activeTab)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-all ${getVisibility('custom', activeTab) ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
            >
              {getVisibility('custom', activeTab) ? <Eye size={14} /> : <EyeOff size={14} />}
              {getVisibility('custom', activeTab) ? 'Visible' : 'Hidden'}
            </button>
          </div>
        )}

        <div className="editor-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-6 pb-20"
            >
              
              {/* PERSONAL INFO TAB */}
              {activeTab === 'personal' && (
                <>
                  <div className="card flex gap-6 items-center">
                    <div className="flex-1">
                      <label className="label-text">Profile Photo</label>
                      <p className="text-xs text-gray-400 mb-3">Upload a professional headshot</p>
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-600 hover:file:bg-brand-100 cursor-pointer"/>
                      {data.photoUrl && (
                        <button className="text-red-500 text-sm font-medium mt-3 hover:underline" onClick={() => setData(prev => ({...prev, photoUrl: null}))}>Remove Photo</button>
                      )}
                    </div>
                    {data.photoUrl ? (
                      <img src={data.photoUrl} alt="Profile" className={`w-20 h-20 object-cover shadow-sm border border-gray-200 ${design.photoShape === 'circle' ? 'rounded-full' : design.photoShape === 'rounded' ? 'rounded-xl' : 'rounded-none'}`} />
                    ) : (
                      <div className={`w-20 h-20 bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400 ${design.photoShape === 'circle' ? 'rounded-full' : design.photoShape === 'rounded' ? 'rounded-xl' : 'rounded-none'}`}>No Image</div>
                    )}
                  </div>

                  <div className="card grid grid-cols-2 gap-5">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Full Name</label>
                      <input className="input-field" name="fullName" value={data.personal.fullName} onChange={handlePersonalChange} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Job Title</label>
                      <input className="input-field" value={data.personal.jobTitle} onChange={e => handlePersonalChange({target: {name: 'jobTitle', value: e.target.value}})} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Email</label>
                      <input className="input-field" type="email" name="email" value={data.personal.email} onChange={handlePersonalChange} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Phone</label>
                      <input className="input-field" type="tel" name="phone" value={data.personal.phone} onChange={handlePersonalChange} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Location</label>
                      <input className="input-field" value={data.personal.location} onChange={e => handlePersonalChange({target: {name: 'location', value: e.target.value}})} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Website / Link</label>
                      <input className="input-field" name="website" value={data.personal.website || ''} onChange={handlePersonalChange} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">GitHub URL</label>
                      <input className="input-field" name="github" placeholder="github.com/username" value={data.personal.github || ''} onChange={handlePersonalChange} />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">LinkedIn URL</label>
                      <input className="input-field" name="linkedin" placeholder="linkedin.com/in/username" value={data.personal.linkedin || ''} onChange={handlePersonalChange} />
                    </div>
                    
                    <div className="col-span-2 mt-2">
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="label-text !mb-0">Professional Summary</label>
                        <button onClick={() => openAISuggestions('summary')} className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-bold bg-brand-50 px-2.5 py-1.5 rounded-md transition-all shadow-sm border border-brand-100">
                          <Wand2 size={12} />
                          AI Suggestions
                        </button>
                      </div>
                      <RichTextArea 
                        value={data.personal.summary}
                        onChange={val => setData(prev => ({ ...prev, personal: { ...prev.personal, summary: val } }))}
                        placeholder="A brief summary of your professional background..."
                        minHeight="120px"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* EXPERIENCE TAB */}
              {activeTab === 'experience' && (
                <>
                  <Reorder.Group axis="y" values={data.experience} onReorder={(newOrder) => reorderSection('experience', newOrder)} className="flex flex-col gap-5">
                    {data.experience.map((exp) => (
                      <Reorder.Item key={exp.id} value={exp} className="card relative group">
                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600">
                            <GripVertical size={16} />
                          </div>
                          <button className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all" onClick={() => removeItem('experience', exp.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-5 bg-gray-50 p-2 rounded-lg border border-gray-200">
                          <input 
                            type="checkbox" 
                            id={`pb-exp-${exp.id}`}
                            checked={exp.pageBreak || false} 
                            onChange={e => updateItem('experience', exp.id, 'pageBreak', e.target.checked)} 
                            className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-600"
                          />
                          <label htmlFor={`pb-exp-${exp.id}`} className="text-xs text-gray-600 font-bold uppercase tracking-wider cursor-pointer">Force Page Break Before This Item</label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="label-text">Job Title</label>
                            <input className="input-field" value={exp.title} onChange={e => updateItem('experience', exp.id, 'title', e.target.value)} />
                          </div>
                          <div>
                            <label className="label-text">Company</label>
                            <input className="input-field" value={exp.company} onChange={e => updateItem('experience', exp.id, 'company', e.target.value)} />
                          </div>
                          <div>
                            <label className="label-text">Start Date</label>
                            <input className="input-field" value={exp.startDate} onChange={e => updateItem('experience', exp.id, 'startDate', e.target.value)} />
                          </div>
                          <div>
                            <label className="label-text">End Date</label>
                            <input className="input-field" value={exp.endDate} onChange={e => updateItem('experience', exp.id, 'endDate', e.target.value)} />
                          </div>
                          <div className="col-span-2 mt-2">
                            <div className="flex justify-between items-center mb-1.5">
                              <label className="label-text !mb-0">Description</label>
                              <button onClick={() => openAISuggestions('experience', exp.id)} className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-bold bg-brand-50 px-2.5 py-1.5 rounded-md transition-all shadow-sm border border-brand-100">
                                <Wand2 size={12} />
                                AI Suggestions
                              </button>
                            </div>
                            <RichTextArea 
                              value={exp.description}
                              onChange={val => updateItem('experience', exp.id, 'description', val)}
                              minHeight="120px"
                            />
                          </div>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                  <button className="btn btn-secondary border-dashed border-gray-300 py-4 shadow-none" onClick={() => addItem('experience', {title: '', company: '', startDate: '', endDate: '', description: ''})}>
                    <Plus size={18} /> Add Experience
                  </button>
                </>
              )}

              {/* EDUCATION TAB */}
              {activeTab === 'education' && (
                <>
                  <Reorder.Group axis="y" values={data.education} onReorder={(newOrder) => reorderSection('education', newOrder)} className="flex flex-col gap-5">
                    {data.education.map((edu) => (
                      <Reorder.Item key={edu.id} value={edu} className="card relative group">
                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600">
                            <GripVertical size={16} />
                          </div>
                          <button className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all" onClick={() => removeItem('education', edu.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 mb-5 bg-gray-50 p-2 rounded-lg border border-gray-200">
                          <input 
                            type="checkbox" 
                            id={`pb-edu-${edu.id}`}
                            checked={edu.pageBreak || false} 
                            onChange={e => updateItem('education', edu.id, 'pageBreak', e.target.checked)} 
                            className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-600"
                          />
                          <label htmlFor={`pb-edu-${edu.id}`} className="text-xs text-gray-600 font-bold uppercase tracking-wider cursor-pointer">Force Page Break Before This Item</label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2">
                            <label className="label-text">Degree / Certificate</label>
                            <input className="input-field" value={edu.degree} onChange={e => updateItem('education', edu.id, 'degree', e.target.value)} />
                          </div>
                          <div>
                            <label className="label-text">School / Institution</label>
                            <input className="input-field" value={edu.school} onChange={e => updateItem('education', edu.id, 'school', e.target.value)} />
                          </div>
                          <div>
                            <label className="label-text">Dates</label>
                            <input className="input-field" value={edu.dates} onChange={e => updateItem('education', edu.id, 'dates', e.target.value)} />
                          </div>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                  <button className="btn btn-secondary border-dashed border-gray-300 py-4 shadow-none" onClick={() => addItem('education', {degree: '', school: '', dates: ''})}>
                    <Plus size={18} /> Add Education
                  </button>
                </>
              )}



              {/* PROJECTS TAB */}
              {activeTab === 'projects' && (
                <>
                  <Reorder.Group axis="y" values={data.projects || []} onReorder={(newOrder) => reorderSection('projects', newOrder)} className="flex flex-col gap-5">
                    {(data.projects || []).map((proj) => (
                      <Reorder.Item key={proj.id} value={proj} className="card relative group">
                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600">
                            <GripVertical size={16} />
                          </div>
                          <button className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all" onClick={() => handleArrayRemove('projects', proj.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Project Name</label>
                            <input className="input-field" value={proj.name || ''} onChange={e => handleArrayChange('projects', proj.id, 'name', e.target.value)} />
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Tech Stack</label>
                            <input className="input-field" value={proj.techStack || ''} onChange={e => handleArrayChange('projects', proj.id, 'techStack', e.target.value)} />
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Link / URL</label>
                            <input className="input-field" value={proj.link || ''} onChange={e => handleArrayChange('projects', proj.id, 'link', e.target.value)} />
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Date</label>
                            <input className="input-field" value={proj.date || ''} onChange={e => handleArrayChange('projects', proj.id, 'date', e.target.value)} />
                          </div>
                          <div className="col-span-2">
                            <label className="label-text flex justify-between">Description 
                              <button className="text-xs text-brand-600 font-bold hover:underline" onClick={() => openAISuggestions('projects', proj.id)}>✨ AI Suggestions</button>
                            </label>
                            <RichTextArea value={proj.description || ''} onChange={val => handleArrayChange('projects', proj.id, 'description', val)} />
                          </div>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                  <button className="btn btn-secondary border-dashed border-gray-300 py-4 shadow-none mt-4 w-full" onClick={() => handleArrayAdd('projects', { id: Date.now().toString(), name: '', techStack: '', link: '', date: '', description: '' })}>
                    <Plus size={18} /> Add Project
                  </button>
                </>
              )}

              {/* CERTIFICATIONS TAB */}
              {activeTab === 'certifications' && (
                <>
                  <Reorder.Group axis="y" values={data.certifications || []} onReorder={(newOrder) => reorderSection('certifications', newOrder)} className="flex flex-col gap-5">
                    {(data.certifications || []).map((cert) => (
                      <Reorder.Item key={cert.id} value={cert} className="card relative group">
                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600">
                            <GripVertical size={16} />
                          </div>
                          <button className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all" onClick={() => handleArrayRemove('certifications', cert.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Certification Title</label>
                            <input className="input-field" value={cert.title || ''} onChange={e => handleArrayChange('certifications', cert.id, 'title', e.target.value)} />
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Issuer (e.g. AWS, Google)</label>
                            <input className="input-field" value={cert.issuer || ''} onChange={e => handleArrayChange('certifications', cert.id, 'issuer', e.target.value)} />
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Date</label>
                            <input className="input-field" value={cert.date || ''} onChange={e => handleArrayChange('certifications', cert.id, 'date', e.target.value)} />
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <label className="label-text">Credential ID / URL</label>
                            <input className="input-field" value={cert.credentialId || ''} onChange={e => handleArrayChange('certifications', cert.id, 'credentialId', e.target.value)} />
                          </div>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                  <button className="btn btn-secondary border-dashed border-gray-300 py-4 shadow-none mt-4 w-full" onClick={() => handleArrayAdd('certifications', { id: Date.now().toString(), title: '', issuer: '', date: '', credentialId: '' })}>
                    <Plus size={18} /> Add Certification
                  </button>
                </>
              )}

              {/* LANGUAGES TAB */}
              {activeTab === 'languages' && (
                <>
                  <Reorder.Group axis="y" values={data.languages} onReorder={(newOrder) => reorderSection('languages', newOrder)} className="flex flex-col gap-5">
                    {data.languages.map((lang) => (
                      <Reorder.Item key={lang.id} value={lang} className="card relative group">
                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600">
                            <GripVertical size={16} />
                          </div>
                          <button className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all" onClick={() => removeItem('languages', lang.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pr-16 mt-2">
                          <div>
                            <label className="label-text">Language</label>
                            <input className="input-field" value={lang.language} placeholder="e.g. French" onChange={e => updateItem('languages', lang.id, 'language', e.target.value)} />
                          </div>
                          <div>
                            <label className="label-text">Proficiency</label>
                            <select className="input-field" value={lang.proficiency} onChange={e => updateItem('languages', lang.id, 'proficiency', e.target.value)}>
                              <option value="Native">Native</option>
                              <option value="Fluent">Fluent</option>
                              <option value="Conversational">Conversational</option>
                              <option value="Beginner">Beginner</option>
                            </select>
                          </div>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                  <button className="btn btn-secondary border-dashed border-gray-300 py-4 shadow-none" onClick={() => addItem('languages', {language: '', proficiency: 'Native'})}>
                    <Plus size={18} /> Add Language
                  </button>
                </>
              )}

              {/* SKILLS TAB */}
              {activeTab === 'skills' && (
                <>
                  <div className="card">
                    <h3 className="text-xl font-black text-gray-800 mb-2">Technical Skills</h3>
                    <p className="text-sm text-gray-500 mb-6">Group your skills into categories (e.g., Languages, Frameworks) for technical resumes.</p>
                    
                    <div className="flex flex-col gap-4 mb-4">
                      {(data.categorizedSkills || []).map(cat => (
                        <div key={cat.id} className="flex items-start gap-3 relative group bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <button className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full p-1 shadow hover:bg-red-50" onClick={() => removeCategory(cat.id)}>
                            <Trash2 size={14} />
                          </button>
                          <div className="w-1/3">
                            <label className="label-text">Category</label>
                            <input className="input-field" placeholder="e.g. Languages" value={cat.category} onChange={e => updateCategory(cat.id, 'category', e.target.value)} />
                          </div>
                          <div className="w-2/3">
                            <label className="label-text">Skills</label>
                            <input className="input-field" placeholder="e.g. JS, Python, Go" value={cat.items} onChange={e => updateCategory(cat.id, 'items', e.target.value)} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="btn btn-secondary text-xs" onClick={addCategory}>
                      <Plus size={14} /> Add Category
                    </button>
                  </div>
                  
                  <div className="card">
                    <label className="label-text mb-2">Legacy Skills (Simple Text)</label>
                    <textarea 
                      className="input-field min-h-[100px]"
                      value={data.skills} 
                      onChange={e => setData(prev => ({...prev, skills: e.target.value}))}
                      placeholder="Or just type them here..."
                    ></textarea>
                  </div>
                </>
              )}

              {/* ADD CUSTOM SECTION TAB */}
              {activeTab === 'add-section' && (
                <div className="card">
                  <h3 className="text-xl font-black text-gray-800 mb-2">Create Custom Section</h3>
                  <p className="text-sm text-gray-500 mb-6">Need a section for Awards, Publications, or Volunteer Work? Create it here!</p>
                  
                  <label className="label-text">Section Name</label>
                  <div className="flex gap-2">
                    <input 
                      className="input-field" 
                      placeholder="e.g. Publications" 
                      value={newSectionName}
                      onChange={e => setNewSectionName(e.target.value)}
                    />
                    <button className="btn btn-primary whitespace-nowrap" onClick={handleCreateCustomSection}>
                      Create Section
                    </button>
                  </div>
                </div>
              )}

              {/* DYNAMIC CUSTOM SECTIONS */}
              {activeTab.startsWith('custom_') && (() => {
                const sec = data.customSections.find(s => s.id === activeTab);
                if (!sec) return null;
                return (
                  <>
                    <div className="flex justify-end mb-2">
                      <button className="text-sm font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-all" onClick={() => handleDeleteCustomSection(sec.id)}>
                        Delete Entire Section
                      </button>
                    </div>
                    <Reorder.Group axis="y" values={sec.items} onReorder={(newOrder) => reorderCustomSection(sec.id, newOrder)} className="flex flex-col gap-5">
                      {sec.items.map((item) => (
                        <Reorder.Item key={item.id} value={item} className="card relative group">
                          <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600">
                              <GripVertical size={16} />
                            </div>
                            <button className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-md transition-all" onClick={() => removeCustomItem(sec.id, item.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-5 bg-gray-50 p-2 rounded-lg border border-gray-200">
                            <input 
                              type="checkbox" 
                              id={`pb-cus-${item.id}`}
                              checked={item.pageBreak || false} 
                              onChange={e => updateCustomItem(sec.id, item.id, 'pageBreak', e.target.checked)} 
                              className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-600"
                            />
                            <label htmlFor={`pb-cus-${item.id}`} className="text-xs text-gray-600 font-bold uppercase tracking-wider cursor-pointer">Force Page Break Before This Item</label>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="label-text">Title</label>
                              <input className="input-field" value={item.title} onChange={e => updateCustomItem(sec.id, item.id, 'title', e.target.value)} />
                            </div>
                            <div>
                              <label className="label-text">Subtitle (Optional)</label>
                              <input className="input-field" value={item.subtitle} onChange={e => updateCustomItem(sec.id, item.id, 'subtitle', e.target.value)} />
                            </div>
                            <div className="col-span-2">
                              <label className="label-text">Date (Optional)</label>
                              <input className="input-field" value={item.date} onChange={e => updateCustomItem(sec.id, item.id, 'date', e.target.value)} />
                            </div>
                            <div className="col-span-2 mt-2">
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="label-text !mb-0">Description</label>
                                <button onClick={() => openAISuggestions('custom', item.id, sec.id)} className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-bold bg-brand-50 px-2.5 py-1.5 rounded-md transition-all shadow-sm border border-brand-100">
                                  <Wand2 size={12} />
                                  AI Suggestions
                                </button>
                              </div>
                              <RichTextArea 
                                value={item.description}
                                onChange={val => updateCustomItem(sec.id, item.id, 'description', val)}
                                minHeight="100px"
                              />
                            </div>
                          </div>
                        </Reorder.Item>
                      ))}
                    </Reorder.Group>
                    <button className="btn btn-secondary border-dashed border-gray-300 py-4 shadow-none" onClick={() => addCustomItem(sec.id)}>
                      <Plus size={18} /> Add Item to {sec.title}
                    </button>
                  </>
                );
              })()}

              {/* DESIGN TAB */}
              {activeTab === 'design' && (
                <div className="flex flex-col gap-6">
                  
                  <div className="card">
                    <label className="label-text mb-4 text-sm border-b pb-2">Resume Template</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['minimal', 'classic', 'modern', 'developer', 'executive', 'creative', 'startup', 'academic', 'elegant', 'corporate', 'bold', 'hybrid'].map(t => (
                        <button 
                          key={t}
                          className={`p-2.5 rounded-lg border text-xs font-bold capitalize transition-all ${design.template === t ? 'bg-brand-50 border-brand-500 text-brand-700 shadow-sm ring-1 ring-brand-500' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
                          onClick={() => handleDesignChange('template', t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="card bg-gradient-to-br from-brand-50 to-indigo-50 border-brand-100">
                    <h3 className="text-brand-700 font-black mb-5 text-sm uppercase tracking-wider border-b border-brand-200 pb-2">Desktop Publishing Controls</h3>
                    
                    <div className="grid grid-cols-2 gap-5 mb-5">
                      <div>
                        <label className="label-text text-brand-800">Font Family</label>
                        <select className="input-field bg-white" value={design.fontFamily} onChange={e => handleDesignChange('fontFamily', e.target.value)}>
                          <option value="Inter">Inter (Modern Sans)</option>
                          <option value="Roboto">Roboto (Clean Sans)</option>
                          <option value="Outfit">Outfit (Geometric)</option>
                          <option value="Space Grotesk">Space Grotesk (Tech)</option>
                          <option value="Fira Code">Fira Code (Monospace)</option>
                          <option value="Playfair Display">Playfair Display (Elegant Serif)</option>
                          <option value="Merriweather">Merriweather (Classic Serif)</option>
                          <option value="Times New Roman">Times New Roman (Traditional)</option>
                          <option value="Arial">Arial (Standard)</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-text text-brand-800">Header Alignment</label>
                        <select className="input-field bg-white" value={design.headerAlignment} onChange={e => handleDesignChange('headerAlignment', e.target.value)}>
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5 mb-5">
                      <div>
                        <label className="label-text text-brand-800">Photo Shape</label>
                        <select className="input-field bg-white" value={design.photoShape} onChange={e => handleDesignChange('photoShape', e.target.value)}>
                          <option value="circle">Circle</option>
                          <option value="rounded">Rounded Square</option>
                          <option value="square">Square</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-text text-brand-800">Section Spacing</label>
                        <select className="input-field bg-white" value={design.spacing} onChange={e => handleDesignChange('spacing', e.target.value)}>
                          <option value="1rem">Compact</option>
                          <option value="1.5rem">Standard</option>
                          <option value="2rem">Spacious</option>
                          <option value="2.5rem">Extra Spacious</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-5 mb-5">
                      <div>
                        <label className="label-text text-brand-800">Background Texture</label>
                        <select className="input-field bg-white" value={design.backgroundTexture} onChange={e => handleDesignChange('backgroundTexture', e.target.value)}>
                          <option value="none">Solid Color</option>
                          <option value="grid">Subtle Grid</option>
                          <option value="dots">Dotted Pattern</option>
                          <option value="blueprint">Blueprint Lines</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-text text-brand-800">Page Margin</label>
                        <select className="input-field bg-white" value={design.pageMargin} onChange={e => handleDesignChange('pageMargin', e.target.value)}>
                          <option value="1rem">Narrow</option>
                          <option value="2rem">Standard</option>
                          <option value="3rem">Wide</option>
                          <option value="4rem">Extra Wide</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-5">
                      <div className="flex justify-between items-center mb-2">
                        <label className="label-text text-brand-800 !mb-0">Base Font Size: {design.baseFontSize}px</label>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="18" 
                        step="1"
                        className="w-full accent-brand-600" 
                        value={design.baseFontSize} 
                        onChange={e => handleDesignChange('baseFontSize', parseInt(e.target.value))} 
                      />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="label-text text-brand-800 !mb-0">Line Height: {design.lineHeight}</label>
                      </div>
                      <input 
                        type="range" 
                        min="1.0" 
                        max="2.5" 
                        step="0.1"
                        className="w-full accent-brand-600" 
                        value={design.lineHeight} 
                        onChange={e => handleDesignChange('lineHeight', parseFloat(e.target.value))} 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    <div className="card flex flex-col justify-between p-5">
                      <label className="label-text text-center border-b pb-2 mb-4">Accent Color</label>
                      <div className="flex items-center justify-center gap-3">
                        <input 
                          type="color" 
                          className="w-12 h-12 rounded cursor-pointer border-2 border-gray-200 p-0 bg-transparent"
                          value={design.colorAccent} 
                          onChange={e => handleDesignChange('colorAccent', e.target.value)} 
                        />
                      </div>
                    </div>
                    <div className="card flex flex-col justify-between p-5">
                      <label className="label-text text-center border-b pb-2 mb-4">Text Color</label>
                      <div className="flex items-center justify-center gap-3">
                        <input 
                          type="color" 
                          className="w-12 h-12 rounded cursor-pointer border-2 border-gray-200 p-0 bg-transparent"
                          value={design.colorText} 
                          onChange={e => handleDesignChange('colorText', e.target.value)} 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="card flex items-center justify-between p-5">
                    <div>
                      <label className="label-text !mb-0">Paper Size</label>
                      <p className="text-xs text-gray-500 mt-1">For accurate PDF export</p>
                    </div>
                    <select className="input-field !w-auto bg-white" value={design.paperSize} onChange={e => handleDesignChange('paperSize', e.target.value)}>
                      <option value="a4">A4 (Standard International)</option>
                      <option value="letter">US Letter</option>
                    </select>
                  </div>

                  {/* Advanced Section Styles */}
                  <div className="card p-5 mt-4">
                    <h4 className="font-bold mb-4 text-brand-800 border-b pb-2">Advanced Section Styles</h4>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="label-text text-brand-800 !mb-1 text-xs">Section Title Size</label>
                        <select className="input-field text-sm p-2" value={design.sectionTitleSize || '1.125em'} onChange={e => handleDesignChange('sectionTitleSize', e.target.value)}>
                          <option value="0.875em">Small</option>
                          <option value="1em">Normal</option>
                          <option value="1.125em">Large</option>
                          <option value="1.25em">Extra Large</option>
                          <option value="1.5em">Huge</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-text text-brand-800 !mb-1 text-xs">Section Title Color</label>
                        <div className="flex items-center gap-2">
                          <input type="color" className="w-8 h-8 rounded cursor-pointer border-2 border-gray-200 p-0" value={design.sectionTitleColor || design.colorAccent} onChange={e => handleDesignChange('sectionTitleColor', e.target.value)} />
                          <span className="text-xs text-gray-500 truncate">{design.sectionTitleColor || 'Default'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="label-text text-brand-800 !mb-1 text-xs">Item Heading Size</label>
                        <select className="input-field text-sm p-2" value={design.itemTitleSize || '1em'} onChange={e => handleDesignChange('itemTitleSize', e.target.value)}>
                          <option value="0.875em">Small</option>
                          <option value="1em">Normal</option>
                          <option value="1.125em">Large</option>
                          <option value="1.25em">Extra Large</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-text text-brand-800 !mb-1 text-xs">Item Heading Color</label>
                        <div className="flex items-center gap-2">
                          <input type="color" className="w-8 h-8 rounded cursor-pointer border-2 border-gray-200 p-0" value={design.itemTitleColor || design.colorText} onChange={e => handleDesignChange('itemTitleColor', e.target.value)} />
                          <span className="text-xs text-gray-500 truncate">{design.itemTitleColor || 'Default'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* AI SETTINGS TAB */}
              {activeTab === 'ai' && (
                <div className="flex flex-col gap-6">
                  <div className="card relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-brand-500 to-purple-500"></div>
                    <h3 className="text-xl font-black mb-3 flex items-center gap-2 text-gray-800">
                      <Wand2 className="text-brand-600" size={24} /> AI Engine Configuration
                    </h3>
                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                      Unlock the intelligent AI Suggestion Engine. By providing an API key, the builder will generate contextual bullet points tailored to your job titles and skills.
                    </p>
                    
                    <label className="label-text">Google Gemini API Key</label>
                    <input 
                      type="password"
                      className="input-field mt-1" 
                      placeholder="AIzaSy..." 
                      value={apiKey}
                      onChange={handleApiKeyChange}
                    />
                  </div>
                </div>
              )}

              {/* CLOUD SAVE TAB */}
              {activeTab === 'cloud' && (
                <div className="flex flex-col gap-6">
                  <div className="card relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 via-brand-500 to-blue-500"></div>
                    <h3 className="text-xl font-black mb-3 flex items-center gap-2 text-gray-800">
                      <Cloud className="text-brand-600" size={24} /> Firebase Cloud Save
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                      Connect your own free Firebase Firestore database to securely save and load your resume across devices.
                    </p>
                    
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-5 text-sm text-gray-700">
                      <h4 className="font-bold mb-2">How to get your config:</h4>
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Go to <a href="https://console.firebase.google.com" target="_blank" className="text-brand-600 hover:underline font-medium">console.firebase.google.com</a> and create a project.</li>
                        <li>Click the <b>Web (&lt;/&gt;)</b> icon to add an app.</li>
                        <li>Copy the JSON object starting with <code>{`{ "apiKey": "..." }`}</code>.</li>
                        <li>Go to Firestore Database in the sidebar and click <b>Create database</b> (Start in Test Mode).</li>
                      </ol>
                    </div>

                    <label className="label-text">Firebase Config (JSON Object)</label>
                    <textarea 
                      className="input-field mt-1 mb-4 h-32 font-mono text-xs" 
                      placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "...",\n  "projectId": "...",\n  "storageBucket": "...",\n  "messagingSenderId": "...",\n  "appId": "..."\n}`}
                      value={firebaseConfig}
                      onChange={handleFirebaseConfigChange}
                    />

                    <label className="label-text">Document ID (Your unique identifier)</label>
                    <input 
                      type="text"
                      className="input-field mt-1 mb-5" 
                      placeholder="e.g. my-resume-123" 
                      value={cloudDocId}
                      onChange={handleCloudDocIdChange}
                    />

                    <div className="flex gap-3">
                      <button onClick={handleSaveToCloud} className="flex-1 btn btn-primary flex justify-center items-center gap-2">
                        <Upload size={16} /> Save to Cloud
                      </button>
                      <button onClick={handleLoadFromCloud} className="flex-1 bg-white border border-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-xl hover:bg-gray-50 flex justify-center items-center gap-2 shadow-sm">
                        <DownloadCloud size={16} /> Load from Cloud
                      </button>
                    </div>
                    
                    {cloudStatus && (
                      <div className={`mt-4 p-3 rounded-lg text-sm font-medium text-center ${cloudStatus.includes('Error') ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
                        {cloudStatus}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* AI Suggestion Modal */}
      <AnimatePresence>
        {aiModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-lg flex items-center gap-2 text-gray-800">
                  <Wand2 className="text-brand-600" size={20} />
                  AI Suggestions
                </h3>
                <button onClick={() => setAiModalOpen(false)} className="text-gray-400 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 p-1.5 rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1">
                {isSimulatingAI ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Sparkles className="text-brand-500 animate-pulse mb-4" size={48} />
                    <p className="text-gray-500 font-medium animate-pulse">Generating tailored suggestions...</p>
                  </div>
                ) : aiError ? (
                  <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm font-medium text-center">
                    {aiError}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2 border-b border-gray-100 pb-2">Click a suggestion to append it</p>
                    {aiSuggestions.map((sug, i) => (
                      <button 
                        key={i} 
                        className="text-left p-4 rounded-xl border border-gray-200 hover:border-brand-500 hover:bg-brand-50 hover:shadow-md transition-all group"
                        onClick={() => appendSuggestion(sug)}
                      >
                        <p className="text-sm text-gray-700 group-hover:text-brand-900 leading-relaxed font-medium">
                          {sug}
                        </p>
                        <div className="mt-3 text-xs font-bold text-brand-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Plus size={14} /> Append to description
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
