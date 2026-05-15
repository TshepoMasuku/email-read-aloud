import { useState, useMemo, useEffect } from 'react';
import './index.css';

// Icons
const IconInbox = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>;
const IconPlay = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>;
const IconPause = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>;
const IconStop = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>;
const IconSave = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>;
const IconFilter = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>;

type Label = 'Work' | 'Personal' | 'Important' | 'Alerts';

interface Email {
  id: number;
  sender: string;
  subject: string;
  preview: string;
  fullText: string;
  timestamp: Date;
  isRead: boolean;
  labels: Label[];
}

const DUMMY_EMAILS: Email[] = [
  { 
    id: 1, 
    sender: "Firebase Team", 
    subject: "Welcome to Firebase!", 
    preview: "You have successfully created your new project...", 
    fullText: "You have successfully created your new project. Here are the next steps to get started with Cloud Firestore, Authentication, and Hosting.",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
    isRead: false,
    labels: ['Work', 'Important']
  },
  { 
    id: 2, 
    sender: "GitHub", 
    subject: "Security Alert: Vulnerability found", 
    preview: "We found a potential security vulnerability in your repository...", 
    fullText: "We found a potential security vulnerability in your repository dependencies. Please check your Dependabot alerts for more details.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    isRead: true,
    labels: ['Alerts', 'Important']
  },
  { 
    id: 3, 
    sender: "Alice Johnson", 
    subject: "Project Update Meeting", 
    preview: "Hi Team, let's sync up on the new design aesthetic at 3PM...", 
    fullText: "Hi Team,\n\nLet's sync up on the new design aesthetic at 3PM today. I will be sharing my screen to show the new interactive UI.\n\nBest,\nAlice",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    isRead: true,
    labels: ['Work']
  },
];

type SortOrder = 'newest' | 'oldest';
type ReadFilter = 'all' | 'unread' | 'read';

