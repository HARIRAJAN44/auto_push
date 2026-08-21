'use client';

import { useState } from 'react';

export default function Home() {
  const [sourceRepo, setSourceRepo] = useState('');
  const [newRepoName, setNewRepoName] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const handleCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('Forking repository... This might take a minute.');

    try {
      const url = new URL(sourceRepo);
      const parts = url.pathname.split('/').filter(Boolean);
      
      if (parts.length < 2) {
        throw new Error('Invalid GitHub URL. Must be in the format https://github.com/owner/repo');
      }

      const owner = parts[0];
      const repo = parts[1].replace('.git', '');

      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/forks`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        body: JSON.stringify({
          name: newRepoName || undefined,
          default_branch_only: false
        }),
      });

      const data = await response.json();
      
      if (response.ok || response.status === 202) {
        setStatus(`✅ Success! The repository has been copied to your account at: ${data.html_url}`);
      } else {
        setStatus(`❌ Error: ${data.message || 'Failed to fork the repository'}`);
      }
    } catch (error: any) {
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* Background Animated Blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="max-w-4xl w-full z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Left Side: The Form */}
        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] relative">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-3xl pointer-events-none"></div>
          
          <h1 className="text-4xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
            Auto Repo Copier
          </h1>
          <p className="text-gray-400 mb-8 text-sm leading-relaxed">
            Instantly clone any public GitHub repository directly into your own GitHub account using the official API.
          </p>

          <form onSubmit={handleCopy} className="space-y-5">
            <div className="group">
              <label className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-blue-400 transition-colors">
                Public Source Repository URL
              </label>
              <input 
                type="url" 
                required
                value={sourceRepo}
                onChange={(e) => setSourceRepo(e.target.value)}
                placeholder="e.g., https://github.com/facebook/react"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all shadow-inner"
              />
            </div>
            
            <div className="group">
              <label className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-purple-400 transition-colors">
                New Repository Name <span className="text-gray-500 font-normal">(Optional)</span>
              </label>
              <input 
                type="text" 
                value={newRepoName}
                onChange={(e) => setNewRepoName(e.target.value)}
                placeholder="Leave blank to keep original name"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all shadow-inner"
              />
            </div>

            <div className="group">
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center justify-between group-focus-within:text-pink-400 transition-colors">
                <span>Personal Access Token</span>
              </label>
              <input 
                type="password" 
                required
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 transition-all shadow-inner font-mono text-sm"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full relative group overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : '🚀 Copy Repository Now'}
              </span>
            </button>
          </form>

          {status && (
            <div className={`mt-6 p-4 rounded-xl text-sm break-words border backdrop-blur-md transition-all animate-in fade-in slide-in-from-bottom-2 ${
              status.includes('Success') 
                ? 'bg-green-500/10 text-green-300 border-green-500/30' 
                : status.includes('Error') 
                  ? 'bg-red-500/10 text-red-300 border-red-500/30' 
                  : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
            }`}>
              {status.includes('http') ? (
                <span>
                  {status.split('at: ')[0]} at: <br/>
                  <a href={status.split('at: ')[1]} target="_blank" rel="noopener noreferrer" className="underline font-bold text-white hover:text-green-200 mt-1 inline-block">
                    {status.split('at: ')[1]}
                  </a>
                </span>
              ) : status}
            </div>
          )}
        </div>

        {/* Right Side: Instructions */}
        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl shadow-2xl h-full flex flex-col">
          <h2 className="text-2xl font-bold mb-6 flex items-center justify-between">
            How to use this tool
            <button 
              onClick={() => setShowInstructions(!showInstructions)}
              className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full transition-colors lg:hidden"
            >
              {showInstructions ? 'Hide' : 'Show'}
            </button>
          </h2>

          <div className={`space-y-6 ${!showInstructions && 'hidden lg:block'}`}>
            
            {/* Step 1 */}
            <div className="relative pl-8">
              <div className="absolute left-0 top-0 w-6 h-6 bg-blue-500/20 border border-blue-500/50 rounded-full flex items-center justify-center text-blue-400 font-bold text-xs">1</div>
              <h3 className="font-semibold text-gray-200 mb-1">Copy Target GitHub Link</h3>
              <p className="text-sm text-gray-400 mb-2">
                Find the public repository you want to copy (e.g., your teacher's code). Go to the repository page on GitHub and simply copy the URL from your browser's address bar.
              </p>
              <code className="text-xs bg-black/50 border border-white/5 px-2 py-1 rounded text-blue-300 block break-all">
                https://github.com/facebook/react
              </code>
            </div>

            {/* Step 2 */}
            <div className="relative pl-8">
              <div className="absolute left-0 top-0 w-6 h-6 bg-purple-500/20 border border-purple-500/50 rounded-full flex items-center justify-center text-purple-400 font-bold text-xs">2</div>
              <h3 className="font-semibold text-gray-200 mb-1">Get an Access Token (PAT)</h3>
              <p className="text-sm text-gray-400 mb-3">
                To allow this tool to copy the repository into your account, you need a Personal Access Token.
              </p>
              <ol className="text-sm text-gray-400 list-decimal pl-4 space-y-1.5 marker:text-gray-600">
                <li>Go to GitHub and click your profile picture (top right).</li>
                <li>Go to <span className="text-gray-300 font-medium">Settings</span> {'>'} <span className="text-gray-300 font-medium">Developer settings</span>.</li>
                <li>Click <span className="text-gray-300 font-medium">Personal access tokens</span> {'>'} <span className="text-gray-300 font-medium">Tokens (classic)</span>.</li>
                <li>Click <span className="text-gray-300 font-medium">Generate new token (classic)</span>.</li>
                <li>Give it a note (e.g., "Repo Copier").</li>
                <li>Under scopes, check the box next to <span className="text-white font-medium bg-white/10 px-1.5 rounded">repo</span>.</li>
                <li>Scroll down and click <span className="text-green-400 font-medium">Generate token</span>.</li>
                <li>Copy the string that starts with <code className="text-xs text-pink-300">ghp_...</code></li>
              </ol>
            </div>

            {/* Step 3 */}
            <div className="relative pl-8">
              <div className="absolute left-0 top-0 w-6 h-6 bg-pink-500/20 border border-pink-500/50 rounded-full flex items-center justify-center text-pink-400 font-bold text-xs">3</div>
              <h3 className="font-semibold text-gray-200 mb-1">Copy!</h3>
              <p className="text-sm text-gray-400">
                Paste the URL and your token into the form. You can optionally specify a new name for the repository. Click the button and wait a few seconds!
              </p>
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}
