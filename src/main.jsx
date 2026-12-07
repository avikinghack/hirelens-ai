import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "./style.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const demoResume = `AVINASH SOURAV
B.Tech Computer Science and Engineering — AI & Machine Learning
Email: avinash@example.com | GitHub: github.com/avikinghack

PROFILE
Computer Science student interested in building practical software products and AI-powered applications. Comfortable working with frontend development, Python and database-backed applications.

TECHNICAL SKILLS
Languages: Python, JavaScript, C++
Frontend: React, HTML, CSS
Backend: Flask, Node.js (basic)
Database: MySQL, Firebase, SQLite
Tools: Git, GitHub, VS Code

PROJECTS
MarkMe — Smart Attendance Management
• Built an attendance management prototype using Flutter and Firebase.
• Implemented class creation, student registration and attendance history.
• Explored face-recognition based attendance workflows.

AI Learning Content Generator
• Planned a web application that generates personalized learning material.
• Proposed React, Flask, Gemini API and SQLite as the technology stack.

EDUCATION
B.Tech CSE (AI & ML) — Expected graduation 2029
`;

function Icon({ name }) {
  const paths = {
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></>,
    upload: <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
    refresh: <><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function App() {
  const [role, setRole] = useState("Frontend Developer");
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("overview");
  const [dragging, setDragging] = useState(false);

  const scoreLabel = useMemo(() => {
    if (!result) return "";
    if (result.matchScore >= 80) return "Strong match";
    if (result.matchScore >= 60) return "Good foundation";
    if (result.matchScore >= 40) return "Room to grow";
    return "Needs tailoring";
  }, [result]);

  async function readFile(selected) {
    setError("");
    setResult(null);
    if (!selected) return;
    if (!["application/pdf", "text/plain"].includes(selected.type) && !selected.name.toLowerCase().endsWith(".txt")) {
      setError("Please upload a PDF or TXT resume.");
      return;
    }
    if (selected.size > 8 * 1024 * 1024) {
      setError("File is too large. Maximum size is 8 MB.");
      return;
    }
    try {
      let text = "";
      if (selected.type === "application/pdf" || selected.name.toLowerCase().endsWith(".pdf")) {
        const buffer = await selected.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
        const pages = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          pages.push(content.items.map(item => item.str).join(" "));
        }
        text = pages.join("\n");
      } else {
        text = await selected.text();
      }
      if (text.trim().length < 80) throw new Error("We couldn't extract enough text. If this is a scanned PDF, try a text-based PDF or TXT file.");
      setFile(selected);
      setResumeText(text.slice(0, 45000));
    } catch (e) {
      setFile(null);
      setResumeText("");
      setError(e.message || "Unable to read this file.");
    }
  }

  async function analyze() {
    if (!resumeText || !role.trim()) return;
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, targetRole: role })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Analysis failed.");
      setResult(data.result);
      setTab("overview");
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setError(e.message || "Unable to analyze resume.");
    } finally { setBusy(false); }
  }

  function loadDemo() {
    setFile({ name: "avinash-sourav-demo-resume.txt" });
    setResumeText(demoResume);
    setRole("AI / ML Intern");
    setResult(null);
    setError("");
  }

  function downloadReport() {
    if (!result) return;
    const content = [
      "HIRELENS AI — RESUME ANALYSIS",
      `Target role: ${role}`,
      `Match score: ${result.matchScore}/100 (${scoreLabel})`,
      "", "SUMMARY", result.summary,
      "", "STRENGTHS", ...(result.strengths || []).map(x => `• ${x}`),
      "", "MATCHED SKILLS", ...(result.matchedSkills || []).map(x => `• ${x}`),
      "", "SKILL GAPS", ...(result.missingSkills || []).map(x => `• ${x.skill} (${x.importance}) — ${x.reason}`),
      "", "IMPROVEMENTS", ...(result.improvements || []).map(x => `• ${x.title} (${x.priority}) — ${x.detail}`),
      "", "INTERVIEW QUESTIONS", ...(result.interviewQuestions || []).map(x => `• ${x}`),
      "", "ATS TIPS", ...(result.atsTips || []).map(x => `• ${x}`),
      "", "Generated by HireLens AI. AI feedback should be reviewed by a human."
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "hirelens-resume-report.txt"; a.click();
    URL.revokeObjectURL(url);
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Icon name="spark"/></span><span>hirelens<span className="brand-ai">.ai</span></span></a>
      <div className="topbar-right"><span className="api-pill"><i/> Gemini powered</span><a className="top-link" href="#how">How it works <Icon name="arrow"/></a></div>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line"/> CAREER INTELLIGENCE, REIMAGINED</div>
        <h1>Your next role starts<br/><span>with a clearer picture.</span></h1>
        <p className="hero-copy">Get an honest, AI-powered read on how your resume aligns with the job you want — and what to do next.</p>
        <div className="hero-proof"><span><Icon name="check"/> Evidence-based feedback</span><span><Icon name="check"/> Actionable skill gaps</span><span><Icon name="check"/> Built for your next move</span></div>
      </section>

      <section className="workspace">
        <div className="section-heading"><div><div className="step-label">01 / YOUR PROFILE</div><h2>Let's get you job-ready.</h2></div><span className="secure-note"> <span className="lock">▣</span> Your resume is processed for this analysis</span></div>
        <div className="input-grid">
          <div className="upload-panel">
            <div className="panel-top"><div><span className="panel-icon"><Icon name="file"/></span><div><h3>Your resume</h3><p>Give us the latest version of your story.</p></div></div><span className="format-tag">PDF / TXT · 8 MB MAX</span></div>
            <label className={`dropzone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
              onDragOver={e => {e.preventDefault(); setDragging(true);}}
              onDragLeave={() => setDragging(false)}
              onDrop={e => {e.preventDefault();setDragging(false);readFile(e.dataTransfer.files[0]);}}>
              <input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={e => readFile(e.target.files[0])}/>
              <span className="upload-icon"><Icon name="upload"/></span>
              {file ? <><strong>{file.name}</strong><small>{Math.round((file.size || resumeText.length)/1024)} KB · Ready to analyze</small></> : <><strong>Drop your resume here</strong><small>or <em>browse files</em> from your device</small></>}
            </label>
            <button className="demo-link" onClick={loadDemo}>Try with a sample resume <Icon name="arrow"/></button>
          </div>

          <div className="role-panel">
            <div className="panel-top"><div><span className="panel-icon role-icon"><Icon name="spark"/></span><div><h3>Your target role</h3><p>Where do you want your career to go?</p></div></div></div>
            <label className="field-label" htmlFor="role">JOB TITLE / ROLE</label>
            <input id="role" className="role-input" value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Product Designer"/>
            <div className="role-hint"><span className="hint-dot"/> Be specific for more relevant recommendations.</div>
            <div className="role-examples"><span>Popular:</span>{["Frontend Developer","Data Analyst","AI / ML Intern"].map(x => <button key={x} onClick={() => setRole(x)}>{x}</button>)}</div>
          </div>
        </div>
        {error && <div className="error-box" role="alert">{error}</div>}
        <div className="analyze-row"><div className="privacy-copy"><span className="privacy-check"><Icon name="check"/></span><span>No account needed. Your resume isn't stored by this app.</span></div><button className="analyze-btn" onClick={analyze} disabled={!resumeText || !role.trim() || busy}>{busy ? <><span className="spinner"/> Reading your potential...</> : <>Analyze my resume <Icon name="arrow"/></>}</button></div>
      </section>

      {result && <section id="results" className="results-section">
        <div className="results-heading"><div><div className="step-label">02 / YOUR CAREER SNAPSHOT</div><h2>Here's where you stand.</h2><p>Analysis for <strong>{role}</strong> · Generated by Gemini</p></div><button className="download-btn" onClick={downloadReport}>↓ <span>Download report</span></button></div>
        <div className="score-layout">
          <div className="score-card">
            <div className="score-top"><span>ROLE MATCH SCORE</span><span className="live-dot">● LIVE ANALYSIS</span></div>
            <div className="score-main"><div className="score-ring" style={{"--score":`${result.matchScore}%`}}><div><strong>{result.matchScore}</strong><small>/ 100</small></div></div><div><h3>{scoreLabel}</h3><p>{result.summary}</p></div></div>
            <div className="score-foot"><span>Based on skills, experience & role relevance</span><span>AI estimate</span></div>
          </div>
          <div className="mini-stat"><span className="stat-icon green"><Icon name="check"/></span><strong>{result.matchedSkills?.length || 0}</strong><span>Matched skills</span><small>Already in your toolkit</small></div>
          <div className="mini-stat"><span className="stat-icon amber">↗</span><strong>{result.missingSkills?.length || 0}</strong><span>Skill gaps</span><small>Areas to strengthen</small></div>
        </div>
        <div className="tabs">{[["overview","Overview"],["skills","Skill analysis"],["improve","Action plan"],["interview","Interview prep"]].map(([id,label]) => <button key={id} className={tab===id?"active":""} onClick={() => setTab(id)}>{label}</button>)}</div>
        <div className="result-content">
          {tab==="overview" && <div className="two-col">
            <article className="result-card"><div className="card-heading"><span className="card-icon green"><Icon name="check"/></span><div><h3>What's working</h3><p>Strengths your resume already demonstrates</p></div></div><ul className="clean-list">{(result.strengths||[]).map((x,i)=><li key={i}><span className="bullet green-bullet"/> {x}</li>)}</ul></article>
            <article className="result-card"><div className="card-heading"><span className="card-icon purple"><Icon name="spark"/></span><div><h3>Quick wins</h3><p>High-impact changes to make first</p></div></div><ul className="clean-list">{(result.improvements||[]).slice(0,3).map((x,i)=><li key={i}><span className="bullet purple-bullet"/><span><strong>{x.title}</strong><br/>{x.detail}</span></li>)}</ul></article>
          </div>}
          {tab==="skills" && <div className="two-col">
            <article className="result-card"><div className="card-heading"><span className="card-icon green"><Icon name="check"/></span><div><h3>Skills you can show</h3><p>Found in your resume</p></div></div><div className="chips">{(result.matchedSkills||[]).map((x,i)=><span className="skill-chip matched" key={i}>{x}</span>)}</div></article>
            <article className="result-card"><div className="card-heading"><span className="card-icon amber">↗</span><div><h3>Skills to build</h3><p>Potential gaps for this role</p></div></div><div className="gap-list">{(result.missingSkills||[]).map((x,i)=><div className="gap-item" key={i}><div><strong>{x.skill}</strong><p>{x.reason}</p></div><span className={`priority ${String(x.importance).toLowerCase()}`}>{x.importance}</span></div>)}</div></article>
          </div>}
          {tab==="improve" && <div className="result-card"><div className="card-heading"><span className="card-icon purple"><Icon name="spark"/></span><div><h3>Your action plan</h3><p>Specific steps to make your application stronger</p></div></div><div className="action-list">{(result.improvements||[]).map((x,i)=><div className="action-item" key={i}><span className="action-number">{String(i+1).padStart(2,"0")}</span><div><div className="action-title">{x.title}<span className={`priority ${String(x.priority).toLowerCase()}`}>{x.priority}</span></div><p>{x.detail}</p></div></div>)}</div><div className="ats-block"><h4>ATS-friendly checklist</h4>{(result.atsTips||[]).map((x,i)=><p key={i}><span>✓</span> {x}</p>)}</div></div>}
          {tab==="interview" && <div className="result-card"><div className="card-heading"><span className="card-icon purple">✳</span><div><h3>Questions worth practicing</h3><p>Generated around the role and your resume</p></div></div><ol className="question-list">{(result.interviewQuestions||[]).map((x,i)=><li key={i}><span>{String(i+1).padStart(2,"0")}</span>{x}</li>)}</ol></div>}
        </div>
        <p className="disclaimer">HireLens AI provides guidance, not a hiring decision. Review suggestions for accuracy before updating your resume.</p>
      </section>}

      <section id="how" className="how-section"><div className="step-label">SIMPLE BY DESIGN</div><h2>Three steps. A smarter next move.</h2><div className="how-grid"><div><span>01</span><h3>Share your story</h3><p>Upload a text-based PDF or TXT resume. Your file is read in your browser.</p></div><div><span>02</span><h3>Set your direction</h3><p>Tell us the role you're targeting so the analysis has a clear focus.</p></div><div><span>03</span><h3>See the opportunity</h3><p>Gemini turns your resume into a role match, skill gaps and practical next steps.</p></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Icon name="spark"/></span><span>hirelens<span className="brand-ai">.ai</span></span></a><span>Made to make your next move clearer.</span><span>Powered by Google Gemini</span></footer>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);