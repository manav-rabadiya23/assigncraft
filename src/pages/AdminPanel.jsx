import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FaBug, FaList, FaGear, FaArrowLeft, FaRightFromBracket, FaChevronLeft, FaChevronRight, 
  FaCirclePlus, FaPaste, FaUpload, FaWandMagicSparkles, FaCircleCheck, FaCircleInfo, 
  FaXmark, FaTrash, 
  FaCopy, FaFilter, FaDownload, 
  FaTag, FaDumbbell, FaHashtag, FaCircle, FaSquare, FaLandmark, FaFont, 
  FaCircleDot, FaRobot, FaClipboardList, FaPen, FaFileLines, FaCode, FaLink
} from "react-icons/fa6";
import { exportErrors, getErrors, clearErrors } from "../utils/errorLogger";

// ============================================
// FORMAT TEMPLATES - SYNCED WITH PARSER LOGIC
// Each template matches a parser detection style
// ============================================
const FORMAT_TEMPLATES = [
  // ========================================
  // PARSER STYLE 1: EXPLICIT LABELS (Priority 1)
  // Matches: Q1, Q-1, Question 1, Que 1, Exercise 1, Experiment 2, Practical 3
  // ========================================
  {
    id: "explicit-question",
    name: "Explicit: Q1 / Question 1",
    description: "Questions with Q1, Q-1, Question 1, Que 1 labels",
    icon: <FaTag className="text-xl" />,
    category: "Explicit Labels",
    example: "Q1. What is Java?\nQ-2. Explain OOP.\nQuestion 3: What is inheritance?",
    detectionPatterns: [
      "^\\s*(?:q(?:uestion)?|que)\\s*(?:no\\.?\\s*)?[-.:]?\\s*(\\d+)\\s*[.)\\-:]?\\s*(.*)$"
    ],
    sampleQuestions: [
      { text: "What is Java?", options: [], answer: "" },
      { text: "Explain OOP.", options: [], answer: "" }
    ],
    enabled: true
  },
  {
    id: "explicit-exercise",
    name: "Explicit: Exercise / Experiment / Practical",
    description: "Questions with Exercise 1, Experiment 2, Practical 3 labels",
    icon: <FaDumbbell className="text-xl" />,
    category: "Explicit Labels",
    example: "Exercise 1: Write a program to add two numbers.\nExperiment 2: Test the sorting algorithm.\nPractical 3: Deploy the web app.",
    detectionPatterns: [
      "^\\s*(exercise|experiment|practical)\\s*(?:no\\.?\\s*)?(\\d+)\\s*[.)\\-:]?\\s*(.*)$"
    ],
    sampleQuestions: [
      { text: "Write a program to add two numbers.", options: [], answer: "" },
      { text: "Test the sorting algorithm with sample data.", options: [], answer: "" }
    ],
    enabled: true
  },

  // ========================================
  // PARSER STYLE 2: NUMBERED (Priority 2)
  // Matches: 1., 1), 1:, 1 -, 10.Text, bare 9.
  // ========================================
  {
    id: "numbered-dot",
    name: "Numbered: 1. / 1) / 1: / 1 -",
    description: "Standard numbered questions with dot, parenthesis, colon, or dash",
    icon: <FaHashtag className="text-xl" />,
    category: "Numbered",
    example: "1. What is Java?\n2) Explain OOP.\n3: What is inheritance?\n4 - What is polymorphism?",
    detectionPatterns: [
      "^\\s*(\\d{1,3})\\s*(?:\\)|\\.(?!\\d)|[:-]\\s)\\s*(.*)$"
    ],
    sampleQuestions: [
      { text: "What is Java?", options: [], answer: "" },
      { text: "Explain OOP concepts.", options: [], answer: "" }
    ],
    enabled: true
  },
  {
    id: "numbered-bare",
    name: "Numbered: Bare (9.)",
    description: "Bare numbered lines like '9.\nQuestion text on next line'",
    icon: <FaCircle className="text-xl" />,
    category: "Numbered",
    example: "9.\nWhat is the capital of France?\n10.\nExplain photosynthesis.",
    detectionPatterns: [
      "^\\s*(\\d{1,3})\\.\\s*$"
    ],
    sampleQuestions: [
      { text: "What is the capital of France?", options: [], answer: "Paris" },
      { text: "Explain photosynthesis.", options: [], answer: "" }
    ],
    enabled: true
  },

  // ========================================
  // PARSER STYLE 3: BRACKET (Priority 3)
  // Matches: (1), [2], (1.)
  // ========================================
  {
    id: "bracket-paren",
    name: "Bracket: (1) / (1.)",
    description: "Questions numbered with parentheses",
    icon: <FaCircle className="text-xl" />,
    category: "Bracket",
    example: "(1) What is HTML?\n(2) What is CSS?\n(3.) What is JavaScript?",
    detectionPatterns: [
      "^\\s*\\((\\d{1,3})[.)]?\\s*[.:-]?\\s*(.*)$"
    ],
    sampleQuestions: [
      { text: "What is HTML?", options: [], answer: "" },
      { text: "What is CSS?", options: [], answer: "" }
    ],
    enabled: true
  },
  {
    id: "bracket-square",
    name: "Bracket: [1] / [2]",
    description: "Questions numbered with square brackets",
    icon: <FaSquare className="text-xl" />,
    category: "Bracket",
    example: "[1] Define a class.\n[2] Explain inheritance.\n[3] What is polymorphism?",
    detectionPatterns: [
      "^\\s*\\[(\\d{1,3})\\]\\s*[.:-]?\\s*(.*)$"
    ],
    sampleQuestions: [
      { text: "Define a class.", options: [], answer: "" },
      { text: "Explain inheritance.", options: [], answer: "" }
    ],
    enabled: true
  },

  // ========================================
  // PARSER STYLE 4: ROMAN (Priority 4)
  // Matches: I., II), IV -
  // ========================================
  {
    id: "roman",
    name: "Roman Numerals: I. / II) / IV -",
    description: "Questions numbered with Roman numerals",
    icon: <FaLandmark className="text-xl" />,
    category: "Roman",
    example: "I. What is Java?\nII. Explain OOP.\nIII. What is inheritance?\nIV - Explain polymorphism.",
    detectionPatterns: [
      "^\\s*([IVXLCDM]{1,7})\\s*[.)\\-:]\\s+(.+)$"
    ],
    sampleQuestions: [
      { text: "What is Java?", options: [], answer: "" },
      { text: "Explain OOP concepts.", options: [], answer: "" }
    ],
    enabled: false
  },

  // ========================================
  // PARSER STYLE 5: LETTER (Priority 5)
  // Matches: a), (b), C., D)
  // ========================================
  {
    id: "letter",
    name: "Letter: a) / (b) / C. / D)",
    description: "Questions numbered with letters",
    icon: <FaFont className="text-xl" />,
    category: "Letter",
    example: "a) First question.\nb) Second question.\nc) Third question.",
    detectionPatterns: [
      "^\\(?([A-Za-z])(?:\\)|\\.)(?:\\s+(.*))?$"
    ],
    sampleQuestions: [
      { text: "First question.", options: [], answer: "" },
      { text: "Second question.", options: [], answer: "" }
    ],
    enabled: false
  },

  // ========================================
  // PARSER STYLE 6: BULLETS (Fallback)
  // Matches: •, ●, ▪, ◦, -, *
  // ========================================
  {
    id: "bullets",
    name: "Bullets: • / - / * (Fallback)",
    description: "Bulleted questions (fallback when no numbering detected)",
    icon: <FaCircleDot className="text-xl" />,
    category: "Fallback",
    example: "• Write a program to add two numbers.\n• Explain the concept of OOP.\n• Create a class for Student.",
    detectionPatterns: [
      "^[•●▪◦*-]\\s+"
    ],
    sampleQuestions: [
      { text: "Write a program to add two numbers.", options: [], answer: "" },
      { text: "Explain the concept of OOP.", options: [], answer: "" }
    ],
    enabled: false
  },

  // ========================================
  // PARSER STYLE 7: SMART FALLBACK (Fallback)
  // Task verbs: Write, Create, Explain, Define, etc.
  // ========================================
  {
    id: "smart-fallback",
    name: "Smart Fallback: Task Verbs",
    description: "Lines starting with task verbs (Write, Create, Explain, Define, etc.) or ending with ?",
    icon: <FaRobot className="text-xl" />,
    category: "Fallback",
    example: "Write a Python program to calculate factorial.\nCreate a class named Student with attributes.\nExplain the difference between list and tuple.\nWhat is inheritance in Python?",
    detectionPatterns: [
      "^(write|create|develop|demonstrate|explain|define|describe|calculate|accept|initialize|design|implement|find|display|show|access|compare|differentiate|derive|convert|check|print|read|enter|what|why|how|which|when|where|who|state|list|give|draw|discuss|prepare|illustrate|solve|prove|identify|mention|classify|construct|perform|use|store|given)\\b",
      "\\?\\s*$"
    ],
    sampleQuestions: [
      { text: "Write a Python program to calculate factorial.", options: [], answer: "" },
      { text: "Explain the difference between list and tuple.", options: [], answer: "" }
    ],
    enabled: false
  },

  // ========================================
  // CONTENT-BASED FORMATS (Detected after numbering)
  // These are applied AFTER numbering detection to categorize content
  // ========================================
  {
    id: "multiple-choice",
    name: "Multiple Choice (A/B/C/D)",
    description: "Questions with 4 options labeled A, B, C, D",
    icon: <FaClipboardList className="text-xl" />,
    category: "Content Type",
    example: "Q1. What is the capital of France?\nA) London\nB) Paris\nC) Berlin\nD) Madrid",
    detectionPatterns: [
      "^\\s*[A-D][\\.\\:\\)]\\s*.+"
    ],
    sampleQuestions: [
      { text: "What is 2+2?", options: ["A) 3", "B) 4", "C) 5", "D) 6"], answer: "B" },
      { text: "Capital of Japan?", options: ["A) Beijing", "B) Seoul", "C) Tokyo", "D) Bangkok"], answer: "C" }
    ],
    enabled: true
  },
  {
    id: "true-false",
    name: "True / False",
    description: "Statements marked as True or False",
    icon: <FaCircleCheck className="text-xl" />,
    category: "Content Type",
    example: "1. The Earth is flat. (False)\n2. Water boils at 100°C at sea level. (True)",
    detectionPatterns: [
      "(true|false)\\s*[\\(\\)]",
      "(t|f)\\s*[\\.\\:\\)]"
    ],
    sampleQuestions: [
      { text: "The Earth is flat.", answer: false },
      { text: "Water boils at 100°C at sea level.", answer: true }
    ],
    enabled: true
  },
  {
    id: "short-answer",
    name: "Short Answer / Fill in the Blank",
    description: "Questions requiring a short written answer",
    icon: <FaPen className="text-xl" />,
    category: "Content Type",
    example: "Q1. What is the capital of France?\nAnswer: Paris\n\nQ2. Fill in the blank: The largest planet is ___.\nAnswer: Jupiter",
    detectionPatterns: [
      "fill.?in.?the.?blank",
      "answer\\s*[:=]"
    ],
    sampleQuestions: [
      { text: "What is the capital of France?", answer: "Paris" },
      { text: "Fill in the blank: The largest planet is ___.", answer: "Jupiter" }
    ],
    enabled: true
  },
  {
    id: "essay",
    name: "Essay / Long Answer",
    description: "Long-form questions requiring detailed written responses",
    icon: <FaFileLines className="text-xl" />,
    category: "Content Type",
    example: "Essay 1: Discuss the impact of climate change on global agriculture. (500 words)\nEssay 2: Analyze the causes of World War I. (800 words)",
    detectionPatterns: [
      "(essay|discuss|analyze|explain|describe)",
      "word.?count"
    ],
    sampleQuestions: [
      { text: "Discuss the impact of climate change on global agriculture.", wordCount: 500 },
      { text: "Analyze the causes of World War I.", wordCount: 800 }
    ],
    enabled: false
  },
  {
    id: "coding",
    name: "Code Completion / Programming",
    description: "Programming questions with code snippets to complete or fix",
    icon: <FaCode className="text-xl" />,
    category: "Content Type",
    example: "Q1. Complete the function to reverse a string:\nfunction reverse(str) {\n  // TODO\n}\n\nQ2. Fix the bug in this loop:\nfor (let i = 0; i <= arr.length; i++) { console.log(arr[i]); }",
    detectionPatterns: [
      "function\\s+\\w+\\s*\\(",
      "(const|let|var)\\s+\\w+\\s*=",
      "=>",
      "return\\s",
      "class\\s+\\w+",
      "constructor\\s*\\(",
      "public\\s+",
      "private\\s+",
      "static\\s+",
      "extends\\s+",
      "implements\\s+"
    ],
    sampleQuestions: [
      { text: "Complete the function to reverse a string:", code: "function reverse(str) { \n  // TODO\n}" },
      { text: "Fix the bug in this loop:", code: "for (let i = 0; i <= arr.length; i++) { console.log(arr[i]); }" }
    ],
    enabled: true
  },
  {
    id: "matching",
    name: "Matching / Column Match",
    description: "Match items from two columns",
    icon: <FaLink className="text-xl" />,
    category: "Content Type",
    example: "Match the countries with their capitals:\n1. France → A) Tokyo\n2. Japan → B) Paris\n3. Germany → C) Berlin",
    detectionPatterns: [
      "^\\s*\\d+[\\.\\:\\)]\\s*.+\\s*[→→]\\s*.+",
      "match.?the.?following",
      "column\\s*[Aa]\\s*.?\\s*column\\s*[Bb]"
    ],
    sampleQuestions: [
      { text: "Match countries with capitals:", options: ["France → Paris", "Japan → Tokyo", "Germany → Berlin"], answer: "France→Paris, Japan→Tokyo, Germany→Berlin" }
    ],
    enabled: false
  }
];

