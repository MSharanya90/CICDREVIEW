// AllCourses.jsx (patched)
// Injects CSS via useEffect to avoid React forwarding invalid attributes to DOM.

import React, { useState, useMemo, useEffect } from 'react';

// CSS string (unchanged theme; injected into head)
const css = `
:root{ --primary-color:#a3d9a5; --primary-dark:#3d7d40; --light-yellow:#fff7a5; --bg-light:#fbffe9; --card-bg:#ffffff; --muted-green:#cfe8cf; --gradient-start:#d3f0d7; --gradient-end:#fff8b8; --gradient:linear-gradient(135deg,var(--gradient-start),var(--gradient-end)); --text-dark:#2c3e2e; --text-light:#ffffff; --shadow:0 5px 15px rgba(34,88,57,0.06); --hover-shadow:0 10px 30px rgba(34,88,57,0.09); --border-radius:12px; --spacing-sm:16px; --spacing-md:24px; --spacing-lg:32px; }
*{box-sizing:border-box} body, #root{height:100%}
.allcourses-root{font-family:Inter, Poppins, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; background:linear-gradient(180deg,var(--bg-light),#ffffff 40%); color:var(--text-dark); padding:24px}
.header-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}
.title{font-size:1.4rem;font-weight:800;color:var(--primary-dark)}
.controls{display:flex;gap:12px;align-items:center}
.search-input{display:flex;align-items:center;background:var(--card-bg);border-radius:10px;padding:8px 12px;box-shadow:0 4px 12px rgba(33,52,34,0.03);min-width:260px}
.search-input input{border:none;outline:none;padding:8px;font-size:0.95rem;color:var(--primary-dark);background:transparent}
.filter-select{background:var(--card-bg);border-radius:10px;padding:8px 12px;border:1px solid rgba(61,125,64,0.06)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px;margin-top:18px}
.course-card{background:var(--card-bg);border-radius:12px;overflow:hidden;box-shadow:0 8px 24px rgba(34,88,57,0.04);transition:transform .22s ease,box-shadow .22s ease;border:1px solid rgba(61,125,64,0.03);display:flex;flex-direction:column}
.course-media{height:150px;overflow:hidden;background:linear-gradient(90deg, rgba(163,217,165,0.08), rgba(255,247,165,0.04));display:flex;align-items:center;justify-content:center}
.course-media img{width:100%;height:100%;object-fit:cover;transition:transform .6s ease}
.course-card:hover .course-media img{transform:scale(1.05)}
.course-body{padding:14px;display:flex;flex-direction:column;gap:8px;flex:1}
.course-title{font-weight:700;color:var(--primary-dark);margin:0}
.course-desc{color:#6b6f66;font-size:0.95rem;margin:0}
.course-meta{display:flex;justify-content:space-between;align-items:center;margin-top:auto}
.badge{padding:6px 10px;border-radius:10px;background:linear-gradient(90deg,var(--gradient-start),var(--gradient-end));font-weight:700;color:var(--primary-dark);font-size:0.85rem}
.cta{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;border:none;background:linear-gradient(90deg,var(--gradient-start),var(--gradient-end));color:var(--primary-dark);cursor:pointer;font-weight:700}
.cta.secondary{background:transparent;border:1px solid rgba(61,125,64,0.12)}
.categories{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.category-chip{padding:6px 10px;border-radius:999px;background:linear-gradient(90deg, rgba(163,217,165,0.12), rgba(255,247,165,0.06));color:var(--primary-dark);font-weight:600;font-size:0.85rem;cursor:pointer}
.category-chip.selected{box-shadow:0 6px 18px rgba(61,125,64,0.06);transform:translateY(-3px)}
.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;z-index:1200}
.modal{background:var(--card-bg);padding:20px;border-radius:12px;width:90%;max-width:880px;max-height:85vh;overflow:auto;box-shadow:0 18px 48px rgba(33,52,34,0.12)}
.modal-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.modal-title{font-weight:800;color:var(--primary-dark)}
.close-btn{background:none;border:none;font-size:20px;cursor:pointer;color:#666}
.enroll-success{background:linear-gradient(90deg, rgba(163,217,165,0.15), rgba(255,247,165,0.08));padding:10px;border-radius:8px;border:1px solid rgba(61,125,64,0.04);color:var(--primary-dark);font-weight:700}
.empty-state{padding:40px;border-radius:12px;background:linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0.5));text-align:center;color:#777}
@media (max-width:720px){ .header-row{flex-direction:column;align-items:stretch;gap:10px} .search-input{min-width:100%} .dashboard-grid{grid-template-columns:1fr} }
`;

