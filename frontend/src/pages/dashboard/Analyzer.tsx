import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { analyzerAPI } from '@/services/api';
import { GlobeAltIcon, BoltIcon, MagnifyingGlassIcon, ShieldCheckIcon, EyeIcon, WrenchIcon, ExclamationTriangleIcon, CheckCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Analyzer() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: (urlToAnalyze: string) => analyzerAPI.analyze(urlToAnalyze),
    onSuccess: (res) => {
      setResult(res.data.result);
      toast.success('Analysis complete');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to analyze website');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      toast.error('URL must start with http:// or https://');
      return;
    }
    mutation.mutate(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreRingColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500 border-emerald-500';
    if (score >= 50) return 'text-amber-500 border-amber-500';
    return 'text-red-500 border-red-500';
  };

  return (
    <div className="space-y-6">
      <div className="max-w-3xl">
        <h1 className="text-2xl font-bold">Website Analyzer</h1>
        <p className="text-surface-500 text-sm mt-1 mb-6">Analyze any website for performance, accessibility, SEO, and security issues.</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <GlobeAltIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="url"
              required
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="input-base pl-10 h-12 text-lg"
            />
          </div>
          <button type="submit" disabled={mutation.isPending || !url} className="btn-primary px-8 h-12">
            {mutation.isPending ? (
              <><ArrowPathIcon className="w-5 h-5 animate-spin" /> Analyzing...</>
            ) : (
              <><MagnifyingGlassIcon className="w-5 h-5" /> Analyze</>
            )}
          </button>
        </form>
      </div>

      {mutation.isPending && (
        <div className="card p-12 flex flex-col items-center justify-center animate-pulse">
          <GlobeAltIcon className="w-16 h-16 text-primary-500 animate-spin-slow mb-4" />
          <h3 className="text-xl font-bold mb-2">Analyzing {url}...</h3>
          <p className="text-surface-500 text-center max-w-md">We are currently scanning the website for broken links, missing SEO tags, performance bottlenecks, and security headers. This may take up to a minute.</p>
        </div>
      )}

      {result && !mutation.isPending && (
        <div className="space-y-6 animate-fade-in">
          {/* Overall Scores */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Performance', score: result.scores.performance, icon: BoltIcon },
              { label: 'Accessibility', score: result.scores.accessibility, icon: EyeIcon },
              { label: 'SEO', score: result.scores.seo, icon: MagnifyingGlassIcon },
              { label: 'Best Practices', score: result.scores.bestPractices, icon: CheckCircleIcon },
              { label: 'Security', score: result.scores.security, icon: ShieldCheckIcon },
            ].map((stat, i) => (
              <div key={i} className="card p-4 flex flex-col items-center justify-center text-center">
                <div className={`w-16 h-16 rounded-full border-4 flex items-center justify-center mb-3 ${getScoreRingColor(stat.score)}`}>
                  <span className={`text-xl font-bold ${getScoreColor(stat.score)}`}>{stat.score}</span>
                </div>
                <h4 className="font-semibold text-sm mb-1">{stat.label}</h4>
                <stat.icon className={`w-4 h-4 ${getScoreColor(stat.score)}`} />
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Core Web Vitals */}
            <div className="card p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><BoltIcon className="w-5 h-5" /> Core Web Vitals</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-surface-200 dark:border-surface-700">
                  <div>
                    <span className="font-medium text-sm block">LCP (Largest Contentful Paint)</span>
                    <span className="text-xs text-surface-500">Loading performance</span>
                  </div>
                  <span className={`font-bold ${result.coreWebVitals.lcp < 2500 ? 'text-emerald-500' : 'text-amber-500'}`}>{result.coreWebVitals.lcp}ms</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-surface-200 dark:border-surface-700">
                  <div>
                    <span className="font-medium text-sm block">FID (First Input Delay)</span>
                    <span className="text-xs text-surface-500">Interactivity</span>
                  </div>
                  <span className={`font-bold ${result.coreWebVitals.fid < 100 ? 'text-emerald-500' : 'text-amber-500'}`}>{result.coreWebVitals.fid}ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium text-sm block">CLS (Cumulative Layout Shift)</span>
                    <span className="text-xs text-surface-500">Visual stability</span>
                  </div>
                  <span className={`font-bold ${result.coreWebVitals.cls < 0.1 ? 'text-emerald-500' : 'text-amber-500'}`}>{result.coreWebVitals.cls}</span>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="card p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><WrenchIcon className="w-5 h-5" /> Top Recommendations</h3>
              <ul className="space-y-3">
                {result.recommendations.map((rec: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <ExclamationTriangleIcon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <span className="text-surface-700 dark:text-surface-300">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Security Headers */}
            <div className="card p-6 lg:col-span-2">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><ShieldCheckIcon className="w-5 h-5" /> Security Headers</h3>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {result.securityHeaders.map((header: any, i: number) => (
                  <div key={i} className={`p-3 rounded-lg border ${header.present ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-900' : 'bg-red-50/50 border-red-200 dark:bg-red-900/10 dark:border-red-900'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      {header.present ? <CheckCircleIcon className="w-4 h-4 text-emerald-500" /> : <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />}
                      <span className="font-semibold text-sm">{header.header}</span>
                    </div>
                    {!header.present && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{header.recommendation}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