const getInitialFormats = () => {
  const saved = localStorage.getItem("admin_formats");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const templateMap = new Map(FORMAT_TEMPLATES.map(t => [t.id, t]));
      const merged = parsed.map(f => {
        const template = templateMap.get(f.id);
        if (template) {
          return { ...template, ...f, enabled: f.enabled ?? template.enabled };
        }
        return f;
      });
      parsed.forEach(f => templateMap.delete(f.id));
      templateMap.forEach(t => merged.push(t));
      return merged;
    } catch {
      return FORMAT_TEMPLATES;
    }
  }
  return FORMAT_TEMPLATES;
};

function SidebarComponent({ sidebarOpen, setSidebarOpen, activeTab, setActiveTab }) {
  // Close sidebar on mobile when clicking outside
  const handleOverlayClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {sidebarOpen && window.innerWidth < 1024 && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 glass-sidebar transition-all duration-300 ${sidebarOpen ? "w-64" : "w-20"} lg:translate-x-0 ${!sidebarOpen && window.innerWidth < 1024 ? "-translate-x-full" : "translate-x-0"}`}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="flex items-center gap-3 p-4 border-b border-slate-200/50">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg">
              <img src="/assigncraft-logo.webp" alt="AssignCraft" className="h-full w-full object-cover" />
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold text-slate-900 truncate">Admin Panel</h1>
                <p className="text-xs text-slate-500 truncate">AssignCraft Administration</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Admin navigation">
            {[
              { id: "errors", label: "Error Logs", icon: "⚠️", desc: "Monitor and debug application errors" },
              { id: "formats", label: "Format Manager", icon: "📋", desc: "Manage question detection formats" },
              { id: "settings", label: "Settings", icon: "⚙️", desc: "Configure admin panel preferences" }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  sidebarOpen ? "justify-start" : "justify-center"
                } ${activeTab === item.id
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
              >
                <span className="text-lg">{item.icon}</span>
                {sidebarOpen && (
                  <div className="flex-1 text-left">
                    <span className="font-medium">{item.label}</span>
                    <p className="text-[10px] text-slate-400 truncate">{item.desc}</p>
                  </div>
                )}
              </button>
            ))}
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-slate-200/50 space-y-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition ${sidebarOpen ? "justify-start" : "justify-center"}`}
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {sidebarOpen ? (
                <>
                  <FaChevronLeft className="h-5 w-5 flex-shrink-0" />
                  <span className="font-medium">Collapse</span>
                </>
              ) : (
                <FaChevronRight className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={() => window.location.href = "/"}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition ${sidebarOpen ? "justify-start" : "justify-center"}`}
              title="Back to App"
            >
              <FaArrowLeft className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">Back to App</span>}
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("admin_logged_in");
                localStorage.removeItem("admin_logged_in_at");
                window.location.href = "/admin/login";
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50/80 hover:text-red-700 transition ${sidebarOpen ? "justify-start" : "justify-center"}`}
            title="Sign Out"
          >
            <FaRightFromBracket className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  </>
)
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("errors");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formats, setFormats] = useState(getInitialFormats);
  const [errorLogs, setErrorLogs] = useState([]);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [detectedFormat, setDetectedFormat] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("admin_formats", JSON.stringify(formats));
  }, [formats]);

  useEffect(() => {
    setErrorLogs(getErrors());
  }, []);

  const refreshErrorLogs = () => setErrorLogs(getErrors());

  const handleLogout = () => {
    localStorage.removeItem("admin_logged_in");
    localStorage.removeItem("admin_logged_in_at");
    navigate("/admin/login");
  };

  const toggleFormat = (id) => {
    setFormats(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  };

  const _deleteFormat = (id) => {
    if (window.confirm("Delete this format? This cannot be undone.")) {
      setFormats(prev => prev.filter(f => f.id !== id));
    }
  };

  const detectFormat = (text) => {
    const scores = formats.map(f => {
      let matches = 0;
      f.detectionPatterns.forEach(pattern => {
        const regex = new RegExp(pattern, "i");
        if (regex.test(text)) matches++;
      });
      return { format: f, score: matches };
    });
    const best = scores.reduce((a, b) => a.score > b.score ? a : b, { score: 0 });
    return best.score > 0 ? best.format : null;
  };

  const handlePasteAnalyze = () => {
    const format = detectFormat(pastedText);
    setDetectedFormat(format);
  };

  const handlePasteApply = () => {
    if (detectedFormat) {
      const lines = pastedText.split("\n").map(l => l.trim()).filter(Boolean);
      const questions = [];
      let currentQ = null;
      lines.forEach(line => {
        const match = line.match(/^(\d+[.:)]\s*|[-•*]\s*|[Qq]\d+[.:)]\s*)(.+)/);
        if (match) {
          if (currentQ) questions.push(currentQ);
          currentQ = { id: `q${Date.now()}-${Math.random().toString(36).slice(2,9)}`, text: match[2], options: [], answer: "" };
        } else if (currentQ) {
          currentQ.text += " " + line;
        }
      });
      if (currentQ) questions.push(currentQ);
      
      setFormats(prev => prev.map(f => 
        f.id === detectedFormat.id ? { ...f, questions: [...f.questions, ...questions] } : f
      ));
      setShowPasteModal(false);
      setPastedText("");
      setDetectedFormat(null);
    }
  };

  const _handlePdfUpload = (file) => {
    if (!file.type.includes("pdf")) {
      alert("Please upload a PDF file");
      return;
    }
    alert("PDF uploaded! In production, this would extract text using pdf.js and auto-detect format.");
  };

  const handleClosePasteModal = () => {
    setShowPasteModal(false);
    setPastedText("");
    setDetectedFormat(null);
  };

  const renderErrorLogsTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-xl">
              <FaBug className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Error Logs</h2>
              <p className="text-slate-500">Monitor and debug application errors</p>
            </div>
          </div>
          <span className="px-3 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-700">{errorLogs.length} errors</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportErrors} className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-300 bg-white/80 backdrop-blur-sm text-slate-700 hover:bg-slate-50/80 transition flex items-center gap-2">
            <FaDownload className="h-4 w-4" />
            Export Errors (JSON)
          </button>
          <button onClick={() => { if (confirm("Clear all error logs?")) { clearErrors(); refreshErrorLogs(); } }} className="px-4 py-2 text-sm font-semibold rounded-xl border border-red-300 bg-white/80 backdrop-blur-sm text-red-600 hover:bg-red-50/80 transition flex items-center gap-2">
            <FaTrash className="h-4 w-4" />
            Clear All
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {errorLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <div className="mx-auto h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <FaBug className="h-8 w-8 text-slate-300" />
            </div>
            <p className="text-lg font-medium text-slate-600 mb-1">No errors recorded yet</p>
            <p className="text-sm text-slate-400">Errors will appear here when they occur</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/50 backdrop-blur-sm border-b border-slate-200">
                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Context</th>
                  <th className="w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {errorLogs.map((error, index) => (
                  <tr key={error.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">{new Date(error.timestamp).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 max-w-md truncate" title={error.message}>{error.message}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono truncate max-w-xs" title={error.url}>{error.url}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{error.context ? JSON.stringify(error.context).slice(0, 50) + "..." : "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => { const err = errorLogs[index]; navigator.clipboard.writeText(`Error: ${err.message}\nStack: ${err.stack}\nURL: ${err.url}\nTime: ${err.timestamp}\nContext: ${JSON.stringify(err.context, null, 2)}`); }} className="text-xs text-indigo-600 hover:text-indigo-800 underline flex items-center gap-1">
                        <FaCopy className="h-3 w-3" />
                        Copy Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderFormatManagerTab = () => (
    <div className="space-y-6">
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-100 rounded-xl">
              <FaList className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Format Manager</h2>
              <p className="text-slate-500 mt-1">Manage question detection formats - enable what you need, paste questions to auto-detect</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => { setShowPasteModal(true); setPastedText(""); setDetectedFormat(null); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold text-sm hover:from-emerald-700 hover:to-emerald-800 transition shadow-lg shadow-emerald-600/30"><FaPaste className="h-5 w-5" /> Paste Questions → Auto-Detect</button>
          <button onClick={() => { }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm hover:from-indigo-700 hover:to-indigo-800 transition shadow-lg shadow-indigo-600/30"><FaUpload className="h-5 w-5" /> Upload PDF → Auto-Detect</button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search formats..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white/80 backdrop-blur-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white/80 backdrop-blur-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition"
        >
          <option value="all">All Categories</option>
          <option value="Explicit Labels">Explicit Labels</option>
          <option value="Numbered">Numbered</option>
          <option value="Bracket">Bracket</option>
          <option value="Roman">Roman</option>
          <option value="Letter">Letter</option>
          <option value="Fallback">Fallback</option>
          <option value="Content Type">Content Type</option>
        </select>
      </div>

      {/* Format Templates Grid */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><FaCircleInfo className="h-5 w-5 text-indigo-600" /> Parser Detection Styles (synced with questionParser.js)</h3>
        <div className="grid grid-cols-1 gap-4">
          {FORMAT_TEMPLATES
            .filter(t => {
              const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                   t.description.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
              return matchesSearch && matchesCategory;
            })
            .map(template => {
              const savedFormat = formats.find(f => f.id === template.id);
              const isEnabled = savedFormat?.enabled ?? template.enabled;
              const questionCount = savedFormat?.questions?.length || 0;
              return (
                <div key={template.id} className={`glass-card rounded-2xl p-5 border-2 transition-all duration-300 hover:shadow-xl ${isEnabled ? "border-indigo-300 bg-indigo-50/30 shadow-lg shadow-indigo-200/30" : "border-slate-200/50"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30">
                          <span className="text-3xl">{template.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-lg text-slate-900 truncate">{template.name}</h4>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isEnabled ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>
                              {isEnabled ? "Enabled" : "Disabled"}
                            </span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">{template.category}</span>
                          </div>
                          <p className="text-sm text-slate-500 mt-1">{template.description}</p>
                          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><FaCircleCheck className="h-3 w-3" /> {template.detectionPatterns.length} pattern(s)</span>
                            <span className="flex items-center gap-1"><FaCircleInfo className="h-3 w-3" /> {questionCount} sample Qs</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3 mt-3">
                        {template.sampleQuestions && template.sampleQuestions.length > 0 ? (
                          template.sampleQuestions.map((q, idx) => (
                            <div key={idx} className="p-3 bg-white/50 rounded-xl border border-slate-200/50">
                              <div className="flex items-start gap-2 mb-1">
                                <span className="text-xs font-semibold text-indigo-600 shrink-0">Q{idx + 1}.</span>
                                <span className="text-sm text-slate-700 flex-1">{q.text}</span>
                              </div>
                              {q.options && q.options.length > 0 && (
                                <div className="ml-5 mt-1 space-y-1">
                                  {q.options.map((opt, oIdx) => (
                                    <div key={oIdx} className="text-xs text-slate-600 font-mono bg-slate-50/50 px-2 py-0.5 rounded">{opt}</div>
                                  ))}
                                </div>
                              )}
                              {q.answer && (
                                <div className="ml-5 mt-1 text-xs text-emerald-600 font-semibold">
                                  Answer: {q.answer}
                                </div>
                              )}
                              {q.code && (
                                <div className="ml-5 mt-2 p-2 bg-slate-100 rounded-lg text-xs font-mono text-slate-700 overflow-x-auto whitespace-pre-wrap">
                                  {q.code}
                                </div>
                              )}
                              {q.wordCount && (
                                <div className="ml-5 mt-1 text-xs text-slate-500">
                                  Word count: {q.wordCount}
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="p-3 bg-slate-50/50 rounded-xl text-xs text-slate-600 font-mono max-h-32 overflow-y-auto whitespace-pre-wrap">
                            {template.example}
                          </div>
                        )}
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={isEnabled} onChange={() => toggleFormat(template.id)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div>
                      </label>
                      <button onClick={() => {
                        setFormats(prev => prev.map(f => f.id === template.id ? { ...f, questions: [...f.questions, ...template.sampleQuestions] } : f));
                      }} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50/80 transition border border-indigo-200 flex items-center gap-1">
                        <FaCirclePlus className="h-3 w-3" />
                        Add Sample Qs
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
        {FORMAT_TEMPLATES.filter(t => {
          const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                               t.description.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
          return matchesSearch && matchesCategory;
        }).length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <FaFilter className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <p className="text-lg font-medium text-slate-600 mb-1">No formats match your filters</p>
            <p className="text-sm text-slate-400">Try adjusting your search or category filter</p>
          </div>
        )}
      </div>

      {/* Paste Questions Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleClosePasteModal}>
          <div className="glass-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-200/50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2"><FaWandMagicSparkles className="h-6 w-6 text-indigo-600" /> Paste Questions → Auto-Detect Format</h3>
              <button onClick={handleClosePasteModal} className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100/50 rounded-xl transition"><FaXmark className="h-6 w-6" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Paste your questions here (any format)</label>
                <textarea rows={8} value={pastedText} onChange={e => setPastedText(e.target.value)} placeholder="Paste questions here...\n\nExample:\nQ1. What is the capital of France?\nA) London B) Paris C) Berlin D) Madrid\n\nQ2. True or False: The Earth is flat.\n\n1. Fill in the blank: The largest planet is ___." className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white/80 backdrop-blur-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition font-mono text-sm" />
                <p className="mt-2 text-xs text-slate-500">Supports: Multiple Choice (A/B/C/D), True/False, Numbered, Bulleted, Fill-in-the-blank, Essay, Code, Exercise</p>
              </div>
              <button onClick={handlePasteAnalyze} className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm hover:from-indigo-700 hover:to-indigo-800 transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"><FaWandMagicSparkles className="h-5 w-5" /> Analyze & Detect Format</button>
              
              {detectedFormat && (
                <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl animate-fade-in">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-xl"><FaCircleCheck className="h-5 w-5 text-emerald-600" /></div>
                    <div>
                      <p className="font-semibold text-emerald-800">Detected Format: {detectedFormat.name}</p>
                      <p className="text-sm text-emerald-700">{detectedFormat.description}</p>
                      <p className="text-xs text-emerald-600 mt-1">{detectedFormat.category}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-3">
                    <button onClick={handlePasteApply} className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold text-sm hover:from-emerald-700 hover:to-emerald-800 transition flex items-center justify-center gap-2"><FaCircleCheck className="h-4 w-4" /> Add Questions to "{detectedFormat.name}"</button>
                    <button onClick={() => { setDetectedFormat(null); setPastedText(""); }} className="px-4 py-2 rounded-xl border border-slate-300 bg-white/80 text-sm font-semibold text-slate-700 hover:bg-slate-50/80">Try Again</button>
                  </div>
                </div>
              )}
              
              <div className="pt-4 border-t border-slate-200/50 flex justify-end gap-3">
                <button onClick={handleClosePasteModal} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white/80 backdrop-blur-sm text-sm font-semibold text-slate-700 hover:bg-slate-50/80 transition">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Upload Placeholder */}
      <div className="pt-4">
        <div className="glass-card rounded-2xl p-6 text-center border-2 border-dashed border-slate-200/50">
          <FaUpload className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <p className="text-lg font-medium text-slate-600 mb-1">PDF Upload Coming Soon</p>
          <p className="text-sm text-slate-500">Upload a PDF and it will auto-detect format and extract questions</p>
        </div>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-100 rounded-xl"><FaGear className="h-5 w-5 text-indigo-600" /></div>
          <div><h2 className="text-xl font-bold text-slate-900">Settings</h2><p className="text-sm text-slate-500">Configure admin panel preferences</p></div>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl border border-slate-200/50">
            <div><h3 className="font-semibold text-slate-900">Auto-refresh Error Logs</h3><p className="text-sm text-slate-500">Automatically refresh error logs every 30 seconds</p></div>
            <label className="relative inline-flex items-center cursor-pointer"><input type="checkbox" className="sr-only peer" /><div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div></label>
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl border border-slate-200/50">
            <div><h3 className="font-semibold text-slate-900">Show Timestamps in UTC</h3><p className="text-sm text-slate-500">Display all timestamps in UTC instead of local time</p></div>
            <label className="relative inline-flex items-center cursor-pointer"><input type="checkbox" className="sr-only peer" /><div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div></label>
          </div>
          <div className="pt-4 border-t border-slate-200/50">
            <button onClick={handleLogout} className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold text-sm hover:from-red-700 hover:to-red-800 transition shadow-lg shadow-red-600/30 flex items-center justify-center gap-2"><FaRightFromBracket className="h-5 w-5" /> Sign Out</button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case "errors": return renderErrorLogsTab();
      case "formats": return renderFormatManagerTab();
      case "settings": return renderSettingsTab();
      default: return renderErrorLogsTab();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-600/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-indigo-600/10 to-transparent rounded-full blur-3xl" />
      </div>

      <SidebarComponent sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="transition-all duration-300 lg:ml-64">
        <header className="sticky top-0 z-30 glass-header">
          <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100/80 transition" aria-label="Toggle sidebar">
                <span>{sidebarOpen ? "◀" : "▶"}</span>
              </button>
              <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">Admin Panel</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-slate-500">Admin Panel</span>
              <button onClick={() => window.location.href = "/"} className="px-3 py-1.5 rounded-xl text-sm text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/80 transition flex items-center gap-1">
                <FaArrowLeft className="h-4 w-4" />
                Back to App
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="mb-8">
            {[
              { id: "errors", label: "Error Logs", icon: "⚠️", desc: "Monitor and debug application errors" },
              { id: "formats", label: "Format Manager", icon: "📋", desc: "Manage question detection formats - enable what you need, paste questions to auto-detect" },
              { id: "settings", label: "Settings", icon: "⚙️", desc: "Configure admin panel preferences" }
            ].map(item => (
              <div key={item.id} className={activeTab === item.id ? "block" : "hidden"}><div className="flex items-center gap-3 mb-2"><div className={`p-2 rounded-xl ${activeTab === item.id ? "bg-indigo-100" : "bg-slate-100"}`}><span className="text-2xl">{item.icon}</span></div><div><h2 className="text-2xl font-bold text-slate-900">{item.label}</h2><p className="text-slate-500">{item.desc}</p></div></div></div>
            ))}
          </div>
          <div className="animate-fade-in">{renderActiveTab()}</div>
        </div>
      </main>
    </div>
  );
}