import React from 'react';
import { Download, Link as LinkIcon } from 'lucide-react';

export default function Preview({ data, design }) {
  const { personal, photoUrl } = data;
  const visibility = data.sectionVisibility || {};
  
  // Pre-filter based on visibility toggles
  const experience = visibility.experience !== false ? data.experience : [];
  const education = visibility.education !== false ? data.education : [];
  const projects = visibility.projects !== false ? data.projects : [];
  const certifications = visibility.certifications !== false ? data.certifications : [];
  const languages = visibility.languages !== false ? data.languages : [];
  const skills = visibility.skills !== false ? data.skills : '';
  const categorizedSkills = visibility.skills !== false ? (data.categorizedSkills || []) : [];
  const customSections = (data.customSections || []).filter(sec => 
    !visibility.custom || visibility.custom[sec.id] !== false
  );
  
  const skillArray = (skills || '').split(',').map(s => s.trim()).filter(s => s);

  const resumeStyle = {
    '--r-accent': design.colorAccent,
    '--r-text': design.colorText,
    '--r-font': `"${design.fontFamily}", sans-serif, monospace`,
    '--r-spacing': design.spacing,
    '--r-font-size': `${design.baseFontSize}px`,
    '--r-line-height': design.lineHeight || 1.5,
    '--r-page-margin': design.pageMargin || '2rem',
    width: design.paperSize === 'a4' ? '210mm' : '8.5in',
    minHeight: design.paperSize === 'a4' ? '297mm' : '11in',
    fontSize: 'var(--r-font-size)',
    fontFamily: 'var(--r-font)',
    lineHeight: 'var(--r-line-height)',
    color: 'var(--r-text)'
  };

  const headerAlignClass = 
    design.headerAlignment === 'center' ? 'text-center flex-col items-center' :
    design.headerAlignment === 'right' ? 'text-right flex-row-reverse' :
    'text-left flex-row';

  const getTextureStyle = () => {
    switch (design.backgroundTexture) {
      case 'grid': return { backgroundImage: 'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)', backgroundSize: '20px 20px' };
      case 'dots': return { backgroundImage: 'radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '16px 16px' };
      case 'blueprint': return { backgroundColor: '#f0f4f8', backgroundImage: 'linear-gradient(rgba(99,102,241,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.1) 1px, transparent 1px)', backgroundSize: '20px 20px' };
      default: return {};
    }
  };

    const renderText = (text) => {
      if (!text) return null;
      return <div dangerouslySetInnerHTML={{ __html: text }} className="ql-editor resume-quill-content" />;
    };

  const pbStyle = (item) => item?.pageBreak ? { pageBreakBefore: 'always', breakBefore: 'page' } : {};

  // -- Helpers --
  const GithubIcon = () => (
    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3-.3 6-1.5 6-6.5a5.5 5.5 0 0 0-1.5-3.8 5.5 5.5 0 0 0-.2-3.8s-1.2-.4-3.9 1.4a13.3 13.3 0 0 0-7 0c-2.7-1.8-3.9-1.4-3.9-1.4a5.5 5.5 0 0 0-.2 3.8 5.5 5.5 0 0 0-1.5 3.8c0 5 3 6.2 6 6.5a4.8 4.8 0 0 0-1 3.2v4"></path></svg>
  );
  
  const LinkedinIcon = () => (
    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
  );

  const SocialLinks = ({ justify }) => (
    <div className={`flex flex-wrap gap-4 text-sm font-medium opacity-90 ${justify}`}>
      {personal.email && <span>{personal.email}</span>}
      {personal.phone && <span>{personal.phone}</span>}
      {personal.location && <span>{personal.location}</span>}
      {personal.website && <a href={`https://${(personal.website || '').replace('https://', '')}`} className="flex items-center gap-1 hover:underline"><LinkIcon size={14}/>{personal.website}</a>}
      {personal.github && <a href={`https://${(personal.github || '').replace('https://', '')}`} className="flex items-center gap-1 hover:underline"><GithubIcon />{(personal.github || '').replace('github.com/', '')}</a>}
      {personal.linkedin && <a href={`https://${(personal.linkedin || '').replace('https://', '')}`} className="flex items-center gap-1 hover:underline"><LinkedinIcon />{(personal.linkedin || '').replace('linkedin.com/in/', '')}</a>}
    </div>
  );

  const SkillsSection = ({ badgeClass, listClass }) => {
    if (!skills && categorizedSkills.length === 0) return null;
    if (categorizedSkills.length > 0) {
      return (
        <div className="flex flex-col gap-2 w-full">
          {categorizedSkills.map(cat => (
            <div key={cat.id} className="text-sm">
              <span className="font-bold mr-2 uppercase tracking-wider text-xs" style={{color: 'var(--r-accent)'}}>{cat.category}:</span>
              <span className="leading-relaxed opacity-90">{cat.items}</span>
            </div>
          ))}
        </div>
      );
    }
    if (badgeClass) {
      return (
        <div className="flex flex-wrap gap-2">
          {skillArray.map((skill, i) => <span key={i} className={badgeClass}>{skill}</span>)}
        </div>
      );
    }
    return <div className={`text-sm leading-relaxed ${listClass}`}>{renderText(skills)}</div>;
  };

  const renderCustomSections = (styleVariant = 'default') => {
    if (!customSections || customSections.length === 0) return null;
    return customSections.map(sec => (
      <div key={sec.id} className="mb-6 resume-section w-full">
        <h3 className="section-title">{sec.title}</h3>
        {sec.items.map(item => (
          <div key={item.id} className="mb-4" style={pbStyle(item)}>
            <div className="flex justify-between font-bold mb-1">
              <span>{item.title}</span>
              <span className="text-sm font-semibold opacity-80">{item.date}</span>
            </div>
            {item.subtitle && <div className="italic mb-2 opacity-90 text-sm" style={{color: 'var(--r-accent)'}}>{item.subtitle}</div>}
            <div className="text-sm leading-relaxed opacity-90">
              {renderText(item.description)}
            </div>
          </div>
        ))}
      </div>
    ));
  };


  const TemplateRenderer = () => {
    switch (design.template) {
      case 'minimal':
        return (
          <div style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
            <style>{`.section-title { font-size: 1.125rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.75rem; color: var(--r-text); opacity: 0.7; }`}</style>
            
            <header className={`mb-10 flex gap-8 ${headerAlignClass}`}>
              {photoUrl && <img src={photoUrl} alt="Profile" className={`w-28 h-28 object-cover ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-none'}`} />}
              <div className="flex-1">
                <h1 className="text-5xl font-light mb-2 tracking-tight" style={{color: 'var(--r-text)'}}>{personal.fullName}</h1>
                <h2 className="text-xl mb-4 font-medium" style={{color: 'var(--r-text)', opacity: 0.8}}>{personal.jobTitle}</h2>
                <div className={`flex flex-wrap gap-4 text-sm opacity-70 ${design.headerAlignment === 'center' ? 'justify-center' : design.headerAlignment === 'right' ? 'justify-end' : 'justify-start'}`}>
                  {personal.email && <div>{personal.email}</div>}
                  {personal.phone && <div>{personal.phone}</div>}
                  {personal.location && <div>{personal.location}</div>}
                  {personal.github && <div>{(personal.github || '').replace('github.com/', '')}</div>}
                  {personal.linkedin && <div>{(personal.linkedin || '').replace('linkedin.com/in/', '')}</div>}
                  {personal.website && <div>{(personal.website || '').replace('https://', '')}</div>}
                </div>
              </div>
            </header>
            
            {personal.summary && (
              <div className="mb-8">
                <div className="text-sm leading-relaxed opacity-90">{renderText(personal.summary)}</div>
              </div>
            )}
            
            {experience.length > 0 && (
              <div className="mb-8">
                <h3 className="section-title">Experience</h3>
                <div className="space-y-6">
                  {experience.map(exp => (
                    <div key={exp.id} style={pbStyle(exp)}>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-base"><span className="item-title">{exp.title}</span></span>
                        <span className="text-xs opacity-60 uppercase tracking-wider">{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <div className="mb-2 opacity-80 text-sm">{exp.company}</div>
                      <div className="text-sm leading-relaxed opacity-90">{renderText(exp.description)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {projects.length > 0 && (
              <div className="mb-8">
                <h3 className="section-title">Projects</h3>
                <div className="space-y-6">
                  {projects.map(proj => (
                    <div key={proj.id} style={pbStyle(proj)}>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-base"><span className="item-title">{proj.name}</span></span>
                        <span className="text-xs opacity-60 uppercase tracking-wider">{proj.date}</span>
                      </div>
                      {proj.link && <a href={proj.link} className="text-sm text-blue-600 hover:underline mb-2 block">{(proj.link || '').replace('https://', '')}</a>}
                      <div className="text-sm leading-relaxed opacity-90">{renderText(proj.description)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {(skills || categorizedSkills.length > 0) && (
              <div className="mb-8">
                <h3 className="section-title">Skills</h3>
                <SkillsSection badgeClass="px-2 py-1 bg-gray-100 rounded text-xs font-medium text-gray-700" listClass="text-sm opacity-90" />
              </div>
            )}
            
            {education.length > 0 && (
              <div className="mb-8">
                <h3 className="section-title">Education</h3>
                <div className="space-y-4">
                  {education.map(edu => (
                    <div key={edu.id}>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold"><span className="item-title">{edu.degree}</span></span>
                        <span className="text-xs opacity-60 uppercase tracking-wider">{edu.dates}</span>
                      </div>
                      <div className="text-sm opacity-80">{edu.school}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {certifications.length > 0 && (
              <div className="mb-8">
                <h3 className="section-title">Certifications</h3>
                <div className="space-y-4">
                  {certifications.map(cert => (
                    <div key={cert.id}>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold"><span className="item-title">{cert.title}</span></span>
                        <span className="text-xs opacity-60 uppercase tracking-wider">{cert.date}</span>
                      </div>
                      <div className="text-sm opacity-80">{cert.issuer}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {renderCustomSections()}
          </div>
        );

      case 'classic':
        return (
          <div style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
            <style>{`.section-title { font-size: 1.125rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 1px solid #ccc; padding-bottom: 0.25rem; margin-bottom: 0.75rem; color: var(--r-text); }`}</style>
            
            <header className={`mb-8 border-b-2 pb-4 flex gap-6 ${headerAlignClass}`} style={{borderColor: 'var(--r-text)'}}>
              {photoUrl && <img src={photoUrl} alt="Profile" className={`w-24 h-24 object-cover ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-md'}`} />}
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2 uppercase tracking-wide" style={{color: 'var(--r-text)'}}>{personal.fullName}</h1>
                <h2 className="text-xl mb-4 italic" style={{color: 'var(--r-accent)'}}>{personal.jobTitle}</h2>
                <SocialLinks justify={design.headerAlignment === 'center' ? 'justify-center' : design.headerAlignment === 'right' ? 'justify-end' : 'justify-start'} />
              </div>
            </header>
            
            {personal.summary && (
              <div className="mb-6"><h3 className="section-title">Professional Summary</h3><div className="text-sm leading-relaxed">{renderText(personal.summary)}</div></div>
            )}
            
            {experience.length > 0 && (
              <div className="mb-6"><h3 className="section-title">Experience</h3>
                {experience.map(exp => (
                  <div key={exp.id} className="mb-4" style={pbStyle(exp)}>
                    <div className="flex justify-between items-baseline mb-1"><span className="font-bold text-base"><span className="item-title">{exp.title}</span></span><span className="text-sm font-medium">{exp.startDate} {exp.endDate && `- ${exp.endDate}`}</span></div>
                    <div className="italic text-sm mb-2" style={{color: 'var(--r-accent)'}}>{exp.company}</div>
                    <div className="text-sm leading-relaxed">{renderText(exp.description)}</div>
                  </div>
                ))}
              </div>
            )}

            {projects.length > 0 && (
              <div className="mb-6"><h3 className="section-title">Projects</h3>
                {projects.map(proj => (
                  <div key={proj.id} className="mb-4" style={pbStyle(proj)}>
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold text-base">
                        <span className="item-title">{proj.name}</span> 
                        {proj.link && <a href={`https://${(proj.link || '').replace('https://', '')}`} target="_blank" className="ml-2 text-xs font-normal underline opacity-80"><LinkIcon size={10} className="inline mr-1"/>{proj.link}</a>}
                      </span>
                      <span className="text-sm font-medium">{proj.date}</span>
                    </div>
                    {proj.techStack && <div className="italic text-sm mb-2" style={{color: 'var(--r-accent)'}}>Tech Stack: {proj.techStack}</div>}
                    <div className="text-sm leading-relaxed">{renderText(proj.description)}</div>
                  </div>
                ))}
              </div>
            )}

            {education.length > 0 && (
              <div className="mb-6"><h3 className="section-title">Education</h3>
                {education.map(edu => (
                  <div key={edu.id} className="mb-3 flex justify-between" style={pbStyle(edu)}>
                    <div><div className="font-bold"><span className="item-title">{edu.degree}</span></div><div className="text-sm italic">{edu.school}</div></div>
                    <div className="text-sm font-medium">{edu.dates}</div>
                  </div>
                ))}
              </div>
            )}

            {certifications.length > 0 && (
              <div className="mb-6"><h3 className="section-title">Certifications</h3>
                {certifications.map(cert => (
                  <div key={cert.id} className="mb-3 flex justify-between" style={pbStyle(cert)}>
                    <div>
                      <div className="font-bold"><span className="item-title">{cert.title}</span></div>
                      <div className="text-sm italic">{cert.issuer} {cert.credentialId && <span className="opacity-70 ml-1">({cert.credentialId})</span>}</div>
                    </div>
                    <div className="text-sm font-medium">{cert.date}</div>
                  </div>
                ))}
              </div>
            )}

            {renderCustomSections()}
            <div className="resume-section"><h3 className="section-title">Skills</h3><SkillsSection /></div>
          </div>
        );

      case 'modern':
        return (
          <div className="flex min-h-full" style={getTextureStyle()}>
            <style>{`.section-title { font-size: 1.25rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem; color: var(--r-accent); }`}</style>
            
            <div className="w-1/3 text-white" style={{backgroundColor: 'var(--r-accent)', padding: 'var(--r-page-margin)'}}>
              {photoUrl && <div className={`flex mb-6 ${design.headerAlignment === 'center' ? 'justify-center' : design.headerAlignment === 'right' ? 'justify-end' : 'justify-start'}`}><img src={photoUrl} className="w-32 h-32 object-cover border-4 border-white/20 rounded-full" /></div>}
              <div className={design.headerAlignment === 'center' ? 'text-center' : design.headerAlignment === 'right' ? 'text-right' : 'text-left'}>
                <h1 className="text-3xl font-bold mb-2">{personal.fullName}</h1><h2 className="text-lg font-medium opacity-90 mb-8">{personal.jobTitle}</h2>
              </div>
              
              <div className={`flex flex-col gap-3 text-sm mb-8 opacity-90 ${design.headerAlignment === 'center' ? 'items-center text-center' : design.headerAlignment === 'right' ? 'items-end text-right' : 'items-start text-left'}`}>
                {personal.email && <div>{personal.email}</div>}{personal.phone && <div>{personal.phone}</div>}{personal.location && <div>{personal.location}</div>}
                {personal.github && <div className="flex items-center gap-2"><GithubIcon /> {(personal.github || '').replace('github.com/', '')}</div>}
                {personal.linkedin && <div className="flex items-center gap-2"><LinkedinIcon /> {(personal.linkedin || '').replace('linkedin.com/in/', '')}</div>}
                {personal.website && <div className="flex items-center gap-2"><LinkIcon size={14}/> {personal.website}</div>}
              </div>

              <div className="mb-8"><h3 className="text-sm font-bold uppercase tracking-widest mb-3 border-b border-white/20 pb-1 text-white">Skills</h3>
                <SkillsSection badgeClass="px-2 py-1 bg-white/10 rounded text-xs font-medium" />
              </div>
            </div>
            
            <div className="w-2/3" style={{backgroundColor: 'rgba(255,255,255,0.9)', padding: 'var(--r-page-margin)'}}>
              {personal.summary && (<div className="mb-8"><h3 className="section-title">Profile</h3><div className="text-sm leading-relaxed">{renderText(personal.summary)}</div></div>)}
              
              {experience.length > 0 && (
                <div className="mb-8"><h3 className="section-title">Experience</h3>
                  {experience.map(exp => (
                    <div key={exp.id} className="mb-5 relative pl-4 border-l-2" style={{borderColor: 'var(--r-accent)', ...pbStyle(exp)}}>
                      <div className="absolute w-2 h-2 rounded-full -left-[5px] top-1.5" style={{backgroundColor: 'var(--r-accent)'}}></div>
                      <div className="flex justify-between items-baseline mb-1"><span className="font-bold text-base"><span className="item-title">{exp.title}</span></span><span className="text-xs font-semibold uppercase opacity-60">{exp.startDate} - {exp.endDate}</span></div>
                      <div className="font-medium text-sm mb-2 opacity-80">{exp.company}</div><div className="text-sm leading-relaxed">{renderText(exp.description)}</div>
                    </div>
                  ))}
                </div>
              )}

              {projects.length > 0 && (
                <div className="mb-8"><h3 className="section-title">Projects</h3>
                  {projects.map(proj => (
                    <div key={proj.id} className="mb-5 relative pl-4 border-l-2" style={{borderColor: 'var(--r-accent)', ...pbStyle(proj)}}>
                      <div className="absolute w-2 h-2 rounded-full -left-[5px] top-1.5" style={{backgroundColor: 'var(--r-accent)'}}></div>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-base"><span className="item-title">{proj.name}</span></span>
                        <span className="text-xs font-semibold uppercase opacity-60">{proj.date}</span>
                      </div>
                      <div className="font-medium text-sm mb-1 opacity-80">{proj.techStack}</div>
                      {proj.link && <a href={`https://${(proj.link || '').replace('https://', '')}`} target="_blank" className="text-xs font-bold underline opacity-80 mb-2 inline-block" style={{color: 'var(--r-accent)'}}>{proj.link}</a>}
                      <div className="text-sm leading-relaxed">{renderText(proj.description)}</div>
                    </div>
                  ))}
                </div>
              )}

              {education.length > 0 && (<div className="mb-8"><h3 className="section-title">Education</h3>{education.map(edu => (<div key={edu.id} className="mb-4" style={pbStyle(edu)}><div className="flex justify-between items-baseline mb-1"><span className="font-bold"><span className="item-title">{edu.degree}</span></span><span className="text-xs font-semibold opacity-60">{edu.dates}</span></div><div className="text-sm opacity-80">{edu.school}</div></div>))}</div>)}
              
              {certifications.length > 0 && (
                <div className="mb-8"><h3 className="section-title">Certifications</h3>
                  {certifications.map(cert => (
                    <div key={cert.id} className="mb-3" style={pbStyle(cert)}>
                      <div className="flex justify-between items-baseline mb-1"><span className="font-bold"><span className="item-title">{cert.title}</span></span><span className="text-xs font-semibold opacity-60">{cert.date}</span></div>
                      <div className="text-sm opacity-80">{cert.issuer} {cert.credentialId && `· ${cert.credentialId}`}</div>
                    </div>
                  ))}
                </div>
              )}

              {renderCustomSections()}
            </div>
          </div>
        );

      case 'developer':
        return (
          <div className="bg-[#1e1e1e] text-[#d4d4d4] min-h-full font-mono" style={{ padding: 'var(--r-page-margin)' }}>
            <style>{`.dev-keyword { color: #569cd6; } .dev-string { color: #ce9178; } .dev-func { color: #dcdcaa; } .dev-var { color: #9cdcfe; } .dev-comment { color: #6a9955; } .section-title { font-size: 1.125rem; margin-bottom: 1rem; color: #569cd6; } .section-title::before { content: "class "; color: #569cd6; } .section-title::after { content: " {"; color: #d4d4d4; }`}</style>
            
            <header className={`mb-10 ${design.headerAlignment === 'center' ? 'text-center' : design.headerAlignment === 'right' ? 'text-right' : 'text-left'}`}>
              <div className="dev-comment mb-2">/**</div>
              <div className="dev-comment pl-4"> * @author {personal.fullName}</div>
              <div className="dev-comment pl-4"> * @role {personal.jobTitle}</div>
              <div className="dev-comment pl-4"> * @contact {personal.email}</div>
              {personal.github && <div className="dev-comment pl-4"> * @github {personal.github}</div>}
              {personal.linkedin && <div className="dev-comment pl-4"> * @linkedin {personal.linkedin}</div>}
              <div className="dev-comment"> */</div>
            </header>

            <div className="pl-4">
              {personal.summary && (<div className="mb-8"><div className="dev-keyword">const</div> <span className="dev-var">summary</span> = <span className="dev-string">`</span><div className="pl-4 text-sm my-2 text-gray-300">{renderText(personal.summary)}</div><span className="dev-string">`</span>;</div>)}
              
              {experience.length > 0 && (
                <div className="mb-8"><h3 className="section-title">Experience</h3><div className="pl-6 border-l border-gray-700">
                  {experience.map(exp => (
                    <div key={exp.id} className="mb-6" style={pbStyle(exp)}>
                      <div className="dev-func mb-1">{(exp.company || '').replace(/\s+/g, '')}</div>( <span className="dev-string">'<span className="item-title">{exp.title}</span>'</span> ) {'{'}
                      <div className="dev-comment pl-4 mt-1">// {exp.startDate} - {exp.endDate}</div>
                      <div className="pl-4 text-sm mt-2 text-gray-300 leading-relaxed">{renderText(exp.description)}</div>
                      <div>{'}'}</div>
                    </div>
                  ))}
                </div><div>{'}'}</div></div>
              )}

              {projects.length > 0 && (
                <div className="mb-8"><h3 className="section-title">Projects</h3><div className="pl-6 border-l border-gray-700">
                  {projects.map(proj => (
                    <div key={proj.id} className="mb-6" style={pbStyle(proj)}>
                      <div className="dev-func mb-1">{(proj.name || '').replace(/\s+/g, '')}</div>( <span className="dev-string">'{proj.techStack}'</span> ) {'{'}
                      <div className="dev-comment pl-4 mt-1">// {proj.date} {proj.link ? `| ${proj.link}` : ''}</div>
                      <div className="pl-4 text-sm mt-2 text-gray-300 leading-relaxed">{renderText(proj.description)}</div>
                      <div>{'}'}</div>
                    </div>
                  ))}
                </div><div>{'}'}</div></div>
              )}

              {(skills || categorizedSkills.length > 0) && (
                <div className="mb-8"><div className="dev-keyword">const</div> <span className="dev-var">skills</span> = {'{'}
                  <div className="pl-6 text-sm py-2">
                    {categorizedSkills.length > 0 ? (
                      categorizedSkills.map(c => <div key={c.id} className="mb-1"><span className="dev-var">{(c.category || '').toLowerCase().replace(/\s+/g, '_')}</span>: <span className="dev-string">[{(c.items || '').split(',').map(s=>`'${s.trim()}'`).join(', ')}]</span>,</div>)
                    ) : (
                      <span className="dev-string">[{skillArray.map(s=>`'${s}'`).join(', ')}]</span>
                    )}
                  </div>
                {'}'};</div>
              )}
              {renderCustomSections()}
            </div>
          </div>
        );

                            case 'executive':
          return (
            <div className="bg-white min-h-full" style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
              <style>{`.section-title { font-size: 1.125rem; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 2px solid #eee; margin-bottom: 0.75rem; padding-bottom: 0.25rem; color: var(--r-accent); }`}</style>
              <header className="mb-6 text-center border-b-[3px] pb-4" style={{borderColor: 'var(--r-accent)'}}>
                {photoUrl && <img src={photoUrl} className="w-24 h-24 object-cover mx-auto mb-4" style={{borderRadius: design.photoShape === 'circle' ? '50%' : design.photoShape === 'rounded' ? '12px' : '0'}} />}
                <h1 className="text-4xl font-black mb-2 uppercase tracking-wide" style={{ color: 'var(--r-text)' }}>{personal.fullName}</h1>
                <div className="text-lg font-medium mb-3" style={{ color: 'var(--r-accent)' }}>{personal.jobTitle}</div>
                <div className="flex flex-wrap justify-center gap-4 text-sm font-semibold opacity-80">
                  {personal.email && <div>{personal.email}</div>}
                  {personal.phone && <div>{personal.phone}</div>}
                  {personal.location && <div>{personal.location}</div>}
                  {personal.github && <div>{(personal.github || '').replace('github.com/', '')}</div>}
                  {personal.linkedin && <div>{(personal.linkedin || '').replace('linkedin.com/in/', '')}</div>}
                  {personal.website && <div>{(personal.website || '').replace('https://', '')}</div>}
                </div>
              </header>
              
              {personal.summary && (
                <section className="mb-6">
                  <div className="text-sm leading-relaxed" style={{color: 'var(--r-text)'}}>{renderText(personal.summary)}</div>
                </section>
              )}
              
              {experience.length > 0 && (
                <section className="mb-6">
                  <h2 className="section-title">Professional Experience</h2>
                  {experience.map(exp => (
                    <div key={exp.id} className="mb-4" style={pbStyle(exp)}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-lg font-bold"><span className="item-title">{exp.title}</span></h3>
                        <div className="text-sm font-semibold opacity-75">{exp.startDate} - {exp.endDate}</div>
                      </div>
                      <div className="text-md font-semibold mb-2" style={{color: 'var(--r-accent)'}}>{exp.company}</div>
                      <div className="text-sm leading-relaxed">{renderText(exp.description)}</div>
                    </div>
                  ))}
                </section>
              )}

              {projects.length > 0 && (
                <section className="mb-6">
                  <h2 className="section-title">Projects</h2>
                  {projects.map(proj => (
                    <div key={proj.id} className="mb-4" style={pbStyle(proj)}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-lg font-bold"><span className="item-title">{proj.name}</span></h3>
                        <div className="text-sm font-semibold opacity-75">{proj.date}</div>
                      </div>
                      {proj.link && <a href={proj.link} className="text-sm text-blue-600 hover:underline mb-1 block">{(proj.link || '').replace('https://', '')}</a>}
                      <div className="text-sm leading-relaxed">{renderText(proj.description)}</div>
                    </div>
                  ))}
                </section>
              )}

              {education.length > 0 && (
                <section className="mb-6">
                  <h2 className="section-title">Education</h2>
                  {education.map(edu => (
                    <div key={edu.id} className="mb-3" style={pbStyle(edu)}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-lg font-bold">{edu.school}</h3>
                        <div className="text-sm font-semibold opacity-75">{edu.dates}</div>
                      </div>
                      <div className="text-md font-medium"><span className="item-title">{edu.degree}</span></div>
                    </div>
                  ))}
                </section>
              )}

              {(skills || categorizedSkills.length > 0) && (
                <section className="mb-6">
                  <h2 className="section-title">Skills & Expertise</h2>
                  <SkillsSection badgeClass="px-2 py-1 bg-gray-100 rounded text-xs font-semibold text-gray-800" listClass="text-sm font-medium text-gray-700" />
                </section>
              )}
              
              {certifications.length > 0 && (
                <section className="mb-6">
                  <h2 className="section-title">Certifications</h2>
                  {certifications.map(cert => (
                    <div key={cert.id} className="mb-3" style={pbStyle(cert)}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-md font-bold"><span className="item-title">{cert.title}</span></h3>
                        <div className="text-sm font-semibold opacity-75">{cert.date}</div>
                      </div>
                      <div className="text-sm opacity-80">{cert.issuer}</div>
                    </div>
                  ))}
                </section>
              )}
              
              {renderCustomSections()}
            </div>
          );

        case 'creative':
          return (
            <div className="min-h-full flex" style={{...getTextureStyle()}}>
              <style>{`.section-title { font-size: 1.5rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.75rem; color: var(--r-accent); }`}</style>
              <div className="w-1/3 p-8 text-white" style={{backgroundColor: 'var(--r-accent)'}}>
                {photoUrl && <img src={photoUrl} className="w-32 h-32 object-cover mx-auto mb-6 border-4 border-white/20 shadow-lg" style={{borderRadius: design.photoShape === 'circle' ? '50%' : design.photoShape === 'rounded' ? '12px' : '0'}} />}
                <h1 className="text-3xl font-black mb-1 leading-tight text-center">{personal.fullName}</h1>
                <div className="text-lg font-medium opacity-90 mb-8 text-center">{personal.jobTitle}</div>
                
                <div className="flex flex-col gap-4 text-sm opacity-90 mb-8">
                  {personal.email && <div className="flex items-center gap-2"><span>@</span>{personal.email}</div>}
                  {personal.phone && <div className="flex items-center gap-2"><span>#</span>{personal.phone}</div>}
                  {personal.location && <div className="flex items-center gap-2"><span>⚲</span>{personal.location}</div>}
                  {personal.github && <div className="flex items-center gap-2"><span>&lt;/&gt;</span>{(personal.github || '').replace('github.com/', '')}</div>}
                  {personal.linkedin && <div className="flex items-center gap-2"><span>in</span>{(personal.linkedin || '').replace('linkedin.com/in/', '')}</div>}
                  {(personal.website || '') && <div className="flex items-center gap-2"><span>🔗</span>{(personal.website || '').replace('https://', '')}</div>}
                </div>

                {education.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold mb-3 border-b border-white/20 pb-1">Education</h3>
                    {education.map(edu => (
                      <div key={edu.id} className="mb-3" style={pbStyle(edu)}>
                        <h4 className="font-bold text-sm"><span className="item-title">{edu.degree}</span></h4>
                        <div className="text-xs opacity-80">{edu.school}</div>
                        <div className="text-xs font-semibold opacity-60 mt-1">{edu.dates}</div>
                      </div>
                    ))}
                  </div>
                )}

                {(skills || categorizedSkills.length > 0) && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold mb-3 border-b border-white/20 pb-1">Skills</h3>
                    <SkillsSection badgeClass="px-2 py-1 bg-white/20 rounded-md text-xs font-bold shadow-sm" listClass="text-sm opacity-90 leading-relaxed" />
                  </div>
                )}
                
                {certifications.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold mb-3 border-b border-white/20 pb-1">Certifications</h3>
                    {certifications.map(cert => (
                      <div key={cert.id} className="mb-3" style={pbStyle(cert)}>
                        <h4 className="font-bold text-sm"><span className="item-title">{cert.title}</span></h4>
                        <div className="text-xs opacity-80">{cert.issuer} • {cert.date}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="w-2/3 p-8 bg-white" style={{color: 'var(--r-text)'}}>
                {personal.summary && (
                  <section className="mb-8">
                    <h2 className="section-title">Profile</h2>
                    <div className="text-sm leading-relaxed">{renderText(personal.summary)}</div>
                  </section>
                )}
                
                {experience.length > 0 && (
                  <section className="mb-8">
                    <h2 className="section-title">Experience</h2>
                    <div className="flex flex-col gap-6">
                      {experience.map(exp => (
                        <div key={exp.id} className="relative pl-4 border-l-2" style={{borderColor: 'var(--r-accent)', ...pbStyle(exp)}}>
                          <div className="absolute w-3 h-3 rounded-full -left-[7px] top-1.5" style={{backgroundColor: 'var(--r-accent)'}}></div>
                          <h3 className="text-lg font-bold leading-tight"><span className="item-title">{exp.title}</span></h3>
                          <div className="text-sm font-bold opacity-75 mb-2">{exp.company} | {exp.startDate} - {exp.endDate}</div>
                          <div className="text-sm leading-relaxed">{renderText(exp.description)}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {projects.length > 0 && (
                  <section className="mb-8">
                    <h2 className="section-title">Projects</h2>
                    <div className="flex flex-col gap-6">
                      {projects.map(proj => (
                        <div key={proj.id} className="relative pl-4 border-l-2" style={{borderColor: 'var(--r-accent)', ...pbStyle(proj)}}>
                          <div className="absolute w-3 h-3 rounded-full -left-[7px] top-1.5" style={{backgroundColor: 'var(--r-accent)'}}></div>
                          <h3 className="text-lg font-bold leading-tight"><span className="item-title">{proj.name}</span></h3>
                          <div className="text-sm font-bold opacity-75 mb-2">{proj.date}</div>
                          {proj.link && <a href={proj.link} className="text-xs text-blue-500 hover:underline mb-2 block">{(proj.link || '').replace('https://', '')}</a>}
                          <div className="text-sm leading-relaxed">{renderText(proj.description)}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {renderCustomSections()}
              </div>
            </div>
          );

        case 'startup':
          return (
            <div className="bg-white min-h-full" style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
              <style>{`.section-title { font-size: 1.5rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1.5rem; opacity: 0.3; color: #000; }`}</style>
              <header className="mb-8 flex flex-col items-start border-l-4 pl-6" style={{ borderColor: 'var(--r-accent)' }}>
                {photoUrl && <img src={photoUrl} className="w-20 h-20 object-cover mb-4 rounded-xl" />}
                <h1 className="text-5xl font-black tracking-tighter" style={{ color: 'var(--r-text)' }}>{personal.fullName}</h1>
                <h2 className="text-2xl font-bold mt-1" style={{ color: 'var(--r-accent)' }}>{personal.jobTitle}</h2>
                <div className="flex flex-wrap gap-4 mt-4 text-sm font-medium opacity-80">
                  {personal.email && <span>{personal.email}</span>}
                  {personal.phone && <span>{personal.phone}</span>}
                  {personal.location && <span>{personal.location}</span>}
                  {personal.github && <span>{(personal.github || '').replace('github.com/', '')}</span>}
                  {personal.linkedin && <span>{(personal.linkedin || '').replace('linkedin.com/in/', '')}</span>}
                  {personal.website && <span>{(personal.website || '').replace('https://', '')}</span>}
                </div>
              </header>
              {personal.summary && (
                <section className="mb-8">
                  <div className="text-lg font-medium leading-relaxed">{renderText(personal.summary)}</div>
                </section>
              )}
              {experience.length > 0 && (
                <section className="mb-8">
                  <h2 className="section-title">Experience</h2>
                  {experience.map(exp => (
                    <div key={exp.id} className="mb-6 grid grid-cols-12 gap-4" style={pbStyle(exp)}>
                      <div className="col-span-3 text-sm font-bold opacity-60">{exp.startDate} -<br/>{exp.endDate}</div>
                      <div className="col-span-9">
                        <h3 className="text-xl font-bold"><span className="item-title">{exp.title}</span></h3>
                        <div className="text-md font-bold mb-2" style={{ color: 'var(--r-accent)' }}>{exp.company}</div>
                        <div className="text-sm leading-relaxed">{renderText(exp.description)}</div>
                      </div>
                    </div>
                  ))}
                </section>
              )}
              {projects.length > 0 && (
                <section className="mb-8">
                  <h2 className="section-title">Projects</h2>
                  {projects.map(proj => (
                    <div key={proj.id} className="mb-6 grid grid-cols-12 gap-4" style={pbStyle(proj)}>
                      <div className="col-span-3 text-sm font-bold opacity-60">{proj.date}</div>
                      <div className="col-span-9">
                        <h3 className="text-xl font-bold"><span className="item-title">{proj.name}</span></h3>
                        {proj.link && <a href={proj.link} className="text-sm text-blue-500 hover:underline mb-2 block">{(proj.link || '').replace('https://', '')}</a>}
                        <div className="text-sm leading-relaxed">{renderText(proj.description)}</div>
                      </div>
                    </div>
                  ))}
                </section>
              )}
              {education.length > 0 && (
                <section className="mb-8">
                  <h2 className="section-title">Education</h2>
                  {education.map(edu => (
                    <div key={edu.id} className="mb-4 grid grid-cols-12 gap-4" style={pbStyle(edu)}>
                      <div className="col-span-3 text-sm font-bold opacity-60">{edu.dates}</div>
                      <div className="col-span-9">
                        <h3 className="text-lg font-bold"><span className="item-title">{edu.degree}</span></h3>
                        <div className="text-sm opacity-80">{edu.school}</div>
                      </div>
                    </div>
                  ))}
                </section>
              )}
              {(skills || categorizedSkills.length > 0) && (
                <section className="mb-8">
                  <h2 className="section-title">Skills</h2>
                  <SkillsSection badgeClass="px-3 py-1.5 bg-gray-100 rounded-lg text-sm font-bold shadow-sm" listClass="text-sm font-medium" />
                </section>
              )}
              {certifications.length > 0 && (
                <section className="mb-8">
                  <h2 className="section-title">Certifications</h2>
                  {certifications.map(cert => (
                    <div key={cert.id} className="mb-4 grid grid-cols-12 gap-4" style={pbStyle(cert)}>
                      <div className="col-span-3 text-sm font-bold opacity-60">{cert.date}</div>
                      <div className="col-span-9">
                        <h3 className="text-lg font-bold"><span className="item-title">{cert.title}</span></h3>
                        <div className="text-sm opacity-80">{cert.issuer}</div>
                      </div>
                    </div>
                  ))}
                </section>
              )}
              {renderCustomSections()}
            </div>
          );

        case 'academic':
          return (
            <div className="bg-white min-h-full" style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
              <style>{`.section-title { font-size: 1.25rem; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #d1d5db; margin-bottom: 0.75rem; padding-bottom: 0.25rem; color: #1f2937; }`}</style>
              <header className={`mb-8 pb-4 border-b-2 border-gray-800 ${headerAlignClass}`}>
                {photoUrl && <img src={photoUrl} className={`w-28 h-28 object-cover mb-4 grayscale ${design.headerAlignment === 'center' ? 'mx-auto' : ''} ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-none'}`} />}
                <h1 className="text-4xl font-bold mb-1 tracking-tight text-gray-900">{personal.fullName}</h1>
                <div className="text-xl italic text-gray-700">{personal.jobTitle}</div>
                <div className={`flex flex-wrap gap-4 mt-2 text-sm text-gray-600 ${design.headerAlignment === 'center' ? 'justify-center' : design.headerAlignment === 'right' ? 'justify-end' : ''}`}>
                  {personal.email && <span>{personal.email}</span>}
                  {personal.phone && <span>{personal.phone}</span>}
                  {personal.location && <span>{personal.location}</span>}
                  {personal.github && <span>{(personal.github || '').replace('github.com/', '')}</span>}
                  {personal.linkedin && <span>{(personal.linkedin || '').replace('linkedin.com/in/', '')}</span>}
                  {personal.website && <span>{(personal.website || '').replace('https://', '')}</span>}
                </div>
              </header>
              <div className="grid grid-cols-3 gap-8">
                <div className="col-span-2 space-y-6">
                  {personal.summary && (
                    <section>
                      <h2 className="section-title">Abstract</h2>
                      <div className="text-sm leading-relaxed text-gray-700">{renderText(personal.summary)}</div>
                    </section>
                  )}
                  {experience.length > 0 && (
                    <section>
                      <h2 className="section-title">Experience</h2>
                      <div className="space-y-4">
                        {experience.map(exp => (
                          <div key={exp.id} style={pbStyle(exp)}>
                            <div className="flex justify-between items-baseline mb-1">
                              <h3 className="text-base font-bold text-gray-900"><span className="item-title">{exp.title}</span></h3>
                              <span className="text-xs text-gray-500 whitespace-nowrap ml-4">{exp.startDate} - {exp.endDate}</span>
                            </div>
                            <div className="text-sm font-medium text-gray-700 italic mb-2">{exp.company}</div>
                            <div className="text-sm text-gray-600 leading-relaxed">{renderText(exp.description)}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                  {projects.length > 0 && (
                    <section>
                      <h2 className="section-title">Publications & Projects</h2>
                      <div className="space-y-4">
                        {projects.map(proj => (
                          <div key={proj.id} style={pbStyle(proj)}>
                            <div className="flex justify-between items-baseline mb-1">
                              <h3 className="text-base font-bold text-gray-900"><span className="item-title">{proj.name}</span></h3>
                            </div>
                            {proj.link && <a href={proj.link} className="text-xs text-blue-600 hover:underline mb-2 block">{(proj.link || '').replace('https://', '')}</a>}
                            <div className="text-sm text-gray-600 leading-relaxed">{renderText(proj.description)}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                  {renderCustomSections()}
                </div>
                <div className="space-y-6 border-l border-gray-200 pl-6">
                  {(skills || categorizedSkills.length > 0) && (
                    <section>
                      <h2 className="section-title">Skills</h2>
                      <SkillsSection listClass="text-gray-700 space-y-1" />
                    </section>
                  )}
                  {education.length > 0 && (
                    <section>
                      <h2 className="section-title">Education</h2>
                      <div className="space-y-4">
                        {education.map(edu => (
                          <div key={edu.id}>
                            <h3 className="text-sm font-bold text-gray-900"><span className="item-title">{edu.degree}</span></h3>
                            <div className="text-sm text-gray-700 mb-1">{edu.school}</div>
                            <div className="text-xs text-gray-500">{edu.dates}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                  {certifications.length > 0 && (
                    <section>
                      <h2 className="section-title">Certifications</h2>
                      <div className="space-y-3">
                        {certifications.map(cert => (
                          <div key={cert.id}>
                            <h3 className="text-sm font-bold text-gray-900"><span className="item-title">{cert.title}</span></h3>
                            <div className="text-xs text-gray-500">{cert.issuer} {cert.date ? `• ${cert.date}` : ''}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </div>
          );

        case 'elegant':
          return (
            <div className="bg-white min-h-full tracking-wide" style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
              <style>{`.section-title { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3em; color: #9ca3af; text-align: center; margin-bottom: 1.5rem; position: relative; } .section-title::before, .section-title::after { content: ""; position: absolute; top: 50%; width: 40%; height: 1px; background-color: #e5e7eb; } .section-title::before { left: 0; } .section-title::after { right: 0; }`}</style>
              <header className="mb-12 flex flex-col items-center text-center">
                {photoUrl && <img src={photoUrl} className={`w-32 h-32 object-cover mb-6 ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-2xl shadow-sm'}`} />}
                <h1 className="text-5xl font-light mb-2 tracking-widest text-gray-800 uppercase">{personal.fullName}</h1>
                <div className="text-sm tracking-[0.2em] uppercase text-gray-400 mb-6">{personal.jobTitle}</div>
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-gray-500 uppercase tracking-wider">
                  {personal.email && <span>{personal.email}</span>}
                  {personal.phone && <span>{personal.phone}</span>}
                  {personal.location && <span>{personal.location}</span>}
                  {personal.github && <span>{(personal.github || '').replace('github.com/', '')}</span>}
                  {personal.linkedin && <span>{(personal.linkedin || '').replace('linkedin.com/in/', '')}</span>}
                  {personal.website && <span>{(personal.website || '').replace('https://', '')}</span>}
                </div>
              </header>
              <div className="max-w-4xl mx-auto space-y-12">
                {personal.summary && (
                  <section className="text-center">
                    <div className="text-sm leading-relaxed text-gray-600 max-w-2xl mx-auto">{renderText(personal.summary)}</div>
                  </section>
                )}
                {experience.length > 0 && (
                  <section>
                    <h2 className="section-title">Experience</h2>
                    <div className="space-y-8">
                      {experience.map(exp => (
                        <div key={exp.id} style={pbStyle(exp)} className="flex gap-8">
                          <div className="w-1/4 text-right pt-1 shrink-0">
                            <div className="text-xs font-semibold tracking-widest uppercase text-gray-500 mb-1">{exp.startDate} - {exp.endDate}</div>
                            <div className="text-xs text-gray-400 uppercase tracking-wider">{exp.company}</div>
                          </div>
                          <div className="w-3/4 text-left">
                            <h3 className="text-lg font-medium text-gray-800 mb-3"><span className="item-title">{exp.title}</span></h3>
                            <div className="text-sm text-gray-600 leading-relaxed font-light">{renderText(exp.description)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                
                {projects.length > 0 && (
                  <section>
                    <h2 className="section-title">Projects</h2>
                    <div className="space-y-8">
                      {projects.map(proj => (
                        <div key={proj.id} style={pbStyle(proj)} className="flex gap-8">
                          <div className="w-1/4 text-right pt-1 shrink-0">
                            <div className="text-xs font-semibold tracking-widest uppercase text-gray-500 mb-1">{proj.date}</div>
                            {proj.link && <a href={proj.link} className="text-xs text-blue-500 hover:underline block truncate">{(proj.link || '').replace('https://', '')}</a>}
                          </div>
                          <div className="w-3/4 text-left">
                            <h3 className="text-lg font-medium text-gray-800 mb-3"><span className="item-title">{proj.name}</span></h3>
                            <div className="text-sm text-gray-600 leading-relaxed font-light">{renderText(proj.description)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <div className="grid grid-cols-2 gap-12">
                  <div className="space-y-12">
                    {education.length > 0 && (
                      <section>
                        <h2 className="section-title">Education</h2>
                        <div className="space-y-6 text-center">
                          {education.map(edu => (
                            <div key={edu.id}>
                              <h3 className="text-sm font-medium text-gray-800 mb-1"><span className="item-title">{edu.degree}</span></h3>
                              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">{edu.school}</div>
                              <div className="text-xs text-gray-400">{edu.dates}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                    {certifications.length > 0 && (
                      <section>
                        <h2 className="section-title">Certifications</h2>
                        <div className="space-y-6 text-center">
                          {certifications.map(cert => (
                            <div key={cert.id}>
                              <h3 className="text-sm font-medium text-gray-800 mb-1"><span className="item-title">{cert.title}</span></h3>
                              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">{cert.issuer}</div>
                              <div className="text-xs text-gray-400">{cert.date}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                  <div className="space-y-12">
                    {(skills || categorizedSkills.length > 0) && (
                      <section>
                        <h2 className="section-title">Skills</h2>
                        <div className="text-center">
                          <SkillsSection listClass="text-gray-600 font-light text-sm" />
                        </div>
                      </section>
                    )}
                  </div>
                </div>
                {renderCustomSections()}
              </div>
            </div>
          );

        case 'corporate':
          return (
            <div className="bg-white min-h-full" style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
              <style>{`.section-title { font-size: 1.125rem; font-weight: bold; text-transform: uppercase; border-bottom: 2px solid var(--r-accent); padding-bottom: 0.25rem; margin-bottom: 0.75rem; color: var(--r-accent); }`}</style>
              <div className="border-t-8 mb-8" style={{ borderColor: 'var(--r-accent)' }}></div>
              <header className={`mb-8 flex gap-6 items-center ${headerAlignClass}`}>
                {photoUrl && <img src={photoUrl} className={`w-24 h-24 object-cover ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-lg shadow-sm'}`} />}
                <div className="flex-1">
                  <h1 className="text-4xl font-extrabold mb-1 text-gray-900 tracking-tight">{personal.fullName}</h1>
                  <div className="text-xl font-medium mb-3" style={{ color: 'var(--r-accent)' }}>{personal.jobTitle}</div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 font-medium">
                    {personal.email && <span className="flex items-center gap-1">✉ {personal.email}</span>}
                    {personal.phone && <span className="flex items-center gap-1">☎ {personal.phone}</span>}
                    {personal.location && <span className="flex items-center gap-1">⚲ {personal.location}</span>}
                    {personal.github && <span className="flex items-center gap-1">💻 {(personal.github || '').replace('github.com/', '')}</span>}
                    {personal.linkedin && <span className="flex items-center gap-1">👥 {(personal.linkedin || '').replace('linkedin.com/in/', '')}</span>}
                    {personal.website && <span className="flex items-center gap-1">🔗 {(personal.website || '').replace('https://', '')}</span>}
                  </div>
                </div>
              </header>
              <div className="space-y-6">
                {personal.summary && (
                  <section>
                    <h2 className="section-title">Professional Summary</h2>
                    <div className="text-sm leading-relaxed text-gray-700">{renderText(personal.summary)}</div>
                  </section>
                )}
                {experience.length > 0 && (
                  <section>
                    <h2 className="section-title">Professional Experience</h2>
                    <div className="space-y-5">
                      {experience.map(exp => (
                        <div key={exp.id} style={pbStyle(exp)}>
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="text-base font-bold text-gray-900"><span className="item-title">{exp.title}</span></h3>
                            <span className="text-sm font-semibold text-gray-600">{exp.startDate} - {exp.endDate}</span>
                          </div>
                          <div className="text-sm font-medium mb-2" style={{ color: 'var(--r-accent)' }}>{exp.company}</div>
                          <div className="text-sm text-gray-700 leading-relaxed">{renderText(exp.description)}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {projects.length > 0 && (
                  <section>
                    <h2 className="section-title">Projects & Initiatives</h2>
                    <div className="space-y-5">
                      {projects.map(proj => (
                        <div key={proj.id} style={pbStyle(proj)}>
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="text-base font-bold text-gray-900"><span className="item-title">{proj.name}</span></h3>
                            <span className="text-sm font-semibold text-gray-600">{proj.date}</span>
                          </div>
                          {proj.link && <a href={proj.link} className="text-xs text-blue-600 hover:underline mb-2 block">{(proj.link || '').replace('https://', '')}</a>}
                          <div className="text-sm text-gray-700 leading-relaxed">{renderText(proj.description)}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    {education.length > 0 && (
                      <section>
                        <h2 className="section-title">Education</h2>
                        <div className="space-y-4">
                          {education.map(edu => (
                            <div key={edu.id}>
                              <h3 className="text-sm font-bold text-gray-900"><span className="item-title">{edu.degree}</span></h3>
                              <div className="text-sm text-gray-700 font-medium">{edu.school}</div>
                              <div className="text-xs text-gray-500">{edu.dates}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                    {certifications.length > 0 && (
                      <section className="mt-6">
                        <h2 className="section-title">Certifications</h2>
                        <div className="space-y-4">
                          {certifications.map(cert => (
                            <div key={cert.id}>
                              <h3 className="text-sm font-bold text-gray-900"><span className="item-title">{cert.title}</span></h3>
                              <div className="text-sm text-gray-700 font-medium">{cert.issuer}</div>
                              <div className="text-xs text-gray-500">{cert.date}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                  <div>
                    {(skills || categorizedSkills.length > 0) && (
                      <section>
                        <h2 className="section-title">Core Competencies</h2>
                        <SkillsSection badgeClass="px-2 py-1 bg-gray-100 rounded text-xs font-semibold text-gray-700" listClass="text-sm text-gray-700" />
                      </section>
                    )}
                  </div>
                </div>
                {renderCustomSections()}
              </div>
            </div>
          );

        case 'bold':
          return (
            <div className="bg-white min-h-full" style={{ padding: 'var(--r-page-margin)', ...getTextureStyle() }}>
              <style dangerouslySetInnerHTML={{ __html: `.section-title { font-size: 1.5rem; font-weight: 900; margin-bottom: 1.25rem; color: #111827; display: flex; align-items: center; gap: 0.75rem; } .section-title::before { content: ''; display: inline-block; width: 2rem; height: 0.25rem; background-color: #111827; }` }} />
              <header className={`mb-10 p-8 text-white ${headerAlignClass}`} style={{ backgroundColor: 'var(--r-accent)', borderRadius: '1rem' }}>
                <div className="flex gap-6 items-center">
                  {photoUrl && <img src={photoUrl} className={`w-28 h-28 object-cover border-4 border-white ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-xl'}`} />}
                  <div>
                    <h1 className="text-5xl font-black mb-1 tracking-tight drop-shadow-sm">{personal.fullName}</h1>
                    <div className="text-xl font-bold opacity-90 drop-shadow-sm">{personal.jobTitle}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 mt-6 text-sm font-medium">
                  {personal.email && <span className="bg-black/20 px-3 py-1.5 rounded-full">{personal.email}</span>}
                  {personal.phone && <span className="bg-black/20 px-3 py-1.5 rounded-full">{personal.phone}</span>}
                  {personal.location && <span className="bg-black/20 px-3 py-1.5 rounded-full">{personal.location}</span>}
                  {personal.github && <span className="bg-black/20 px-3 py-1.5 rounded-full">{(personal.github || '').replace('github.com/', '')}</span>}
                  {personal.linkedin && <span className="bg-black/20 px-3 py-1.5 rounded-full">{(personal.linkedin || '').replace('linkedin.com/in/', '')}</span>}
                  {personal.website && <span className="bg-black/20 px-3 py-1.5 rounded-full">{(personal.website || '').replace('https://', '')}</span>}
                </div>
              </header>
              <div className="space-y-8">
                {personal.summary && (
                  <section className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                    <div className="text-sm leading-relaxed text-gray-800 font-medium">{renderText(personal.summary)}</div>
                  </section>
                )}
                <div className="grid grid-cols-3 gap-8">
                  <div className="col-span-2 space-y-8">
                    {experience.length > 0 && (
                      <section>
                        <h2 className="section-title">Experience</h2>
                        <div className="space-y-6">
                          {experience.map(exp => (
                            <div key={exp.id} style={pbStyle(exp)} className="relative pl-6 border-l-4 border-gray-200">
                              <div className="absolute w-3 h-3 bg-gray-900 rounded-full -left-[8px] top-1.5"></div>
                              <h3 className="text-lg font-black text-gray-900"><span className="item-title">{exp.title}</span></h3>
                              <div className="text-sm font-bold mb-3" style={{ color: 'var(--r-accent)' }}>{exp.company} <span className="text-gray-400 font-medium ml-2">{exp.startDate} - {exp.endDate}</span></div>
                              <div className="text-sm text-gray-700 leading-relaxed font-medium">{renderText(exp.description)}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                    {projects.length > 0 && (
                      <section>
                        <h2 className="section-title">Projects</h2>
                        <div className="space-y-6">
                          {projects.map(proj => (
                            <div key={proj.id} style={pbStyle(proj)} className="relative pl-6 border-l-4 border-gray-200">
                              <div className="absolute w-3 h-3 bg-gray-900 rounded-full -left-[8px] top-1.5"></div>
                              <h3 className="text-lg font-black text-gray-900"><span className="item-title">{proj.name}</span></h3>
                              <div className="text-sm font-bold mb-2 text-gray-400">{proj.date}</div>
                              {proj.link && <a href={proj.link} className="text-sm text-blue-600 hover:underline mb-2 block">{(proj.link || '').replace('https://', '')}</a>}
                              <div className="text-sm text-gray-700 leading-relaxed font-medium">{renderText(proj.description)}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                    {renderCustomSections()}
                  </div>
                  <div className="space-y-8">
                    {(skills || categorizedSkills.length > 0) && (
                      <section>
                        <h2 className="section-title">Skills</h2>
                        <SkillsSection badgeClass="px-3 py-1.5 bg-gray-100 rounded-lg text-xs font-bold text-gray-800 shadow-sm" listClass="text-sm font-medium text-gray-700" />
                      </section>
                    )}
                    {education.length > 0 && (
                      <section>
                        <h2 className="section-title">Education</h2>
                        <div className="space-y-5">
                          {education.map(edu => (
                            <div key={edu.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                              <h3 className="text-sm font-black text-gray-900"><span className="item-title">{edu.degree}</span></h3>
                              <div className="text-sm font-medium text-gray-700 mb-1">{edu.school}</div>
                              <div className="text-xs font-bold text-gray-400">{edu.dates}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                    {certifications.length > 0 && (
                      <section>
                        <h2 className="section-title">Certifications</h2>
                        <div className="space-y-5">
                          {certifications.map(cert => (
                            <div key={cert.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                              <h3 className="text-sm font-black text-gray-900"><span className="item-title">{cert.title}</span></h3>
                              <div className="text-sm font-medium text-gray-700 mb-1">{cert.issuer}</div>
                              <div className="text-xs font-bold text-gray-400">{cert.date}</div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );

        case 'hybrid':
          return (
            <div className="bg-white min-h-full flex flex-row" style={{ padding: '0', ...getTextureStyle() }}>
              <style>{`.section-title { font-size: 1.5rem; font-weight: 300; margin-bottom: 1.5rem; color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.5rem; }`}</style>
              <div className="w-1/3 text-white p-8 space-y-8" style={{ backgroundColor: 'var(--r-accent)' }}>
                <header className="mb-10 text-center">
                  {photoUrl && <img src={photoUrl} className={`w-32 h-32 object-cover mx-auto mb-6 border-4 border-white/20 ${design.photoShape === 'circle' ? 'rounded-full' : 'rounded-2xl'}`} />}
                  <h1 className="text-3xl font-bold mb-2 leading-tight">{personal.fullName}</h1>
                  <div className="text-sm font-medium text-white/80 uppercase tracking-wider">{personal.jobTitle}</div>
                </header>
                <div className="space-y-4 text-sm text-white/90">
                  {personal.email && <div className="flex items-center gap-3"><span className="opacity-50">✉</span> {personal.email}</div>}
                  {personal.phone && <div className="flex items-center gap-3"><span className="opacity-50">☎</span> {personal.phone}</div>}
                  {personal.location && <div className="flex items-center gap-3"><span className="opacity-50">⚲</span> {personal.location}</div>}
                  {personal.github && <div className="flex items-center gap-3"><span className="opacity-50">💻</span> {(personal.github || '').replace('github.com/', '')}</div>}
                  {personal.linkedin && <div className="flex items-center gap-3"><span className="opacity-50">👥</span> {(personal.linkedin || '').replace('linkedin.com/in/', '')}</div>}
                  {personal.website && <div className="flex items-center gap-3"><span className="opacity-50">🔗</span> {(personal.website || '').replace('https://', '')}</div>}
                </div>
                {(skills || categorizedSkills.length > 0) && (
                  <section className="pt-8 border-t border-white/20">
                    <h2 className="text-sm font-bold uppercase tracking-widest mb-4 text-white/50">Skills</h2>
                    <SkillsSection badgeClass="px-2 py-1 bg-white/10 rounded text-xs font-medium" listClass="text-sm text-white/90 space-y-1" />
                  </section>
                )}
                {education.length > 0 && (
                  <section className="pt-8 border-t border-white/20">
                    <h2 className="text-sm font-bold uppercase tracking-widest mb-4 text-white/50">Education</h2>
                    <div className="space-y-4">
                      {education.map(edu => (
                        <div key={edu.id}>
                          <h3 className="text-sm font-bold mb-1"><span className="item-title">{edu.degree}</span></h3>
                          <div className="text-sm text-white/80">{edu.school}</div>
                          <div className="text-xs text-white/60 mt-1">{edu.dates}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {certifications.length > 0 && (
                  <section className="pt-8 border-t border-white/20">
                    <h2 className="text-sm font-bold uppercase tracking-widest mb-4 text-white/50">Certifications</h2>
                    <div className="space-y-4">
                      {certifications.map(cert => (
                        <div key={cert.id}>
                          <h3 className="text-sm font-bold mb-1"><span className="item-title">{cert.title}</span></h3>
                          <div className="text-sm text-white/80">{cert.issuer}</div>
                          <div className="text-xs text-white/60 mt-1">{cert.date}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
              <div className="w-2/3 p-10 space-y-8 bg-gray-50/50" style={{ padding: 'var(--r-page-margin)' }}>
                {personal.summary && (
                  <section>
                    <h2 className="section-title">Profile</h2>
                    <div className="text-sm leading-relaxed text-gray-600">{renderText(personal.summary)}</div>
                  </section>
                )}
                {experience.length > 0 && (
                  <section>
                    <h2 className="section-title">Experience</h2>
                    <div className="space-y-6">
                      {experience.map(exp => (
                        <div key={exp.id} style={pbStyle(exp)} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                          <div className="flex justify-between items-baseline mb-2">
                            <h3 className="text-lg font-medium text-gray-900"><span className="item-title">{exp.title}</span></h3>
                            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">{exp.startDate} - {exp.endDate}</span>
                          </div>
                          <div className="text-sm font-medium mb-3" style={{ color: 'var(--r-accent)' }}>{exp.company}</div>
                          <div className="text-sm text-gray-600 leading-relaxed">{renderText(exp.description)}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {projects.length > 0 && (
                  <section>
                    <h2 className="section-title">Projects</h2>
                    <div className="space-y-6">
                      {projects.map(proj => (
                        <div key={proj.id} style={pbStyle(proj)} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                          <div className="flex justify-between items-baseline mb-2">
                            <h3 className="text-lg font-medium text-gray-900"><span className="item-title">{proj.name}</span></h3>
                            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">{proj.date}</span>
                          </div>
                          {proj.link && <a href={proj.link} className="text-xs text-blue-600 hover:underline mb-3 block">{(proj.link || '').replace('https://', '')}</a>}
                          <div className="text-sm text-gray-600 leading-relaxed">{renderText(proj.description)}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {renderCustomSections()}
              </div>
            </div>
          );
        default:
          return <div>Select a theme</div>;
      }
    };

  return (
    <main className="flex-1 flex justify-center items-start p-8 overflow-y-auto relative preview-panel bg-gray-100">
      <div className="absolute top-8 right-8 z-30 no-print flex gap-2">
        <button className="btn btn-primary shadow-lg" onClick={() => window.print()}>
          <Download size={18} /> Export PDF
        </button>
      </div>
      <div className="resume-paper bg-white shadow-2xl transition-all duration-300 origin-top overflow-hidden" style={resumeStyle}>
<style>{" .section-title { font-size: var(--r-section-title-size) !important; color: var(--r-section-title-color) !important; border-color: var(--r-section-title-color) !important; } .item-title { font-size: var(--r-item-title-size) !important; color: var(--r-item-title-color) !important; } "} </style>

        <TemplateRenderer />
      </div>
    </main>
  );
}



