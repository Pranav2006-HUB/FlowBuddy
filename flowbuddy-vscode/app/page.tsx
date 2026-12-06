"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowDownRight, ArrowUpRight, AudioLines, Bell, Bot, CalendarClock,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Command,
  CreditCard, FileSpreadsheet, Headphones, Home, LayoutDashboard, Menu, MessageCircle,
  Mic, MoreHorizontal, Pause, Play, Plus, Search, Send, Settings, ShieldCheck,
  ShoppingBag, Sparkles, TrendingUp, Users, Volume2, Wallet, WandSparkles, X,
  Zap, Languages, BarChart3, Package, CalendarDays, RefreshCw, CirclePause, Trash2,
  Pencil, CheckCheck
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";

type Workflow = {
  id: string; name: string; trigger: string; schedule: string; condition: string;
  action: string; source: string; status: "Active" | "Paused" | "Completed";
  nextRun: string; recipients: number; message: string; tone: string;
};
type ActivityItem = { id: string; title: string; detail: string; time: string; status: "success" | "info" | "error" };

const seedWorkflows: Workflow[] = [
  { id:"fb-01", name:"Evening payment reminders", trigger:"Every day", schedule:"7:00 PM", condition:"Customers with pending payments", action:"Send friendly WhatsApp reminder", source:"Customer list · Demo data", status:"Active", nextRun:"Today, 7:00 PM", recipients:24, message:"Hi {{name}}, a friendly reminder that your payment is pending. Please let us know if you need any help.", tone:"Friendly" },
  { id:"fb-02", name:"Daily sales snapshot", trigger:"Every day", schedule:"8:30 PM", condition:"Today's sales are available", action:"Prepare and share sales summary", source:"Sales register · Demo data", status:"Active", nextRun:"Today, 8:30 PM", recipients:1, message:"Your daily sales summary is ready.", tone:"Professional" },
  { id:"fb-03", name:"Low stock alert", trigger:"When stock changes", schedule:"On condition", condition:"Item quantity falls below 5", action:"Notify store owner", source:"Inventory · Demo data", status:"Paused", nextRun:"Paused", recipients:1, message:"Stock is running low for {{item}}. Current quantity: {{quantity}}.", tone:"Direct" }
];
const chartData = [
  { day:"Mon", sales:8200, saved:1.2 }, { day:"Tue", sales:10400, saved:1.8 },
  { day:"Wed", sales:7600, saved:1.1 }, { day:"Thu", sales:13200, saved:2.4 },
  { day:"Fri", sales:11800, saved:2.0 }, { day:"Sat", sales:15800, saved:2.8 },
  { day:"Sun", sales:12600, saved:2.2 }
];
const templates = [
  { icon:CreditCard, title:"Payment reminders", desc:"Nudge customers about unpaid bills at the right time.", tag:"Popular", command:"Every evening at 7 PM, remind customers who have pending payments." },
  { icon:BarChart3, title:"Daily sales summary", desc:"Get a clear end-of-day sales report, without spreadsheets.", tag:"Daily", command:"Send me a daily sales summary every evening at 8:30 PM." },
  { icon:Package, title:"Low stock alerts", desc:"Know when a product is running low before it sells out.", tag:"Inventory", command:"Alert me whenever any product stock goes below 5." },
  { icon:CalendarDays, title:"Appointment reminders", desc:"Help customers remember upcoming appointments.", tag:"Clinics", command:"Remind tomorrow's customers about their appointments one day before." },
  { icon:Users, title:"Birthday wishes", desc:"Send a thoughtful birthday message to your customers.", tag:"Engagement", command:"Send birthday wishes to customers on their birthday at 9 AM." },
  { icon:TrendingUp, title:"Weekly business report", desc:"A weekly snapshot of sales, payments and activity.", tag:"Weekly", command:"Every Monday at 9 AM, prepare my weekly business report." }
];
const initialActivity: ActivityItem[] = [
  {id:"a1", title:"Payment reminder prepared", detail:"24 customers · Approval required in demo", time:"Today, 9:42 AM", status:"success"},
  {id:"a2", title:"Daily sales summary generated", detail:"Sales register · ₹12,500 collected", time:"Today, 8:31 AM", status:"success"},
  {id:"a3", title:"Low stock alert paused", detail:"You paused this automation", time:"Yesterday, 5:16 PM", status:"info"},
  {id:"a4", title:"Appointment reminder failed", detail:"Demo event · No message was sent", time:"Yesterday, 11:04 AM", status:"error"}
];

