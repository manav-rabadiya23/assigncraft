import { useState, useEffect, useCallback, Fragment } from "react";
import {
  Plus,
  Upload,
  WandSparkles,
  CheckCircle,
  Info,
  X,
  Trash2,
  Copy,
  Filter,
  Download,
  Tag,
  Dumbbell,
  Hash,
  Circle,
  Square,
  Landmark,
  Type,
  CircleDot,
  Bot,
  ClipboardList,
  Check,
  Pen,
  FileText,
  Code,
  Link,
  AlertTriangle,
  AlertCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Grid,
  List as ListIcon,
  Eye,
  EyeOff,
  PlusCircle,
  FileUp,
  RefreshCw,
  ArrowRight,
  Loader2,
  Maximize2,
  Minimize2,
  Settings,
  Shield
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useToast } from "../../hooks/useToast.jsx";
import { useAdminAuth } from "../../components/admin/AdminAuthContext";

const FORMAT_TEMPLATES = [
  {
    id: "explicit-question",
    name: "Explicit: Q1 / Question 1",
    description: "Questions with Q1, Q-1, Question 1, Que 1 labels",
    icon: "🔖",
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
    icon: "🏋️",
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
  {
    id: "numbered-dot",
    name: "Numbered: 1. / 1) / 1: / 1 -",
    description: "Standard numbered questions with dot, parenthesis, colon, or dash",
    icon: "🔢",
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
    icon: "🔢",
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
  {
    id: "bracket-paren",
    name: "Bracket: (1) / (1.)",
    description: "Questions numbered with parentheses",
    icon: "🔘",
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
    icon: "🔲",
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
  {
    id: "roman",
    name: "Roman Numerals: I. / II) / IV -",
    description: "Questions numbered with Roman numerals",
    icon: "🏛️",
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
  {
    id: "letter",
    name: "Letter: a) / (b) / C. / D)",
    description: "Questions numbered with letters",
    icon: "🔤",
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
  {
    id: "bullets",
    name: "Bullets: • / - / * (Fallback)",
    description: "Bulleted questions (fallback when no numbering detected)",
    icon: "•",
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
  {
    id: "smart-fallback",
    name: "Smart Fallback: Task Verbs",
    description: "Lines starting with task verbs (Write, Create, Explain, Define, etc.) or ending with ?",
    icon: "🤖",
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
  {
    id: "multiple-choice",
    name: "Multiple Choice (A/B/C/D)",
    description: "Questions with 4 options labeled A, B, C, D",
    icon: "📋",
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
    icon: "✅",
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
    icon: "✏️",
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
    icon: "📝",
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
    icon: "💻",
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
    icon: "🔗",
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

export default function FormatManager() {
  const { user } = useAdminAuth();
  const { toast } = useToast();
  const [formats, setFormats] = useState(getInitialFormats);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [detectedFormat, setDetectedFormat] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("priority");
  const [viewMode, setViewMode] = useState("cards");

  useEffect(() => {
    localStorage.setItem("admin_formats", JSON.stringify(formats));
  }, [formats]);

  const toggleFormat = useCallback((id) => {
    setFormats(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
    toast.success("Format toggled");
  }, []);

  const deleteFormat = useCallback((id) => {
    if (window.confirm("Delete this format? This cannot be undone.")) {
      setFormats(prev => prev.filter(f => f.id !== id));
      toast.success("Format deleted");
    }
  }, []);

  const duplicateFormat = useCallback((id) => {
    setFormats(prev => {
      const format = prev.find(f => f.id === id);
      if (!format) return prev;
      const newFormat = {
        ...format,
        id: `${format.id}-copy-${Date.now()}`,
        name: `${format.name} (Copy)`,
        enabled: false
      };
      return [...prev, newFormat];
    });
    toast.success("Format duplicated");
  }, []);

  const handlePasteAnalyze = useCallback(() => {
    if (!pastedText.trim()) {
      toast.error("Please paste some text first");
      return;
    }
    const detected = detectFormat(pastedText);
    if (detectedFormat) {
      toast.success(`Detected format: ${detectedFormat.name}`);
    } else {
      toast.error("Could not detect format. Try adjusting the text or selecting a format manually.");
    }
  }, [pastedText]);

  const handlePasteApply = useCallback(() => {
    if (!detectedFormat) return;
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
    toast.success(`Added ${questions.length} questions to ${detectedFormat.name}`);
  }, [pastedText, detectedFormat]);

  const handleFileUpload = (file) => {
    if (!file.type.includes("pdf")) {
      toast.error("Please upload a PDF file");
      return;
    }
    toast.info("PDF upload coming soon! For now, copy and paste the text content.");
    setShowUploadModal(false);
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

  const handleClosePasteModal = () => {
    setShowPasteModal(false);
    setPastedText("");
    setDetectedFormat(null);
  };

  const handleCloseUploadModal = () => {
    setShowUploadModal(false);
  };

  const addSampleQuestions = (template) => {
    setFormats(prev => prev.map(f =>
      f.id === template.id ? { ...f, questions: [...f.questions, ...template.sampleQuestions] } : f
    ));
    toast.success(`Added ${template.sampleQuestions.length} sample questions to ${template.name}`);
  };

  const formatCategories = [
    { id: "all", label: "All" },
    { id: "Explicit Labels", label: "Explicit Labels" },
    { id: "Numbered", label: "Numbered" },
    { id: "Bracket", label: "Bracket" },
    { id: "Roman", label: "Roman" },
    { id: "Letter", label: "Letter" },
    { id: "Fallback", label: "Fallback" },
    { id: "Content Type", label: "Content Type" }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Format Manager</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage question detection formats - toggle, configure, and test formats
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => { setPastedText(""); setDetectedFormat(null); setShowPasteModal(true); }}
            className="glass-button-primary px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2"
          >
            <WandSparkles className="h-5 w-5" />
            Paste Questions → Detect
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="glass-button-primary px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2"
            style={{background: 'linear-gradient(135deg, #4F46E5, #6366F1)'}}
          >
            <Upload className="h-5 w-5" />
            Upload PDF
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search formats by name, description..."
            className="glass-input pl-10 pr-4 py-2.5 w-full"
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="glass-input px-4 py-2.5 min-w-[180px]"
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
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="glass-input px-4 py-2.5 min-w-[180px]"
          >
            <option value="priority">Sort by Priority</option>
            <option value="name">Sort by Name</option>
            <option value="category">Sort by Category</option>
            <option value="enabled">Enabled First</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("cards")}
              className={`glass-button px-3 py-2 rounded-xl transition ${viewMode === "cards" ? "bg-blue-600 text-white border-transparent" : ""}`}
              aria-label="Card view"
            >
              <Grid className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`glass-button px-3 py-2 rounded-xl transition ${viewMode === "list" ? "bg-blue-600 text-white border-transparent" : ""}`}
              aria-label="List view"
            >
              <ListIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Format Templates Grid */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          Parser Detection Styles (synced with questionParser.js)
        </h3>
        <div className={viewMode === "cards" ? "grid grid-cols-1 gap-4" : "space-y-3"}>
          {FORMAT_TEMPLATES
            .filter(t => {
              const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                   t.description.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
              return matchesSearch && matchesCategory;
            })
            .sort((a, b) => {
              if (sortBy === "priority") return FORMAT_TEMPLATES.indexOf(a) - FORMAT_TEMPLATES.indexOf(b);
              if (sortBy === "name") return a.name.localeCompare(b.name);
              if (sortBy === "category") return a.category.localeCompare(b.category);
              if (sortBy === "enabled") return (b.enabled === a.enabled) ? 0 : b.enabled ? 1 : -1;
              return 0;
            })
            .map(template => {
              const savedFormat = formats.find(f => f.id === template.id);
              const format = savedFormat || template;
              const isEnabled = format.enabled;
              const questionCount = format.questions?.length || 0;

              return (
                <div key={template.id} className={`glass-card-hover rounded-2xl p-5 border-2 transition-all duration-300 ${format.enabled ? "border-blue-300 bg-blue-50/30 dark:bg-blue-900/20 shadow-lg shadow-blue-200/30" : "border-white/10"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
                          <span className="text-3xl">{template.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-lg text-gray-900 dark:text-white truncate">{template.name}</h4>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${format.enabled ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"}`}>
                              {format.enabled ? "Enabled" : "Disabled"}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{template.description}</p>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium glass-card">{template.category}</span>
                        </div>
                      </div>
                      <div className="p-3 bg-white/30 dark:bg-white/5 rounded-xl text-xs text-gray-600 dark:text-gray-400 font-mono max-h-32 overflow-y-auto whitespace-pre-wrap">
                        {template.example}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={format.enabled}
                          onChange={() => toggleFormat(template.id)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div>
                      </label>
                      <button
                        onClick={() => addSampleQuestions(template)}
                        className="glass-button-primary px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1"
                      >
                        <Plus className="h-3 w-3" />
                        Add Sample Qs
                      </button>
                      <button
                        onClick={() => duplicateFormat(template.id)}
                        className="glass-button px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" />
                        Duplicate
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3 mt-3">
                    {format.sampleQuestions && format.sampleQuestions.length > 0 ? (
                      format.sampleQuestions.map((q, idx) => (
                        <Fragment key={idx}>
                          <div className="flex items-start gap-2 mb-1">
                            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">Q{idx + 1}.</span>
                            <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{q.text}</span>
                          </div>
                          {q.options && q.options.length > 0 && (
                            <div className="ml-5 mt-1 space-y-1">
                              {q.options.map((opt, oIdx) => (
                                <div key={oIdx} className="text-xs text-gray-600 dark:text-gray-400 font-mono glass-card px-2 py-0.5 rounded">{opt}</div>
                              ))}
                            </div>
                          )}
                          {q.answer && (
                            <div className="ml-5 mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                              Answer: {q.answer}
                            </div>
                          )}
                          {q.code && (
                            <div className="ml-5 mt-2 p-2 glass-card rounded-lg text-xs font-mono text-gray-700 dark:text-gray-300 overflow-x-auto whitespace-pre-wrap">
                              {q.code}
                            </div>
                          )}
                          {q.wordCount && (
                            <div className="ml-5 mt-1 text-xs text-gray-500 dark:text-gray-400">
                              Word count: {q.wordCount}
                            </div>
                          )}
                        </Fragment>
                      ))
                    ) : (
                      <div className="p-3 bg-white/30 dark:bg-white/5 rounded-xl text-xs text-gray-600 dark:text-gray-400 font-mono max-h-32 overflow-y-auto whitespace-pre-wrap">
                        {template.example}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
        {FORMAT_TEMPLATES
          .filter(t => {
            const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 t.description.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
            return matchesSearch && matchesCategory;
          })
          .sort((a, b) => {
            if (sortBy === "priority") return FORMAT_TEMPLATES.indexOf(a) - FORMAT_TEMPLATES.indexOf(b);
            if (sortBy === "name") return a.name.localeCompare(b.name);
            if (sortBy === "category") return a.category.localeCompare(b.category);
            if (sortBy === "enabled") return (b.enabled === a.enabled) ? 0 : b.enabled ? 1 : -1;
            return 0;
          }).length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <AlertCircle className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-lg font-medium text-gray-600 dark:text-gray-300 mb-1">No formats match your filters</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">Try adjusting your search or category filter</p>
            </div>
          ) : null}
      </div>

      {/* Paste Questions Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm" onClick={handleClosePasteModal}>
          <div className="glass-modal rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <WandSparkles className="h-6 w-6 text-blue-600" />
                Paste Questions → Auto-Detect Format
              </h3>
              <button onClick={handleClosePasteModal} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/30 dark:hover:bg-white/10 rounded-xl transition"><X className="h-6 w-6" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Paste your questions here (any format)</label>
                <textarea
                  rows={8}
                  value={pastedText}
                  onChange={e => setPastedText(e.target.value)}
                  placeholder="Paste questions here...\n\nExample:\nQ1. What is the capital of France?\nA) London B) Paris C) Berlin D) Madrid\n\nQ2. True or False: The Earth is flat.\n\n1. Fill in the blank: The largest planet is ___."
                  className="glass-input w-full font-mono text-sm"
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Supports: Multiple Choice (A/B/C/D), True/False, Numbered, Bulleted, Fill-in-the-blank, Essay, Code, Exercise</p>
              </div>
              <button onClick={handlePasteAnalyze} className="glass-button-primary w-full px-4 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2">
                <WandSparkles className="h-5 w-5" />
                Analyze & Detect Format
              </button>

              {detectedFormat && (
                <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl animate-fade-in">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                      <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-emerald-800 dark:text-emerald-300">Detected Format: {detectedFormat.name}</p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-400">{detectedFormat.description}</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-1">{detectedFormat.category}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-3">
                    <button onClick={handlePasteApply} className="glass-button-primary flex-1 px-4 py-2 rounded-xl font-semibold text-sm flex items-center justify-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Add Questions to "{detectedFormat.name}"
                    </button>
                    <button onClick={() => { setDetectedFormat(null); setPastedText(""); }} className="glass-button px-4 py-2 rounded-xl text-sm font-semibold">Try Again</button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button onClick={handleClosePasteModal} className="glass-button px-4 py-2.5 rounded-xl text-sm font-semibold">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm" onClick={handleCloseUploadModal}>
          <div className="glass-modal rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Upload PDF</h3>
              <button onClick={handleCloseUploadModal} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/30 dark:hover:bg-white/10 rounded-xl transition"><X className="h-6 w-6" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Upload PDF file</label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={e => e.target.files[0] && handleFileUpload(e.target.files[0])}
                  className="glass-input w-full"
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Upload a PDF and it will auto-detect format and extract questions</p>
              </div>
              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button onClick={handleCloseUploadModal} className="glass-button px-4 py-2.5 rounded-xl text-sm font-semibold">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}