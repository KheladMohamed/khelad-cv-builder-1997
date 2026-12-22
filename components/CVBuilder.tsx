"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bot, BriefcaseBusiness, Check, ChevronLeft, CircleHelp, Download, FileCheck2, FileText, GraduationCap, Languages, LayoutDashboard, Moon, Plus, Save, Sparkles, Sun, Trash2, Upload, WandSparkles } from "lucide-react";
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import { CVData, Education, Experience, emptyCV, Language } from "@/lib/types";

type Step = "personal" | "summary" | "experience" | "education" | "skills" | "review";
const uid = () => Math.random().toString(36).slice(2, 10);
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const translations = {
  ar: {
    brand:"Khelad Matter", sub:"منشئ السيرة الذاتية الذكي", dashboard:"مساحة العمل", create:"إنشاء سيرة ذاتية", saved:"مسودتك الحالية",
    welcome:"خلّي خبرتك تتكلم عنك.", welcomeSub:"أنشئ سيرة ذاتية احترافية ومتوافقة مع أنظمة ATS بخطوات بسيطة.",
    personal:"البيانات الشخصية", summary:"الملخص المهني", experience:"الخبرات العملية", education:"التعليم", skills:"المهارات والإضافات", review:"المراجعة والتصدير",
    name:"الاسم بالكامل", title:"المسمى الوظيفي المستهدف", email:"البريد الإلكتروني", phone:"رقم الهاتف", location:"الموقع", linkedin:"LinkedIn", website:"الموقع الشخصي",
    summaryHint:"اكتب نبذة مختصرة عن خبرتك وأبرز نقاط قوتك وأهدافك المهنية...", add:"إضافة", role:"المسمى الوظيفي", company:"الشركة", start:"من", end:"إلى", description:"المهام والإنجازات",
    degree:"المؤهل الدراسي", school:"الجامعة / المؤسسة", year:"سنة التخرج", details:"تفاصيل إضافية", skillsHint:"افصل المهارات بفاصلة، مثال: Python, C, AUTOSAR",
    certs:"الشهادات والدورات", projects:"المشاريع", back:"السابق", next:"التالي", ai:"مساعد السيرة الذاتية بالذكاء الاصطناعي", aiDesc:"حسّن الصياغة واللغة دون إضافة أي معلومات غير حقيقية.",
    aiInput:"النص المراد تحسينه", improve:"اقترح تحسينات", ats:"فحص توافق ATS", atsDesc:"تحليل إرشادي لبنية السيرة الذاتية واكتمالها. النتيجة ليست ضماناً لاجتياز أي نظام توظيف.",
    analyze:"حلّل السيرة الذاتية", export:"تصدير السيرة الذاتية", pdf:"طباعة / حفظ PDF", docx:"تحميل Word", language:"اللغة", arabic:"العربية", english:"English",
    savedMsg:"تم الحفظ تلقائياً على هذا الجهاز", preview:"معاينة مباشرة", noExp:"لم تتم إضافة خبرات بعد", noEdu:"لم تتم إضافة تعليم بعد", empty:"أضف بياناتك لعرض المعاينة.",
    score:"مؤشر الجاهزية", issues:"نقاط تحتاج مراجعة", good:"نقاط جيدة", job:"وصف الوظيفة (اختياري)", result:"اقتراحات المساعد", copy:"نسخ الاقتراح", clear:"مسح", theme:"تغيير المظهر",
    upload:"ارفع CV موجود", uploadHint:"PDF أو DOCX — استخرج بياناته ثم راجعها قبل اعتمادها", parse:"استخراج البيانات", parsing:"جارٍ قراءة الملف...", fileError:"تعذر قراءة الملف. جرّب ملف PDF نصي أو DOCX.",
    importSuccess:"تم استخراج النص. راجعه وانسخه إلى الحقول المناسبة؛ الاستخراج الآلي قد يحتاج تصحيحاً.", privacy:"تتم معالجة ملفك داخل المتصفح للاستخراج. لا ترفع ملفات تحتوي بيانات لا ترغب في مشاركتها.",
    required:"أدخل اسمك والمسمى الوظيفي على الأقل.", done:"جاهز للمراجعة", edit:"عدّل بياناتك", printNote:"سيتم فتح نافذة الطباعة؛ اختر Save as PDF لحفظ الملف."
  },
  en: {
    brand:"Khelad Matter", sub:"AI-powered CV builder", dashboard:"Workspace", create:"Create CV", saved:"Your current draft",
    welcome:"Make your experience speak for you.", welcomeSub:"Build a professional, ATS-aware CV in a few guided steps.",
    personal:"Personal information", summary:"Professional summary", experience:"Work experience", education:"Education", skills:"Skills & extras", review:"Review & export",
    name:"Full name", title:"Target job title", email:"Email", phone:"Phone", location:"Location", linkedin:"LinkedIn", website:"Website",
    summaryHint:"Write a concise overview of your experience, strengths, and career goals...", add:"Add", role:"Job title", company:"Company", start:"From", end:"To", description:"Responsibilities and achievements",
    degree:"Degree", school:"University / institution", year:"Graduation year", details:"Additional details", skillsHint:"Separate skills with commas, e.g. Python, C, AUTOSAR",
    certs:"Certifications", projects:"Projects", back:"Back", next:"Continue", ai:"AI CV Assistant", aiDesc:"Improve wording and language without adding unsupported information.",
    aiInput:"Text to improve", improve:"Suggest improvements", ats:"ATS compatibility check", atsDesc:"An advisory review of structure and completeness, not a guarantee of passing any hiring system.",
    analyze:"Analyze CV", export:"Export CV", pdf:"Print / Save PDF", docx:"Download Word", language:"Language", arabic:"العربية", english:"English",
    savedMsg:"Automatically saved on this device", preview:"Live preview", noExp:"No experience added yet", noEdu:"No education added yet", empty:"Add your details to see the preview.",
    score:"Readiness indicator", issues:"Review items", good:"Strengths", job:"Job description (optional)", result:"Assistant suggestions", copy:"Copy suggestion", clear:"Clear", theme:"Toggle theme",
    upload:"Upload existing CV", uploadHint:"PDF or DOCX — extract the text, then review it before importing", parse:"Extract text", parsing:"Reading file...", fileError:"Could not read this file. Try a text-based PDF or DOCX.",
    importSuccess:"Text extracted. Review it and map it into the fields; automated extraction may need corrections.", privacy:"Text extraction runs in your browser. Avoid uploading files containing information you do not wish to share.",
    required:"Enter at least your name and target job title.", done:"Ready to review", edit:"Edit your details", printNote:"The print dialog will open; choose Save as PDF to save your CV."
  }
};
const steps: Step[] = ["personal","summary","experience","education","skills","review"];