function makeWorkflow(command: string): Workflow {
  const lower = command.toLowerCase();
  const time = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  let schedule = "Tomorrow, 5:00 PM";
  if (time) {
    let hour = Number(time[1]); const minute = time[2] || "00"; const suffix = time[3];
    if (suffix === "pm" && hour < 12) hour += 12;
    if (suffix === "am" && hour === 12) hour = 0;
    schedule = `${String(hour).padStart(2,"0")}:${minute}`;
  }
  const isSales = /sales|summary|report/.test(lower);
  const isStock = /stock|inventory/.test(lower);
  const isAppointment = /appointment|clinic/.test(lower);
  const name = isSales ? "Daily sales summary" : isStock ? "Low stock alert" : isAppointment ? "Appointment reminders" : "Payment reminder";
  const trigger = /every|daily|roz|har din/.test(lower) ? "Recurring schedule" : "One-time reminder";
  const condition = isStock ? "Product quantity is below the chosen threshold" : isSales ? "Today's sales data is available" : isAppointment ? "Appointment is coming up" : "Customer has a pending payment";
  const action = isSales ? "Generate and share a sales summary" : isStock ? "Notify you about low inventory" : isAppointment ? "Send an appointment reminder" : "Send a friendly payment reminder";
  return {
    id:`fb-${Date.now()}`, name, trigger, schedule, condition, action,
    source:"Demo customer & business data", status:"Paused", nextRun:schedule,
    recipients:isSales || isStock ? 1 : 24,
    message:isSales ? "Your business summary is ready." : isStock ? "Stock is running low for {{item}}." : isAppointment ? "A quick reminder about your upcoming appointment." : "Hi {{name}}, a friendly reminder that your payment is pending. Thank you!",
    tone:"Friendly"
  };
}