// Mock data (same as before)
const initialCourses = [
  { id: 1, title: 'React for Beginners', category: 'programming', desc: 'Start building interactive UIs with React.', image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=60', featured: true, enrolled: false, progress: 0.28 },
  { id: 2, title: 'UI/UX Essentials', category: 'design', desc: 'Design beautiful interfaces and experiences.', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=60', featured: false, enrolled: true, progress: 0.6 },
  { id: 3, title: 'Digital Marketing 101', category: 'marketing', desc: 'Grow audiences with modern marketing techniques.', image: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&w=1200&q=60', featured: false, enrolled: false, progress: 0 },
  { id: 4, title: 'Business Analytics', category: 'business', desc: 'Data-driven decision making for managers.', image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200&q=60', featured: true, enrolled: false, progress: 0.12 },
  { id: 5, title: 'Spanish for Beginners', category: 'language', desc: 'Start speaking Spanish with confidence.', image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=60', featured: false, enrolled: false, progress: 0 }
];

export default function AllCourses() {
  const [courses, setCourses] = useState(initialCourses);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [selected, setSelected] = useState(null);

  const categories = useMemo(() => ['all', 'programming', 'design', 'business', 'marketing', 'language'], []);

  const filtered = useMemo(() => {
    return courses.filter(c => {
      const matchesQuery = (c.title + ' ' + c.desc).toLowerCase().includes(query.toLowerCase());
      const matchesCat = category === 'all' ? true : c.category === category;
      const matchesFeatured = onlyFeatured ? c.featured === true : true;
      return matchesQuery && matchesCat && matchesFeatured;
    });
  }, [courses, query, category, onlyFeatured]);

  // inject CSS into head to avoid rendering <style> in the component tree
  useEffect(() => {
    const tag = document.createElement('style');
    tag.setAttribute('data-allcourses-styles', 'true');
    tag.textContent = css;
    document.head.appendChild(tag);
    return () => {
      if (tag.parentNode) tag.parentNode.removeChild(tag);
    };
  }, []);

  function openCourse(course){ setSelected(course); }
  function closeModal(){ setSelected(null); }

  function enroll(courseId){
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, enrolled: true, progress: Math.max(c.progress, 0.02) } : c));
  }

  function toggleFeaturedOnly(){ setOnlyFeatured(v => !v); }

  return (
    <div className="allcourses-root">
      <div className="container">
        <div className="header-row">
          <div className="title">All Courses</div>

          <div className="controls">
            <div className="search-input" title="Search courses">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{marginRight:8}}>
                <path d="M21 21l-4.35-4.35" stroke="#6b6f66" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="11" cy="11" r="6" stroke="#6b6f66" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input
                placeholder="Search courses, topics..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>

            <select className="filter-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="all">All categories</option>
              <option value="programming">Programming</option>
              <option value="design">Design</option>
              <option value="business">Business</option>
              <option value="marketing">Marketing</option>
              <option value="language">Language</option>
            </select>

            <button className="btn ghost" onClick={toggleFeaturedOnly} title="Toggle featured">
              {onlyFeatured ? 'Showing: Featured' : 'Show Featured'}
            </button>
          </div>
        </div>

        <div className="categories" aria-hidden={false}>
          {categories.map(cat => (
            <div
              key={cat}
              role="button"
              tabIndex={0}
              onClick={() => setCategory(cat)}
              className={`category-chip ${category === cat ? 'selected' : ''}`}
            >
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </div>
          ))}
        </div>

        <div className="grid">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div style={{fontSize:20,fontWeight:700,marginBottom:8}}>No courses match</div>
              <div style={{color:'#777'}}>Try clearing filters or searching a different term.</div>
            </div>
          ) : filtered.map(course => (
            <article className="course-card" key={course.id}>
              <div className="course-media">
                <img src={course.image} alt={course.title} />
              </div>

              <div className="course-body">
                <h3 className="course-title">{course.title}</h3>
                <p className="course-desc">{course.desc}</p>

                <div className="course-meta">
                  <div style={{display:'flex',flexDirection:'column'}}>
                    <div style={{fontSize:12,color:'#888'}}>Category</div>
                    <div style={{fontWeight:700,color:'var(--primary-dark)'}}>{course.category}</div>
                  </div>

                  <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end'}}>
                    <div className="badge">{course.featured ? 'Featured' : 'Course'}</div>
                    <div style={{height:8,width:120,background:'#f1f3f0',borderRadius:999,overflow:'hidden',marginTop:8}}>
                      <div style={{height:'100%',width:`${Math.round((course.progress||0)*100)}%`,background:'linear-gradient(90deg,var(--gradient-start),var(--gradient-end))'}} />
                    </div>
                    <div style={{fontSize:12,color:'#888',marginTop:6}}>{Math.round((course.progress||0)*100)}% complete</div>
                  </div>
                </div>

                <div style={{display:'flex',gap:10,marginTop:12}}>
                  <button className="cta" onClick={() => openCourse(course)}>View</button>
                  {course.enrolled ? (
                    <button className="cta secondary" onClick={() => alert('Continue course: ' + course.title)}>Continue</button>
                  ) : (
                    <button className="cta" onClick={() => enroll(course.id)}>Enroll</button>
                  )}
                </div>

              </div>
            </article>
          ))}
        </div>

      </div>

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{selected.title}</div>
              <button className="close-btn" onClick={closeModal} aria-label="close">×</button>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:18}}>
              <div>
                <div style={{height:200,overflow:'hidden',borderRadius:8,marginBottom:12}}>
                  <img src={selected.image} alt={selected.title} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                </div>
                <p style={{color:'#555',lineHeight:1.6}}>{selected.desc}</p>

                <div style={{marginTop:12}}>
                  <h4 style={{margin:0,marginBottom:8,color:'var(--primary-dark)'}}>What you'll learn</h4>
                  <ul style={{marginTop:8,lineHeight:1.6}}>
                    <li>Core fundamentals and hands-on labs</li>
                    <li>Project-based assignments</li>
                    <li>Certificate on completion</li>
                  </ul>
                </div>

              </div>

              <aside style={{background:'#fbfff8',padding:12,borderRadius:8}}>
                <div style={{marginBottom:12}} className="enroll-success">{selected.enrolled ? 'You are enrolled' : 'Not enrolled'}</div>
                <div style={{display:'flex',gap:10,flexDirection:'column'}}>
                  <button className="cta" onClick={() => { enroll(selected.id); alert('Enrolled ✔'); }}>Enroll now</button>
                  <button className="cta secondary" onClick={() => alert('Preview modules')}>Preview modules</button>
                  <div style={{marginTop:12}}>
                    <div style={{fontSize:12,color:'#888'}}>Course length</div>
                    <div style={{fontWeight:700}}>6 weeks • 18 lessons</div>
                  </div>
                </div>
              </aside>
            </div>

            <div style={{marginTop:14,display:'flex',justifyContent:'flex-end'}}>
              <button className="btn ghost" onClick={closeModal}>Close</button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