export default function CVBuilder() {
  const [lang, setLang] = useState<Language>("ar");
  const [dark, setDark] = useState(false);
  const [step, setStep] = useState<Step>("personal");
  const [cv, setCV] = useState<CVData>(emptyCV);
  const [aiText, setAiText] = useState("");
  const [job, setJob] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [ats, setAts] = useState<{score:number; strengths:string[]; issues:string[]} | null>(null);
  const [uploadText, setUploadText] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];
  const rtl = lang === "ar";
  const index = steps.indexOf(step);
  const direction = rtl ? "rtl" : "ltr";

  useEffect(() => {
    const saved = localStorage.getItem("khelad-cv-draft-v1");
    if (saved) { try { setCV({ ...emptyCV, ...JSON.parse(saved) }); } catch {} }
  }, []);
  useEffect(() => { localStorage.setItem("khelad-cv-draft-v1", JSON.stringify(cv)); }, [cv]);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = direction; }, [lang, direction]);
  const completion = useMemo(() => {
    const checks = [cv.fullName,cv.title,cv.email,cv.phone,cv.summary,cv.experiences.length,cv.education.length,cv.skills];
    return Math.round(checks.filter(Boolean).length / checks.length * 100);
  }, [cv]);

  function update<K extends keyof CVData>(key: K, value: CVData[K]) { setCV(old => ({...old,[key]:value})); }
  function updateExperience(id: string, patch: Partial<Experience>) { update("experiences", cv.experiences.map(x => x.id === id ? {...x,...patch} : x)); }
  function updateEducation(id: string, patch: Partial<Education>) { update("education", cv.education.map(x => x.id === id ? {...x,...patch} : x)); }
  function notify(msg: string) { setNotice(msg); window.setTimeout(() => setNotice(""), 3200); }

  async function extractFile(file?: File) {
    if (!file) return;
    setUploading(true); setUploadName(file.name);
    try {
      let text = "";
      if (file.name.toLowerCase().endsWith(".docx")) {
        const mammoth = await import("mammoth/mammoth.browser");
        const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
        text = result.value;
      } else if (file.name.toLowerCase().endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const pages: string[] = [];
        for (let i=1;i<=pdf.numPages;i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          pages.push(content.items.map((item: any) => "str" in item ? item.str : "").join(" "));
        }
        text = pages.join("\n\n");
      } else throw new Error("Unsupported file");
      if (!text.trim()) throw new Error("No text");
      setUploadText(text);
      setAiText(text.slice(0,12000));
      notify(t.importSuccess);
    } catch { notify(t.fileError); }
    finally { setUploading(false); }
  }

  async function askAI(task: "improve"|"summary"|"experience"|"keywords" = "improve") {
    const text = aiText.trim() || [cv.summary,...cv.experiences.map(e=>e.description),cv.skills].filter(Boolean).join("\n\n");
    if (!text) return notify(t.required);
    setBusy(true); setAiResult("");
    try {
      const response = await fetch("/api/ai", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({task,language:lang,text,jobDescription:job}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI request failed");
      setAiResult(data.result);
    } catch (e) { setAiResult(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  function runATS() {
    const issues: string[] = [], strengths: string[] = [];
    if (!cv.fullName.trim()) issues.push(lang==="ar"?"الاسم الكامل غير موجود":"Full name is missing");
    else strengths.push(lang==="ar"?"الاسم متوفر":"Name is present");
    if (!cv.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv.email)) issues.push(lang==="ar"?"تحقق من البريد الإلكتروني":"Check the email address");
    else strengths.push(lang==="ar"?"البريد الإلكتروني يبدو صحيحاً":"Email format looks valid");
    if (!cv.phone.trim()) issues.push(lang==="ar"?"أضف رقم هاتف":"Add a phone number");
    if (!cv.summary.trim()) issues.push(lang==="ar"?"أضف ملخصاً مهنياً":"Add a professional summary");
    else if (cv.summary.length < 80) issues.push(lang==="ar"?"الملخص المهني قصير؛ أضف تفاصيل محددة":"Summary is short; add specific details");
    else strengths.push(lang==="ar"?"يوجد ملخص مهني":"Professional summary is present");
    if (!cv.experiences.length) issues.push(lang==="ar"?"أضف خبرة عملية أو تدريباً":"Add work experience or internships");
    else strengths.push(lang==="ar"?"الخبرة العملية مدرجة":"Work experience is listed");
    if (!cv.education.length) issues.push(lang==="ar"?"أضف التعليم":"Add education");
    if (!cv.skills.trim()) issues.push(lang==="ar"?"أضف المهارات":"Add skills");
    else strengths.push(lang==="ar"?"قسم المهارات موجود":"Skills section is present");
    const score = Math.max(0,Math.round(100 - issues.length*11 + strengths.length*3));
    setAts({score,strengths,issues});
    setStep("review");
  }

  async function exportDocx() {
    const children: Paragraph[] = [
      new Paragraph({ text: cv.fullName || "Resume", heading: HeadingLevel.TITLE }),
      new Paragraph({ text: cv.title }),
      new Paragraph({ children: [new TextRun(`${cv.email} | ${cv.phone} | ${cv.location}`)] }),
      new Paragraph({ text:"Professional Summary", heading:HeadingLevel.HEADING_1 }),
      new Paragraph(cv.summary)
    ];
    if (cv.experiences.length) {
      children.push(new Paragraph({text:"Work Experience",heading:HeadingLevel.HEADING_1}));
      cv.experiences.forEach(e => {
        children.push(new Paragraph({children:[new TextRun({text:`${e.role} — ${e.company} (${e.start} - ${e.end})`,bold:true})]}));
        if (e.description) children.push(new Paragraph(e.description));
      });
    }
    if (cv.education.length) {
      children.push(new Paragraph({text:"Education",heading:HeadingLevel.HEADING_1}));
      cv.education.forEach(e=>children.push(new Paragraph({text:`${e.degree} — ${e.school} — ${e.year}`})));
    }
    if (cv.skills) { children.push(new Paragraph({text:"Skills",heading:HeadingLevel.HEADING_1}),new Paragraph(cv.skills)); }
    if (cv.certifications) { children.push(new Paragraph({text:"Certifications",heading:HeadingLevel.HEADING_1}),new Paragraph(cv.certifications)); }
    if (cv.projects) { children.push(new Paragraph({text:"Projects",heading:HeadingLevel.HEADING_1}),new Paragraph(cv.projects)); }
    const doc = new Document({ sections:[{properties:{},children}] });
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, `${safeName(cv.fullName)}-CV.docx`);
  }
  function downloadBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url);
  }
  function safeName(name: string) { return (name.trim().replace(/[^\p{L}\p{N}-]+/gu,"-") || "resume"); }
  function printCV() {
    if (!cv.fullName.trim() || !cv.title.trim()) return notify(t.required);
    window.print();
  }
  const field = (label: string, value: string, onChange: (v:string)=>void, placeholder = "", type = "text") => (
    <label className="field"><span>{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>
  );
  const area = (label: string, value: string, onChange: (v:string)=>void, placeholder = "") => (
    <label className="field"><span>{label}</span><textarea rows={5} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>
  );

  return <main className={dark?"app dark":"app"} dir={direction}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">KM</span><span><b>{t.brand}</b><small>{t.sub}</small></span></a>
      <div className="top-actions">
        <button className="ghost" onClick={()=>setLang(lang==="ar"?"en":"ar")}><Languages size={16}/>{lang==="ar"?"English":"العربية"}</button>
        <button className="icon-button" title={t.theme} onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
      </div>
    </header>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="pulse"/> AI-POWERED CAREER TOOLKIT</div><h1>{t.welcome}</h1><p>{t.welcomeSub}</p>
        <div className="hero-meta"><span><Sparkles size={15}/> AI writing assistant</span><span><FileCheck2 size={15}/> ATS-aware workflow</span></div></div>
      <div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="resume-float"><div className="fake-avatar"/><i/><i/><i className="short"/><div className="fake-line"/><i/><i className="short"/></div><div className="sparkle s1">✦</div><div className="sparkle s2">✧</div></div>
    </section>
    <div className="workspace">
      <aside className="sidebar">
        <div className="side-heading"><LayoutDashboard size={17}/>{t.dashboard}</div>
        <div className="progress-card"><div className="progress-top"><span>{t.score}</span><b>{completion}%</b></div><div className="progress-track"><span style={{width:`${completion}%`}}/></div><small>{t.savedMsg}</small></div>
        <div className="side-steps">{steps.map((s,i)=><button key={s} className={`step-link ${step===s?"active":""} ${i<index?"complete":""}`} onClick={()=>setStep(s)}><span className="step-number">{i<index?<Check size={14}/>:i+1}</span><span>{t[s]}</span><ChevronLeft size={15}/></button>)}</div>
        <div className="side-bottom"><span className="online-dot"/> Your career, better presented.</div>
      </aside>
      <section className="main-column">
        <div className="page-heading"><div><span className="muted-kicker">{t.create}</span><h2>{t[step]}</h2></div><span className="autosave"><Save size={14}/>{t.savedMsg}</span></div>
        <div className="content-grid">
          <div className="editor-card">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.2}} className="step-content">
                {step==="personal" && <>
                  <div className="section-intro"><div className="section-icon"><FileText/></div><div><h3>{t.personal}</h3><p>{lang==="ar"?"ابدأ بالبيانات الأساسية التي يحتاجها مسؤول التوظيف للتواصل معك.":"Start with the essentials recruiters need to contact you."}</p></div></div>
                  <div className="form-grid">{field(t.name,cv.fullName,v=>update("fullName",v))}{field(t.title,cv.title,v=>update("title",v))}{field(t.email,cv.email,v=>update("email",v),"","email")}{field(t.phone,cv.phone,v=>update("phone",v))}{field(t.location,cv.location,v=>update("location",v))}{field(t.linkedin,cv.linkedin,v=>update("linkedin",v))}{field(t.website,cv.website,v=>update("website",v))}</div>
                  <div className="upload-panel"><div className="upload-icon"><Upload/></div><div className="upload-copy"><b>{t.upload}</b><p>{t.uploadHint}</p><small>{t.privacy}</small></div><button className="secondary-button" onClick={()=>fileRef.current?.click()}><Upload size={16}/>{t.upload}</button><input ref={fileRef} type="file" accept=".pdf,.docx" hidden onChange={e=>extractFile(e.target.files?.[0])}/></div>
                  {uploading&&<p className="inline-status">{t.parsing}</p>}
                  {uploadText&&<div className="extract-box"><b>{uploadName}</b><textarea rows={7} value={uploadText} onChange={e=>{setUploadText(e.target.value);setAiText(e.target.value)}}/><p>{t.importSuccess}</p></div>}
                </>}
                {step==="summary" && <><div className="section-intro"><div className="section-icon"><Sparkles/></div><div><h3>{t.summary}</h3><p>{t.summaryHint}</p></div></div>{area(t.summary,cv.summary,v=>update("summary",v),t.summaryHint)}<button className="ai-inline" onClick={()=>{setAiText(cv.summary);askAI("summary")}}><WandSparkles size={16}/>{t.improve}</button></>}
                {step==="experience" && <><div className="section-intro"><div className="section-icon"><BriefcaseBusiness/></div><div><h3>{t.experience}</h3><p>{lang==="ar"?"ركّز على مسؤولياتك ونتائج عملك الفعلية.":"Focus on your actual responsibilities and outcomes."}</p></div></div>{cv.experiences.map(e=><div className="repeat-card" key={e.id}><button className="remove" onClick={()=>update("experiences",cv.experiences.filter(x=>x.id!==e.id))}><Trash2 size={16}/></button><div className="form-grid">{field(t.role,e.role,v=>updateExperience(e.id,{role:v}))}{field(t.company,e.company,v=>updateExperience(e.id,{company:v}))}{field(t.start,e.start,v=>updateExperience(e.id,{start:v}))}{field(t.end,e.end,v=>updateExperience(e.id,{end:v}))}</div>{area(t.description,e.description,v=>updateExperience(e.id,{description:v}))}</div>)}<button className="add-button" onClick={()=>update("experiences",[...cv.experiences,{id:uid(),role:"",company:"",location:"",start:"",end:"",description:""}])}><Plus size={17}/>{t.add}</button></>}
                {step==="education" && <><div className="section-intro"><div className="section-icon"><GraduationCap/></div><div><h3>{t.education}</h3><p>{lang==="ar"?"أضف المؤهلات التعليمية ذات الصلة.":"Add relevant academic qualifications."}</p></div></div>{cv.education.map(e=><div className="repeat-card" key={e.id}><button className="remove" onClick={()=>update("education",cv.education.filter(x=>x.id!==e.id))}><Trash2 size={16}/></button><div className="form-grid">{field(t.degree,e.degree,v=>updateEducation(e.id,{degree:v}))}{field(t.school,e.school,v=>updateEducation(e.id,{school:v}))}{field(t.year,e.year,v=>updateEducation(e.id,{year:v}))}</div>{area(t.details,e.details,v=>updateEducation(e.id,{details:v}))}</div>)}<button className="add-button" onClick={()=>update("education",[...cv.education,{id:uid(),degree:"",school:"",location:"",year:"",details:""}])}><Plus size={17}/>{t.add}</button></>}
                {step==="skills" && <><div className="section-intro"><div className="section-icon"><Sparkles/></div><div><h3>{t.skills}</h3><p>{lang==="ar"?"أضف المهارات والشهادات والمشاريع التي تعكس خبرتك.":"Add skills, certifications, and projects that reflect your experience."}</p></div></div>{area(t.skills,cv.skills,v=>update("skills",v),t.skillsHint)}{area(t.certs,cv.certifications,v=>update("certifications",v))}{area(t.projects,cv.projects,v=>update("projects",v))}</>}
                {step==="review" && <><div className="section-intro"><div className="section-icon"><FileCheck2/></div><div><h3>{t.review}</h3><p>{lang==="ar"?"راجع المحتوى ثم استخدم المساعد الذكي وفحص ATS قبل التصدير.":"Review your content, use AI assistance and run an ATS check before exporting."}</p></div></div>
                  <div className="review-tools"><div className="tool-head"><div className="tool-icon violet"><Bot/></div><div><h3>{t.ai}</h3><p>{t.aiDesc}</p></div></div><label className="field"><span>{t.aiInput}</span><textarea rows={5} value={aiText} onChange={e=>setAiText(e.target.value)} placeholder={cv.summary || t.summaryHint}/></label><label className="field"><span>{t.job}</span><textarea rows={3} value={job} onChange={e=>setJob(e.target.value)}/></label><button className="primary-button" disabled={busy} onClick={()=>askAI(job?"keywords":"improve")}><WandSparkles size={16}/>{busy?(lang==="ar"?"جارٍ التحليل...":"Working..."):t.improve}</button>{aiResult&&<div className="ai-result"><b>{t.result}</b><pre>{aiResult}</pre><button className="secondary-button" onClick={()=>navigator.clipboard.writeText(aiResult)}>{t.copy}</button></div>}</div>
                  <div className="review-tools"><div className="tool-head"><div className="tool-icon blue"><FileCheck2/></div><div><h3>{t.ats}</h3><p>{t.atsDesc}</p></div></div><button className="secondary-button" onClick={runATS}>{t.analyze}</button>{ats&&<div className="ats-result"><div className="ats-score"><strong>{ats.score}</strong><span>/ 100</span></div><div><b>{t.good}</b>{ats.strengths.map((x,i)=><p key={i} className="good-line">✓ {x}</p>)}<b>{t.issues}</b>{ats.issues.map((x,i)=><p key={i} className="issue-line">• {x}</p>)}</div></div>}</div>
                  <div className="export-row"><button className="primary-button" onClick={printCV}><Download size={17}/>{t.pdf}</button><button className="secondary-button" onClick={exportDocx}><Download size={17}/>{t.docx}</button></div><p className="print-note">{t.printNote}</p>
                </>}
              </motion.div>
            </AnimatePresence>
            <div className="step-footer"><button className="secondary-button" disabled={index===0} onClick={()=>setStep(steps[Math.max(0,index-1)])}><ArrowRight size={16}/>{t.back}</button><span>{index+1} / {steps.length}</span><button className="primary-button" disabled={index===steps.length-1} onClick={()=>setStep(steps[Math.min(steps.length-1,index+1)])}>{t.next}<ArrowLeft size={16}/></button></div>
          </div>
          <aside className="preview-card">
            <div className="preview-top"><span><FileText size={16}/>{t.preview}</span><span className="live-dot">LIVE</span></div>
            <div className="cv-paper" dir={direction}>
              <div className="cv-name">{cv.fullName|| (rtl?"اسمك هنا":"Your Name")}</div><div className="cv-title">{cv.title||"Professional Title"}</div>
              <div className="cv-contact">{[cv.email,cv.phone,cv.location,cv.linkedin,cv.website].filter(Boolean).join(" • ")}</div>
              {cv.summary&&<section><h4>{rtl?"الملخص المهني":"PROFESSIONAL SUMMARY"}</h4><p>{cv.summary}</p></section>}
              {cv.experiences.length>0&&<section><h4>{rtl?"الخبرات العملية":"EXPERIENCE"}</h4>{cv.experiences.map(e=><div className="preview-item" key={e.id}><b>{e.role}</b><span>{e.company} {e.start&&`| ${e.start} – ${e.end}`}</span><p>{e.description}</p></div>)}</section>}
              {cv.education.length>0&&<section><h4>{rtl?"التعليم":"EDUCATION"}</h4>{cv.education.map(e=><div className="preview-item" key={e.id}><b>{e.degree}</b><span>{e.school} {e.year&&`| ${e.year}`}</span><p>{e.details}</p></div>)}</section>}
              {cv.skills&&<section><h4>{rtl?"المهارات":"SKILLS"}</h4><p>{cv.skills}</p></section>}
              {cv.certifications&&<section><h4>{rtl?"الشهادات":"CERTIFICATIONS"}</h4><p>{cv.certifications}</p></section>}
              {cv.projects&&<section><h4>{rtl?"المشاريع":"PROJECTS"}</h4><p>{cv.projects}</p></section>}
              {!cv.fullName&&!cv.summary&&!cv.experiences.length&&!cv.education.length&&<div className="preview-empty"><FileText size={30}/>{t.empty}</div>}
            </div>
          </aside>
        </div>
      </section>
    </div>
    <footer className="footer"><span>© 2026 Khelad Matter</span><span>Built for better career stories.</span></footer>
    <AnimatePresence>{notice&&<motion.div initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}} className="toast"><Check size={16}/>{notice}</motion.div>}</AnimatePresence>
  </main>;
}