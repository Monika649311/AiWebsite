import React, { useRef } from "react";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { useState } from "react";
import {
  ArrowLeft,
  Code2,
  MessageSquare,
  Monitor,
  Rocket,
  Send,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Editor from "@monaco-editor/react";

const WebsiteEditor = () => {
  const { id } = useParams();
  const [website, setWebsite] = useState(null);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");

  const iframeRef = useRef(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  const [thinkingIndex, setThinkingIndex] = useState(0);
  const [showCode, setShowCode] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const navigate = useNavigate();

  const thinkingSteps = [
    "Understanding your request...",
    "Planning layout changes...",
    "Improving responsiveness...",
    "Applying animations...",
    "Finalizing update...",
  ];

  const handleUpdate = async () => {
    if (prompt) return;
    setUpdateLoading(true);
    const text = prompt;
    setPrompt("");
    setMessages((m) => [...m, { role: "user", content: prompt }]);
    try {
      const result = await axios.post(
        `${serverUrl}/api/website/update/${id}`,
        { prompt: text },
        { withCredentials: true },
      );
      console.log(result);
      setUpdateLoading(false);
      setMessages((m) => [...m, { role: "ai", content: result.data.message }]);
      setCode(result.data.code);
    } catch (error) {
      setUpdateLoading(false);
      console.log(error);
    }
  };

  const handleDeploy = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/website/deploy/${website._id}`,
        {
          withCredentials: true,
        },
      );

      window.open(`${result.data.url}`, "_blank");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (!updateLoading) return;
    const i = setInterval(() => {
      setThinkingIndex((i) => (i + 1) % thinkingSteps.length);
    }, 1200);
    return () => clearInterval(i);
  }, [updateLoading]);

  useEffect(() => {
    const handleGetWebsite = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/api/website/get-by-id/${id}`,
          { withCredentials: true },
        );
        setWebsite(result.data);
        setCode(result.data.latestCode);
        setMessages(result.data.conversation);
      } catch (error) {
        console.log(error);
        setError(error.response.data.message);
      }
    };
    handleGetWebsite();
  }, [id]);

  useEffect(() => {
    if (!iframeRef.current || !code) {
      return;
    }
    const blob = new Blob([code], { type: "text/html" });

    const url = URL.createObjectURL(blob);
    iframeRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [code]);

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-red-500">
        {error}
      </div>
    );
  }

  if (!website) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-red-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex bg-black text-white overflow-hidden">
      <aside className="w-83 hidden lg:flex flex-col border-r border-white/10 bg-black/80">
        <Header />

        <>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[80%] ${m.role === "user" ? "ml-auto" : "mr-auto"}`}
              >
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-white/90 text-black"
                      : "bg-white/5 border border-white/10 text-zinc-300"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {updateLoading && (
              <div className="max-w-[85%] mr-auto">
                <div className="px-4 py-2.5 rounded-2xl text-xs bg-white/5 border border-white/10 text-zinc-400 italic">
                  {thinkingSteps[thinkingIndex]}
                </div>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-white/20">
            <div className="flex gap-2">
              <input
                placeholder="Describe changes..."
                className="flex-1 resize-none rounded-2xl px-4 py-3 bg-white/5 border border-white/10 text-sm outline-none"
                onChange={(e) => setPrompt(e.target.value)}
                value={prompt}
              ></input>
              <button
                className="px-4 py-3 cursor-pointer rounded-4xl bg-linear-to-r from-indigo-600 to-purple-600 text-sm font-semibold hover:scale-105 transition text-black"
                disabled={updateLoading}
                onClick={handleUpdate}
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </>
      </aside>

      <div className="flex-1 flex flex-col">
        <div className="h-14 px-4 flex justify-between items-center border-b border-white/20 bg-black/80">
          <span className="text-xs text-zinc-400">Live Preview</span>
          <div className="flex gap-2">
            {website.deployed ? (
              ""
            ) : (
              <button
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-linear-to-r from-indigo-500 to-purple-500 text-sm font-semibold hover:scale-105 transition cursor-pointer"
                onClick={handleDeploy}
              >
                <Rocket size={14} className="text-red-600" />
                Deploy
              </button>
            )}

            <button className="p-2 lg:hidden" onClick={() => setShowChat(true)}>
              <MessageSquare size={18} />
            </button>

            <button className="p-2 cursor-pointer">
              <Code2 size={18} onClick={() => setShowCode(true)} />
            </button>
            <button className="p-2 cursor-pointer">
              <Monitor size={18} onClick={() => setShowFullPreview(true)} />
            </button>
          </div>
        </div>
        <iframe
          ref={iframeRef}
          className="flex-1 w-full bg-white"
          sandbox="allow-scripts allow-same-origin allow-forms"
        />
      </div>

      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-[9999] bg-black flex flex-col"
          >
            <Header />
            <>
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[80%] ${m.role === "user" ? "ml-auto" : "mr-auto"}`}
                  >
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-white/90 text-black"
                          : "bg-white/5 border border-white/10 text-zinc-300"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}

                {updateLoading && (
                  <div className="max-w-[85%] mr-auto">
                    <div className="px-4 py-2.5 rounded-2xl text-xs bg-white/5 border border-white/10 text-zinc-400 italic">
                      {thinkingSteps[thinkingIndex]}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 border-t border-white/20">
                <div className="flex gap-2">
                  <input
                    placeholder="Describe changes..."
                    className="flex-1 resize-none rounded-2xl px-4 py-3 bg-white/5 border border-white/10 text-sm outline-none"
                    onChange={(e) => setPrompt(e.target.value)}
                    value={prompt}
                  ></input>
                  <button
                    className="px-4 py-3 cursor-pointer rounded-4xl bg-linear-to-r from-indigo-600 to-purple-600 text-sm font-semibold hover:scale-105 transition text-black"
                    disabled={updateLoading}
                    onClick={handleUpdate}
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </>
            <button
              className="font-bold cursor-pointer absolute top-4 right-6 p-1.5"
              onClick={() => setShowChat(false)}
            >
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCode && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed inset-y-0 right-0 w-full lg:w-[45%] z-[9999] bg-[#1e1e1e] flex flex-col"
          >
            <div className="h-12 px-4 flex justify-between items-center border-b border-white/10 bg-[#1e1e1e] ">
              <span className="text-sm font-medium">index.html</span>
              <button onClick={() => setShowCode(false)}>
                <X size={18} className="font-semibold cursor-pointer" />
              </button>
            </div>

            <Editor
              theme="vs-dark"
              value={code}
              language="html"
              onChange={(v) => setCode(v)}
            ></Editor>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFullPreview && (
          <motion.div className="fixed inset-0 z-[9999] bg-black">
            <iframe
              className="w-full h-full bg-white "
              srcDoc={code}
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
            <button
              className="font-bold cursor-pointer absolute top-2 right-5 p-1.5 bg-black/90 rounded-2xl"
              onClick={() => setShowFullPreview(false)}
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
  function Header() {
    return (
      <div className="h-14 px-5 flex items-center border-b border-white/20">
        <button
          className="rounded-2xl p-2 hover:bg-white/10 transition flex-shrink-0"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
        </button>

        <span className="ml-1 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-semibold">
          {website?.title}
        </span>
      </div>
    );
  }
  // function Chat() {
  //   return (
  //     <>
  //       <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
  //         {messages.map((m, i) => (
  //           <div
  //             key={i}
  //             className={`max-w-[80%] ${m.role === "user" ? "ml-auto" : "mr-auto"}`}
  //           >
  //             <div
  //               className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
  //                 m.role === "user"
  //                   ? "bg-white/70 text-black"
  //                   : "bg-white/5 border border-white/10 text-zinc-300"
  //               }`}
  //             >
  //               {m.content}
  //             </div>
  //           </div>
  //         ))}
  //       </div>

  //       <div className="p-3 border-t border-white/20">
  //         <div className="flex gap-2">
  //           <input
  //             placeholder="Describe changes..."
  //             className="flex-1 resize-none rounded-2xl px-4 py-3 bg-white/5 border border-white/10 text-sm outline-none"
  //             onChange={(e) => setPrompt(e.target.value)}
  //             value={prompt}
  //           ></input>
  //           <button
  //             className="px-4 py-3 rounded-4xl bg-linear-to-r from-indigo-600 to-purple-600 text-sm font-semibold hover:scale-105 transition text-black"
  //             onClick={handleUpdate}
  //           >
  //             <Send size={20} />
  //           </button>
  //         </div>
  //       </div>
  //     </>
  //   );
  // }
};

export default WebsiteEditor;