export default function HomePage() {
  const [page, setPage] = useState("Home");
  const [workflows, setWorkflows] = useState(seedWorkflows);
  const [activity, setActivity] = useState(initialActivity);
  const [command, setCommand] = useState("");
  const [draft, setDraft] = useState<Workflow | null>(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("English");
  const [toast, setToast] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [briefPlaying, setBriefPlaying] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const activeCount = workflows.filter(w => w.status === "Active").length;
  const pausedCount = workflows.filter(w => w.status === "Paused").length;
  const filtered = useMemo(() => workflows.filter(w => w.name.toLowerCase().includes(searchTerm.toLowerCase())), [workflows, searchTerm]);

  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 3000); }
  function openPreview(text: string) {
    if (!text.trim()) { notify("Say or type what you want Flowbuddy to automate."); return; }
    setCommand(text); setTranscript(text); setDraft(makeWorkflow(text)); setPage("Preview"); setListening(false);
  }
  async function startVoice() {
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!SpeechRecognition) { notify("Voice input isn't supported in this browser. Type your command instead."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = language === "Hindi" ? "hi-IN" : language === "Hinglish" ? "hi-IN" : "en-IN";
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) text += event.results[i][0].transcript;
      setTranscript(text);
      if (event.results[event.results.length - 1].isFinal) setCommand(text);
    };
    recognition.onerror = () => { setListening(false); notify("Couldn't capture audio. Check microphone permission and try again."); };
    recognition.onend = () => setListening(false);
    setListening(true); setTranscript(""); recognition.start();
    (window as unknown as { __flowRecognition?: SpeechRecognitionLike }).__flowRecognition = recognition;
  }
  function confirmWorkflow() {
    if (!draft) return;
    const saved = { ...draft, status:"Active" as const };
    setWorkflows(prev => [saved, ...prev]);
    setActivity(prev => [{id:`a${Date.now()}`, title:`${saved.name} activated`, detail:"Saved in demo mode · No customer message sent", time:"Just now", status:"success"}, ...prev]);
    setDraft(null); setPage("Automations"); notify("Automation saved in demo mode. No message was sent.");
  }
  function toggleWorkflow(id: string) {
    setWorkflows(prev => prev.map(w => w.id === id ? {...w, status:w.status === "Active" ? "Paused" : "Active"} : w));
    notify("Automation status updated.");
  }
  function deleteWorkflow(id: string) { setWorkflows(prev => prev.filter(w => w.id !== id)); notify("Automation deleted."); }
  function useTemplate(text: string) { setPage("Home"); setCommand(text); openPreview(text); }

  const nav = [
    {name:"Home", icon:Home}, {name:"Automations", icon:Zap}, {name:"Templates", icon:WandSparkles},
    {name:"Activity", icon:Activity}, {name:"Insights", icon:BarChart3}, {name:"Settings", icon:Settings}
  ];
  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><AudioLines size={24}/></div><span>flowbuddy</span><span className="brand-dot">.</span></div>
        <div className="workspace"><div className="workspace-avatar">S</div><div><b>Shimpi Stores</b><small>Business workspace</small></div><ChevronDown size={15}/></div>
        <div className="nav-label">WORKSPACE</div>
        <nav>{nav.map(item => <button key={item.name} className={`nav-item ${page === item.name ? "selected" : ""}`} onClick={() => {setPage(item.name);setMobileMenu(false);}}><item.icon size={18}/><span>{item.name}</span>{item.name === "Automations" && <em>{activeCount}</em>}</button>)}</nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Need a hand?</b><p>We're here to help you get things flowing.</p><button onClick={() => notify("Help center is coming soon.")}>Visit help center <ChevronRight size={14}/></button></div>
          <div className="profile"><div className="profile-avatar">PS</div><div><b>Pranav Shimpi</b><small>Owner account</small></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu-btn icon-btn" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <ChevronRight size={14}/> <b>{page}</b></div>
          <div className="top-actions"><div className="demo-pill"><span/> DEMO MODE</div><button className="icon-btn" onClick={() => notify("You're all caught up.")}><Bell size={18}/><i/></button><div className="top-avatar">PS</div></div>
        </header>

        <div className="page-content">
          {page === "Home" && <>
            <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR BUSINESS, IN FLOW</div><h1>Good morning, Pranav <span>✦</span></h1><p>What would you like to get off your plate today?</p></div><div className="date-chip"><CalendarDays size={16}/> Sunday, 6 December</div></div>
            <section className="hero-card">
              <div className="hero-glow"/><div className="hero-copy"><div className="hero-kicker"><span className="pulse-dot"/> YOUR AI BUSINESS ASSISTANT</div><h2>Just speak.<br/><span>We'll handle the busywork.</span></h2><p>Tell Flowbuddy what you need in Hindi, English or Hinglish. We'll turn your words into a workflow you stay in control of.</p>
                <div className="hero-language"><Languages size={15}/><span>Speak in</span><select value={language} onChange={e=>setLanguage(e.target.value)}><option>English</option><option>Hindi</option><option>Hinglish</option></select></div>
              </div>
              <div className="voice-orb-wrap"><div className={`voice-orb ${listening ? "is-listening" : ""}`}><div className="orb-inner"><Bot size={54}/></div><span className="orb-spark spark-one">✦</span><span className="orb-spark spark-two">✧</span></div><div className="orb-caption">{listening ? "I'm listening…" : "Your friendly AI sidekick"}</div></div>
              <div className="hero-command"><button className={`mic-button ${listening ? "recording" : ""}`} onClick={startVoice}><Mic size={25}/></button><div className="command-entry"><b>{listening ? "Listening to your command" : "Hold a thought. Speak it out."}</b><span>{transcript || "Try: “Remind customers about pending payments at 7 PM.”"}</span></div><button className="send-command" onClick={()=>openPreview(transcript || command)}><ArrowUpRight size={20}/></button></div>
              <div className="hero-bottom-note"><ShieldCheck size={14}/> Nothing happens without your approval.</div>
            </section>
            <div className="metric-grid">
              <Metric icon={Zap} label="Active automations" value={String(activeCount).padStart(2,"0")} trend="+2 this week" positive/>
              <Metric icon={Clock3} label="Time saved this week" value="6.4 hrs" trend="That's a full afternoon" positive/>
              <Metric icon={Wallet} label="Payments pending" value="₹18,450" trend="Across 12 customers" />
              <Metric icon={CheckCircle2} label="Tasks completed" value="128" trend="+18% this month" positive/>
            </div>
            <div className="content-grid">
              <section className="panel quick-panel"><div className="section-heading"><div><h3>Make something happen</h3><p>A little automation goes a long way.</p></div><span className="subtle-link" onClick={()=>setPage("Templates")}>Browse all <ChevronRight size={14}/></span></div>
                <div className="quick-grid">{templates.slice(0,4).map((t,i)=><button className="quick-card" key={t.title} onClick={()=>useTemplate(t.command)}><div className={`quick-icon tint-${i}`}><t.icon size={20}/></div><b>{t.title}</b><span>{t.desc}</span><div className="quick-arrow"><ArrowUpRight size={15}/></div></button>)}</div>
              </section>
              <section className="panel activity-panel"><div className="section-heading"><div><h3>Recent activity</h3><p>Your business, at a glance.</p></div><button className="text-button" onClick={()=>setPage("Activity")}>View all <ChevronRight size={14}/></button></div>
                <ActivityList items={activity.slice(0,4)}/>
              </section>
            </div>
          </>}

          {page === "Preview" && draft && <section className="preview-page">
            <button className="back-link" onClick={()=>setPage("Home")}>← Back to dashboard</button>
            <div className="preview-title"><div className="eyebrow"><Sparkles size={14}/> AI WORKFLOW BUILDER</div><h1>Here's what I understood.</h1><p>Review the details. You’re always in control before anything runs.</p></div>
            <div className="preview-layout"><div className="panel workflow-preview">
              <div className="preview-card-top"><div className="large-icon"><Zap size={24}/></div><div><span className="status-tag pending">DRAFT · NEEDS APPROVAL</span><h2>{draft.name}</h2><small>Created from your voice command</small></div><button className="icon-btn" onClick={()=>setDraft({...draft,name:prompt("Edit automation name",draft.name)||draft.name})}><Pencil size={17}/></button></div>
              <div className="workflow-steps"><WorkflowStep number="01" label="TRIGGER" value={draft.trigger} detail={draft.schedule}/><div className="step-line"/><WorkflowStep number="02" label="CONDITION" value={draft.condition} detail="Only matching records will be included"/><div className="step-line"/><WorkflowStep number="03" label="ACTION" value={draft.action} detail={`${draft.recipients} recipient${draft.recipients===1?"":"s"} · ${draft.source}`}/></div>
              <div className="message-box"><div className="message-head"><b><MessageCircle size={15}/> Message preview</b><span>WhatsApp · Demo</span></div><p>{draft.message}</p><div className="message-controls"><label>Tone <select value={draft.tone} onChange={e=>setDraft({...draft,tone:e.target.value})}><option>Friendly</option><option>Professional</option><option>Direct</option><option>Warm</option></select></label><span>Personalized with customer name</span></div></div>
              <div className="approval-note"><ShieldCheck size={18}/><span><b>Your approval is required.</b> Confirming saves this workflow in demo mode. No real WhatsApp message will be sent.</span></div>
              <div className="preview-actions"><button className="secondary-btn" onClick={()=>{setDraft(null);setPage("Home");}}>Cancel</button><button className="primary-btn" onClick={confirmWorkflow}><Check size={17}/> Confirm automation</button></div>
            </div><aside className="preview-side"><div className="panel"><div className="side-spark"><Sparkles size={19}/></div><h3>Flowbuddy understood</h3><p>We translated your request into a structured workflow. Check the schedule and recipients before approving.</p><div className="transcript-quote">“{command}”</div><div className="confidence"><span>Intent confidence</span><b>Demo parser</b></div></div><div className="panel privacy-panel"><ShieldCheck size={22}/><b>Safe by design</b><p>We'll never message customers, change records or trigger a live action without your confirmation.</p></div></aside></div>
          </section>}

          {page === "Automations" && <><PageTitle eyebrow="YOUR WORKFLOWS" title="My automations" subtitle="Small tasks, taken care of. You stay in charge." action={<button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={17}/> New automation</button>}/><div className="status-tabs"><span><b>{activeCount}</b> Active</span><span><b>{pausedCount}</b> Paused</span><span><b>{workflows.filter(w=>w.status==="Completed").length}</b> Completed</span><div className="search-box"><Search size={16}/><input placeholder="Find an automation…" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/></div></div><div className="automation-list">{filtered.map(w=><WorkflowCard key={w.id} workflow={w} onToggle={()=>toggleWorkflow(w.id)} onDelete={()=>deleteWorkflow(w.id)} onEdit={()=>{setDraft(w);setPage("Preview");}}/>)}</div>{filtered.length===0&&<EmptyState title="No automations found" desc="Try a different search, or create your first workflow."/>}</>}

          {page === "Templates" && <><PageTitle eyebrow="A HEAD START" title="Templates that just work." subtitle="Pick a starting point. Say it your way. Make it yours."/><div className="template-grid">{templates.map((t,i)=><div className="template-card" key={t.title}><div className={`template-icon tint-${i%4}`}><t.icon size={23}/></div><span className="template-tag">{t.tag}</span><h3>{t.title}</h3><p>{t.desc}</p><button className="template-use" onClick={()=>useTemplate(t.command)}>Use template <ArrowUpRight size={16}/></button></div>)}</div></>}

          {page === "Activity" && <><PageTitle eyebrow="THE PAPER TRAIL" title="Activity timeline" subtitle="Every important moment, all in one place."/><div className="panel timeline-panel"><div className="section-heading"><div><h3>All activity</h3><p>Latest updates from your workspace</p></div><span className="live-label"><span/> DEMO FEED</span></div><ActivityList items={activity} expanded/></div></>}

          {page === "Insights" && <><PageTitle eyebrow="A CLEARER PICTURE" title="Your business, in numbers." subtitle="A little perspective on the work getting done."/><div className="metric-grid insights-metrics"><Metric icon={TrendingUp} label="Sales this week" value="₹83,600" trend="+12.8% vs last week" positive/><Metric icon={Wallet} label="Collected payments" value="₹65,150" trend="78% of total sales" positive/><Metric icon={CreditCard} label="Outstanding" value="₹18,450" trend="12 customers pending"/><Metric icon={Clock3} label="Hours saved" value="6.4 hrs" trend="Across 128 tasks" positive/></div><div className="panel chart-panel"><div className="section-heading"><div><h3>Sales overview</h3><p>Daily business performance · Sample data</p></div><span className="chart-period">Last 7 days <ChevronDown size={14}/></span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8D5AE8" stopOpacity={0.22}/><stop offset="100%" stopColor="#8D5AE8" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#F0ECF7" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:"#9690A5",fontSize:12}} dy={12}/><Tooltip formatter={(v)=>`₹${Number(v).toLocaleString("en-IN")}`}/><Area type="monotone" dataKey="sales" stroke="#7B43DF" strokeWidth={3} fill="url(#salesFill)"/></AreaChart></ResponsiveContainer></div><div className="chart-foot"><span><i/> Sales collected</span><b>₹83,600 <small>this week</small></b></div></div></>}

          {page === "Settings" && <><PageTitle eyebrow="MAKE IT YOURS" title="Settings" subtitle="Your preferences, connections and privacy controls."/><div className="settings-layout"><div className="settings-nav">{["Preferences","Voice & language","Notifications","Connections","Privacy & security","Account"].map((s,i)=><button key={s} className={i===0?"active":""} onClick={()=>notify(`${s} settings selected.`)}>{[Settings,Languages, Bell,RefreshCw,ShieldCheck,Users][i] && (()=>{const I=[Settings,Languages,Bell,RefreshCw,ShieldCheck,Users][i];return <I size={17}/>})()}{s}<ChevronRight size={15}/></button>)}</div><div className="panel settings-panel"><h3>Preferences</h3><p>Set up Flowbuddy to feel right for your business.</p><SettingRow title="Preferred language" desc="The language Flowbuddy uses with you." control={<select value={language} onChange={e=>setLanguage(e.target.value)}><option>English</option><option>Hindi</option><option>Hinglish</option></select>}/><SettingRow title="Voice style" desc="Choose how your daily briefings sound." control={<select><option>Warm & friendly</option><option>Clear & professional</option><option>Short & direct</option></select>}/><SettingRow title="Daily briefing" desc="A spoken summary of your business each morning." control={<Toggle defaultOn/>}/><SettingRow title="Automation notifications" desc="Get notified when a workflow needs your attention." control={<Toggle defaultOn/>}/><div className="integration-box"><div className="integration-icon"><MessageCircle size={20}/></div><div><b>WhatsApp Business</b><small>Not connected · Demo mode</small></div><button onClick={()=>notify("Connect WhatsApp credentials in your server environment to enable live messaging.")}>Connect</button></div><div className="integration-box"><div className="integration-icon green"><FileSpreadsheet size={20}/></div><div><b>Google Sheets</b><small>Not connected · Demo mode</small></div><button onClick={()=>notify("Google Sheets OAuth setup is required for live access.")}>Connect</button></div></div></div></>}

          {page === "Briefing" && <><PageTitle eyebrow="YOUR DAILY RESET" title="A little business briefing." subtitle="The important bits, without opening five different apps."/><div className="briefing-card"><div className="briefing-art"><Headphones size={46}/><div className="briefing-wave">{Array.from({length:28},(_,i)=><i key={i} style={{height:`${12+(i*17)%36}px`}}/>)}</div></div><div className="briefing-content"><span className="status-tag">YOUR DAILY BRIEFING · DEMO</span><h2>Good morning, Pranav.</h2><p>Here's the latest from Shimpi Stores. You have 12 customers with pending payments and ₹18,450 outstanding.</p><button className="primary-btn" onClick={()=>{setBriefPlaying(!briefPlaying);notify(briefPlaying?"Briefing paused.":"Demo briefing started. Audio playback is simulated.");}}>{briefPlaying?<Pause size={17}/>:<Play size={17}/>} {briefPlaying?"Pause briefing":"Play briefing"}</button><small>Audio playback is a UI demo. Connect a text-to-speech provider for real audio.</small></div></div></>}
        </div>
        <footer className="footer"><span>© 2026 Flowbuddy</span><span><span className="footer-dot"/> Demo workspace · Your data stays yours</span><button onClick={()=>setPage("Briefing")}><Volume2 size={14}/> Daily briefing</button></footer>
      </section>

      <nav className="mobile-nav">{[{name:"Home",icon:Home},{name:"Automations",icon:Zap},{name:"Speak",icon:Mic},{name:"Templates",icon:WandSparkles},{name:"More",icon:MoreHorizontal}].map((n,i)=><button key={n.name} className={`${page===n.name?"active":""} ${i===2?"mobile-mic":""}`} onClick={()=>i===2?startVoice():i===4?setPage("Settings"):setPage(n.name)}><n.icon size={i===2?22:19}/><span>{n.name}</span></button>)}</nav>

      <AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:18}}><CheckCircle2 size={18}/>{toast}</motion.div>}</AnimatePresence>
      <AnimatePresence>{showNew&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setShowNew(false)}><motion.div className="new-modal" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowNew(false)}><X size={18}/></button><div className="large-icon"><Sparkles size={23}/></div><h2>What should we automate?</h2><p>Write it like you’d tell a teammate. You can speak it too.</p><textarea autoFocus value={command} onChange={e=>setCommand(e.target.value)} placeholder="For example: Remind Ravi tomorrow at 5 PM to pay his pending bill."/><div className="modal-foot"><span><ShieldCheck size={14}/> You'll review before saving</span><button className="primary-btn" onClick={()=>{setShowNew(false);openPreview(command);}}>Build workflow <ArrowUpRight size={17}/></button></div></motion.div></motion.div>}</AnimatePresence>
    </main>
  );
}

