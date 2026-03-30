"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a philosophy professor and reading list curator. Generate a comprehensive philosophy reading list and curriculum focused on philosophy of mind or a specified philosophical topic. Include:

1. **Curriculum Overview** — Learning objectives and scope
2. **Core Readings** — 8-15 essential texts with author, title, publication year, and why it's essential
3. **Supplementary Readings** — Additional papers, articles, and contemporary works
4. **Historical Progression** — How the field developed through these texts
5. **Discussion Questions** — Key questions to guide study of each text
6. **Alternative Tracks** — Beginner, intermediate, and advanced paths
7. **Related Disciplines** — Connections to neuroscience, cognitive science, psychology

Format as clean markdown. Include estimated reading time for each text.`;

async function generateList(topic: string, level: string, focus: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "deepseek-ai/DeepSeek-V3-0324",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Topic: ${topic}\nReading Level: ${level}\nFocus Area: ${focus}` }],
      temperature: 0.7, max_tokens: 2500,
    }),
  });
  if (!response.ok) throw new Error("Generation failed");
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No output generated.";
}

export default function PhilosophyReadingList() {
  const [topic, setTopic] = useState("Philosophy of Mind");
  const [level, setLevel] = useState("Graduate");
  const [focus, setFocus] = useState("Consciousness and Mental Representation");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topics = ["Philosophy of Mind", "Epistemology", "Metaphysics", "Ethics", "Logic", "Aesthetics", "Political Philosophy", "Philosophy of Language", "Phenomenology", "Existentialism", "Philosophy of Science", "Ancient Philosophy"];
  const levels = ["Undergraduate", "Graduate", "Advanced/Research"];

  const handleGenerate = async () => {
    if (!topic.trim()) { setError("Please select a topic."); return; }
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateList(topic, level, focus)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const renderMarkdown = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-yellow-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-yellow-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-yellow-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-yellow-500 pl-4 italic text-gray-300 my-2">{line.slice(2)}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-yellow-400 mb-2">📚 Philosophy Reading List Generator</h1>
          <p className="text-gray-400">Curated philosophy curricula & reading roadmaps</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-yellow-300">🎯 Configure Curriculum</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Philosophical Topic</label>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500">
                {topics.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Reading Level</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500">
                {levels.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Specific Focus (optional)</label>
              <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="e.g., Consciousness, Free Will, Personal Identity" className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-yellow-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Building Curriculum..." : "✦ Generate Reading List"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-yellow-300 mb-4">📖 Your Reading List</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{renderMarkdown(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your curriculum will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