function App() {
  const [selectedEmailId, setSelectedEmailId] = useState<number | null>(1);
  const [emails, setEmails] = useState<Email[]>(DUMMY_EMAILS);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [readFilter, setReadFilter] = useState<ReadFilter>('all');
  const [authorFilter, setAuthorFilter] = useState<string>('');
  const [labelFilter, setLabelFilter] = useState<Label | ''>('');

  // TTS State
  const [isPlaying, setIsPlaying] = useState(false);

  // Derived filtered & sorted emails
  const filteredEmails = useMemo(() => {
    let result = emails;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(e => 
        e.subject.toLowerCase().includes(q) || 
        e.sender.toLowerCase().includes(q) || 
        e.fullText.toLowerCase().includes(q)
      );
    }

    if (readFilter !== 'all') {
      result = result.filter(e => readFilter === 'read' ? e.isRead : !e.isRead);
    }

    if (authorFilter) {
      result = result.filter(e => e.sender.toLowerCase() === authorFilter.toLowerCase());
    }

    if (labelFilter) {
      result = result.filter(e => e.labels.includes(labelFilter));
    }

    result.sort((a, b) => {
      if (sortOrder === 'newest') return b.timestamp.getTime() - a.timestamp.getTime();
      return a.timestamp.getTime() - b.timestamp.getTime();
    });

    return result;
  }, [emails, searchQuery, sortOrder, readFilter, authorFilter, labelFilter]);

  const selectedEmail = emails.find(e => e.id === selectedEmailId);

  // Unique authors for dropdown
  const uniqueAuthors = useMemo(() => Array.from(new Set(emails.map(e => e.sender))), [emails]);

  useEffect(() => {
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const handlePlayPause = () => {
    if (!selectedEmail) return;
    
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
    } else {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
      } else {
        const utterance = new SpeechSynthesisUtterance(`${selectedEmail.subject}. From ${selectedEmail.sender}. ${selectedEmail.fullText}`);
        utterance.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  return (
    <div className="flex h-screen w-screen bg-app-dark text-app-primary overflow-hidden transition-colors">
      
      {/* Sidebar */}
      <aside className="w-64 bg-app-card border-r border-app-border flex flex-col p-6 shadow-xl z-20">
        <div className="text-2xl font-bold bg-gradient-to-br from-indigo-400 to-purple-500 bg-clip-text text-transparent mb-10 flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="url(#grad1)">
            <defs>
              <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#818cf8"/>
                <stop offset="100%" stopColor="#a855f7"/>
              </linearGradient>
            </defs>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
          Email Aloud
        </div>
        
        <nav className="space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-app-hover text-indigo-400 border-l-4 border-indigo-500 transition-all font-medium">
            <IconInbox /> Inbox
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-app-secondary hover:bg-app-hover hover:text-app-primary hover:translate-x-1 transition-all font-medium">
            <IconSave /> Saved (PDFs)
          </button>
        </nav>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex bg-app-dark">
        
        {/* Email List Pane */}
        <section className="w-96 border-r border-app-border bg-app-dark flex flex-col z-10 shadow-lg">
          <div className="p-5 border-b border-app-border bg-app-card/50 backdrop-blur-md">
            <h2 className="text-xl font-bold mb-4">Inbox</h2>
            
            <input 
              type="text" 
              placeholder="Search emails..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-app-dark border border-app-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 transition-colors mb-3"
            />

            {/* Filter Controls Row */}
            <div className="flex flex-wrap gap-2 text-xs">
              <select 
                className="bg-app-dark border border-app-border rounded px-2 py-1 focus:outline-none"
                value={sortOrder} onChange={e => setSortOrder(e.target.value as SortOrder)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>

              <select 
                className="bg-app-dark border border-app-border rounded px-2 py-1 focus:outline-none"
                value={readFilter} onChange={e => setReadFilter(e.target.value as ReadFilter)}
              >
                <option value="all">Every Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>

              <select 
                className="bg-app-dark border border-app-border rounded px-2 py-1 focus:outline-none"
                value={authorFilter} onChange={e => setAuthorFilter(e.target.value)}
              >
                <option value="">Any Author</option>
                {uniqueAuthors.map(author => (
                  <option key={author} value={author}>{author}</option>
                ))}
              </select>

              <select 
                className="bg-app-dark border border-app-border rounded px-2 py-1 focus:outline-none"
                value={labelFilter} onChange={e => setLabelFilter(e.target.value as Label | '')}
              >
                <option value="">Any Label</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Important">Important</option>
                <option value="Alerts">Alerts</option>
              </select>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredEmails.length === 0 ? (
              <div className="text-center p-6 text-app-secondary text-sm">No emails match filters.</div>
            ) : filteredEmails.map(email => (
              <div 
                key={email.id} 
                className={`p-4 rounded-xl cursor-pointer transition-all border ${
                  selectedEmailId === email.id 
                    ? 'bg-app-card border-app-border shadow-md translate-x-1' 
                    : 'border-transparent hover:bg-app-hover'
                }`}
                onClick={() => {
                  setSelectedEmailId(email.id);
                  if(!email.isRead) {
                    setEmails(emails.map(e => e.id === email.id ? {...e, isRead: true} : e));
                  }
                }}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className={`font-semibold ${!email.isRead ? 'text-indigo-400' : 'text-app-primary'}`}>
                    {email.sender}
                  </div>
                  <div className="text-xs text-app-secondary">
                    {email.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
                <div className={`text-sm mb-2 truncate ${!email.isRead ? 'font-semibold text-gray-200' : 'font-medium text-app-secondary'}`}>
                  {email.subject}
                </div>
                <div className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                  {email.preview}
                </div>
                {email.labels.length > 0 && (
                  <div className="flex gap-1 mt-3">
                    {email.labels.map(l => (
                      <span key={l} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-app-dark border border-app-border text-gray-400">
                        {l}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Email Reader Pane */}
        {selectedEmail ? (
          <section className="flex-1 flex flex-col relative bg-app-dark">
            <div className="p-8 border-b border-app-border bg-app-dark/80 backdrop-blur-xl sticky top-0 z-10">
              <h1 className="text-3xl font-bold mb-4 tracking-tight">{selectedEmail.subject}</h1>
              <div className="flex items-center justify-between text-app-secondary">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                    {selectedEmail.sender[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-app-primary">{selectedEmail.sender}</div>
                    <div className="text-xs">{selectedEmail.timestamp.toLocaleString()}</div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {selectedEmail.labels.map(l => (
                    <span key={l} className="px-3 py-1 rounded-full bg-app-hover border border-app-border text-xs font-medium text-indigo-300">
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-8 overflow-y-auto flex-1 text-lg leading-relaxed text-gray-300 selection:bg-indigo-500/30">
              {selectedEmail.fullText.split('\n').map((line, i) => (
                <p key={i} className="mb-6">{line}</p>
              ))}
            </div>

            {/* TTS Floating Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-app-card/90 backdrop-blur-2xl border border-app-border shadow-2xl py-3 px-6 rounded-full flex items-center gap-6 z-20">
              <button 
                className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-app-hover transition-all"
                title="Stop Reading" 
                onClick={handleStop}
              >
                <IconStop />
              </button>
              
              <button 
                className="w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600 shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] hover:scale-105 active:scale-95 transition-all text-white"
                title="Play / Pause" 
                onClick={handlePlayPause}
              >
                {isPlaying ? <IconPause /> : <IconPlay />}
              </button>
              
              <button 
                className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-app-hover transition-all"
                title="Save as PDF" 
                onClick={async () => {
                  try {
                    // @ts-ignore
                    const res = await window.ipcRenderer.invoke('save-pdf', { title: selectedEmail.subject });
                    if(res.success) {
                      alert('PDF saved successfully at: ' + res.filePath);
                    } else if (!res.canceled) {
                      alert('Error saving PDF: ' + res.error);
                    }
                  } catch (e) {
                    console.error('IPC err:', e);
                  }
                }}
              >
                <IconSave />
              </button>
            </div>
          </section>
        ) : (
          <section className="flex-1 flex items-center justify-center bg-app-dark text-app-secondary">
            Select an email to read
          </section>
        )}
      </main>

    </div>
  );
}

export default App;