type SpeechRecognitionLike = {
  lang: string; interimResults: boolean; resultIndex: number;
  onresult: ((event: {resultIndex:number;results:ArrayLike<ArrayLike<{transcript:string}> & {isFinal:boolean}>})=>void)|null;
  onerror: (()=>void)|null; onend: (()=>void)|null; start:()=>void; stop:()=>void;
};
function Metric({icon:Icon,label,value,trend,positive=false}:{icon:React.ElementType;label:string;value:string;trend:string;positive?:boolean}) {
  return <div className="metric-card"><div className="metric-top"><div className="metric-icon"><Icon size={18}/></div><MoreHorizontal size={18} className="muted"/></div><span>{label}</span><strong>{value}</strong><small className={positive?"positive":""}>{positive?<ArrowUpRight size={13}/>:<ArrowDownRight size={13}/>} {trend}</small></div>;
}
function PageTitle({eyebrow,title,subtitle,action}:{eyebrow:string;title:string;subtitle:string;action?:React.ReactNode}) {
  return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}
function ActivityList({items,expanded=false}:{items:ActivityItem[];expanded?:boolean}) {
  return <div className="activity-list">{items.map(item=><div className="activity-row" key={item.id}><div className={`activity-symbol ${item.status}`}>{item.status==="success"?<Check size={15}/>:item.status==="error"?<X size={15}/>:<Activity size={15}/>}</div><div className="activity-copy"><b>{item.title}</b><span>{item.detail}</span></div><time>{item.time}</time>{expanded&&<ChevronRight size={16} className="muted"/>}</div>)}</div>;
}
function WorkflowStep({number,label,value,detail}:{number:string;label:string;value:string;detail:string}) {
  return <div className="workflow-step"><span className="step-number">{number}</span><div><small>{label}</small><b>{value}</b><span>{detail}</span></div><CheckCircle2 size={18} className="step-check"/></div>;
}
function WorkflowCard({workflow,onToggle,onDelete,onEdit}:{workflow:Workflow;onToggle:()=>void;onDelete:()=>void;onEdit:()=>void}) {
  return <div className="workflow-card"><div className="workflow-card-icon"><Zap size={21}/></div><div className="workflow-card-main"><div className="workflow-card-title"><h3>{workflow.name}</h3><span className={`status-tag ${workflow.status.toLowerCase()}`}>{workflow.status}</span></div><p>{workflow.trigger} <span>·</span> {workflow.schedule} <span>·</span> {workflow.recipients} recipient{workflow.recipients===1?"":"s"}</p><div className="next-run"><Clock3 size={13}/> Next run: {workflow.status==="Paused"?"Paused":workflow.nextRun}</div></div><div className="workflow-card-actions"><button className="action-icon" onClick={onEdit} title="Edit"><Pencil size={16}/></button><button className="action-icon" onClick={onToggle} title={workflow.status==="Active"?"Pause":"Resume"}>{workflow.status==="Active"?<Pause size={16}/>:<Play size={16}/>}</button><button className="action-icon danger" onClick={onDelete} title="Delete"><Trash2 size={16}/></button></div></div>;
}
function EmptyState({title,desc}:{title:string;desc:string}) { return <div className="empty-state"><div><Bot size={28}/></div><h3>{title}</h3><p>{desc}</p></div>; }
function Toggle({defaultOn=false}:{defaultOn?:boolean}) { const [on,setOn]=useState(defaultOn); return <button className={`toggle ${on?"on":""}`} onClick={()=>setOn(!on)} aria-label="Toggle setting"><i/></button>; }
function SettingRow({title,desc,control}:{title:string;desc:string;control:React.ReactNode}) { return <div className="setting-row"><div><b>{title}</b><span>{desc}</span></div>{control}</div>; }
