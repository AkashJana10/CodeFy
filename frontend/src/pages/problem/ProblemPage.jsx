import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { fetchProblemById, clearError } from "../../slicer/problemSlice";
import Editor from "@monaco-editor/react";
import LeftPanel from "./leftPanel/LeftPanel";
import EditorHeader from "./editor/EditorHeader";
import ConsolePanel from "./console/ConsolePanel";
import ErrorState from "./states/ErrorState";
import axiosClient from "../../utils/axiosClient";

const ProblemPage = () => {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const {
    currentProblem: problem,
    loading: problemLoading,
    error: problemError,
    operationLoading,
    operationError,
  } = useSelector((state) => state.problems);
  const dispatch = useDispatch();

  const [leftWidth, setLeftWidth] = useState(40);
  const [isDragging, setIsDragging] = useState(false);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [consoleOutput, setConsoleOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customTestCase, setCustomTestCase] = useState("");
  const [submissionResult, setSubmissionResult] = useState(null);
  const [activeTab, setActiveTab] = useState("console");
  const [consoleHeight, setConsoleHeight] = useState(10);
  const [isConsoleDragging, setIsConsoleDragging] = useState(false);
  const [leftPanelTab, setLeftPanelTab] = useState("description");
  const containerRef = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => {
    if (problemId) {
      dispatch(fetchProblemById(problemId));
    }
  }, [problemId, dispatch]);

  // Clear errors when component unmounts
  useEffect(() => {
    return () => {
      if (problemError || operationError) {
        dispatch(clearError());
      }
    };
  }, [problemError, operationError, dispatch]);

  // Set initial code when problem loads or language changes
  useEffect(() => {
    if (problem) {
      const initialCode =
        problem?.startCode?.find((code) => code.language === language)
          ?.initialCode || "// Write your solution here";
      setCode(initialCode);
    }
  }, [problem, language]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && containerRef.current) {
        const container = containerRef.current;
        const containerRect = container.getBoundingClientRect();
        const newLeftWidth =
          ((e.clientX - containerRect.left) / containerRect.width) * 100;

        if (newLeftWidth > 20 && newLeftWidth < 80) {
          setLeftWidth(newLeftWidth);
        }
      }

      if (isConsoleDragging && containerRef.current) {
        const container = containerRef.current;
        const containerRect = container.getBoundingClientRect();
        const newConsoleHeight =
          ((containerRect.bottom - e.clientY) / containerRect.height) * 100;

        if (newConsoleHeight > 10 && newConsoleHeight < 90) {
          setConsoleHeight(newConsoleHeight);
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsConsoleDragging(false);
    };

    if (isDragging || isConsoleDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isConsoleDragging]);

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleRunTest();
    });

    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => {
        handleSubmit();
      }
    );
  };

  const handleRunTest = async () => {
    if (!code.trim()) {
      setConsoleOutput("Please write some code first");
      setActiveTab("console");
      return;
    }

    setSubmissionResult(null);
    setIsRunning(true);
    setConsoleOutput("Running test cases...");
    setActiveTab("console");
    setConsoleHeight(35);

    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language,
      });

      const output = response?.data?.runResult?.status || "No output received";
      setConsoleOutput(formatOutput(output));
    } catch (error) {
      setConsoleOutput(
        `Error: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      setConsoleOutput("Please login to submit your solution");
      setActiveTab("console");
      return;
    }

    if (!code.trim()) {
      setConsoleOutput("Please write some code first");
      setActiveTab("console");
      return;
    }

    setIsSubmitting(true);
    setConsoleOutput("Submitting your solution...");
    setActiveTab("console");
    setConsoleHeight(35);

    try {
      const response = await axiosClient.post(
        `/submission/submit/${problemId}`,
        {
          code,
          language,
        }
      );

      setSubmissionResult(response?.data?.submittedResult);
      const output =
        response?.data?.submittedResult?.status ||
        `Submission Result: ${response?.data?.submittedResult}`;
      setConsoleOutput(formatOutput(output));
      
    } catch (error) {
      setConsoleOutput(
        `Submission Error: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatOutput = (output) => {
    if (typeof output === "object") {
      return JSON.stringify(output, null, 2);
    }
    return String(output);
  };

  const getStatusColor = (status) => {
    if (status === "Accepted") return "text-green-400";
    if (status === "Wrong Answer") return "text-red-400";
    if (status === "Time Limit Exceeded") return "text-yellow-400";
    if (status === "Runtime Error") return "text-red-400";
    return "text-gray-400";
  };

  // Use Redux loading and error states
  const isLoading = problemLoading || operationLoading;
  const hasError = problemError || operationError;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-white text-lg font-medium">Loading CodeFy...</p>
          </div>
        </div>
      </div>
    );
  }

  if (hasError || !problem) {
    return (
      <ErrorState
        error={hasError || "Problem not found"}
        navigate={navigate}
        onRetry={() => dispatch(fetchProblemById(problemId))}
      />
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-gradient-to-br from-gray-900 to-black mt-16">
      <div ref={containerRef} className="flex-1 flex relative overflow-hidden">
        {/* Left Panel */}
        <LeftPanel
          problem={problem}
          leftPanelTab={leftPanelTab}
          setLeftPanelTab={setLeftPanelTab}
          leftWidth={leftWidth}
        />
        <div
          className="w-1 bg-gray-800 hover:bg-blue-500 cursor-col-resize flex-shrink-0 transition-colors relative group"
          onMouseDown={() => setIsDragging(true)}
        >
          <div className="absolute inset-y-0 -left-1 -right-1" />
          <div className="absolute inset-y-0 left-1/2 transform -translate-x-1/2 w-0.5 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Right Panel - Code Editor and Console */}
        <div
          className="bg-gray-900 flex flex-col overflow-hidden"
          style={{ width: `${100 - leftWidth}%` }}
        >
          {/* Editor Header */}
          <EditorHeader
            language={language}
            onLanguageChange={handleLanguageChange}
            onRunTest={handleRunTest}
            onSubmit={handleSubmit}
            isRunning={isRunning}
            isSubmitting={isSubmitting}
          />

          {/* Code Editor Area */}
          <div
            className="flex-1 overflow-hidden"
            style={{ height: `${100 - consoleHeight}%` }}
          >
            <Editor
              height="100%"
              language={language === "c++" ? "cpp" : language}
              value={code}
              onChange={setCode}
              onMount={handleEditorDidMount}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 18,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 4,
                wordWrap: "on",
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                parameterHints: { enabled: true },
                scrollbar: {
                  vertical: "visible",
                  horizontal: "visible",
                  verticalScrollbarSize: 8,
                  horizontalScrollbarSize: 8,
                },
              }}
            />
          </div>

          {/* Horizontal Resizable Divider */}
          <div
            className="h-2 bg-gray-800 hover:bg-blue-500 cursor-row-resize flex-shrink-0 transition-colors relative group"
            style={{ width: "100%" }}
            onMouseDown={() => setIsConsoleDragging(true)}
          >
            <div className="absolute inset-x-0 -top-1 -bottom-1" />
            <div className="absolute inset-x-0 top-1/2 transform -translate-y-1/2 h-0.5 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Console Panel */}
          <ConsolePanel
            consoleHeight={consoleHeight}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            customTestCase={customTestCase}
            setCustomTestCase={setCustomTestCase}
            consoleOutput={consoleOutput}
            submissionResult={submissionResult}
            getStatusColor={getStatusColor}
            problem={problem}
          />
        </div>
      </div>
    </div>
  );
};

export default ProblemPage;
