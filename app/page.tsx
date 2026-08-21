'use client';

import { useState } from 'react';

export default function Home() {
  const [sourceRepo, setSourceRepo] = useState('');
  const [newRepoName, setNewRepoName] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('Forking repository... This might take a minute.');

    try {
      // Parse the GitHub URL
      // E.g., https://github.com/username/repo-name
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
        setStatus(`Success! The repository has been copied to your account at: ${data.html_url}`);
      } else {
        setStatus(`Error: ${data.message || 'Failed to fork the repository'}`);
      }
    } catch (error: any) {
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white p-8 font-[family-name:var(--font-geist-sans)] flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 blur-[100px] opacity-20 z-0"></div>
        <div className="relative z-10 bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-xl shadow-2xl">
          <h1 className="text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 text-center">Auto Repo Copier</h1>
          <p className="text-gray-400 text-center mb-8">Seamlessly duplicate any public GitHub repository to your own account.</p>

          <form onSubmit={handleCopy} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Public Source Repository URL</label>
              <input 
                type="url" 
                required
                value={sourceRepo}
                onChange={(e) => setSourceRepo(e.target.value)}
                placeholder="https://github.com/username/public-repo"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">New Repository Name (Optional)</label>
              <input 
                type="text" 
                value={newRepoName}
                onChange={(e) => setNewRepoName(e.target.value)}
                placeholder="Leave blank to use original name"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
              <p className="text-xs text-gray-500 mt-2">By default, it will use the same name as the original repository.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Your GitHub Personal Access Token (with repo scope)</label>
              <input 
                type="password" 
                required
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Copying Repository...' : 'Copy Repository Now'}
            </button>
          </form>

          {status && (
            <div className={`mt-6 p-4 rounded-xl text-center break-words ${status.includes('Success') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : status.includes('Error') ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
              {status.includes('http') ? (
                <span>
                  Success! Copied to <a href={status.split('at: ')[1]} target="_blank" rel="noopener noreferrer" className="underline font-bold text-blue-300">{status.split('at: ')[1]}</a>
                </span>
              ) : status}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
