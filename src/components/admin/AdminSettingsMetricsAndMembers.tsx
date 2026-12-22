/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useCommunityData } from '../../context/CommunityDataContext';
import { CommunityMetric } from '../../types';
import {
  Award,
  Check,
  CheckCircle2,
  Edit3,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';

export default function AdminSettingsMetricsAndMembers() {
  const {
    communityMetrics,
    saveCommunityMetrics,
    resetCommunityMetrics,
    autoResearchCommunityMetrics,
    autoReloadConfig,
    updateAutoReloadConfig,
    triggerManualReload
  } = useCommunityData();

  const [metricsState, setMetricsState] = useState<CommunityMetric[]>(communityMetrics);
  const [editingMetricId, setEditingMetricId] = useState<string | null>(null);
  const [isResearching, setIsResearching] = useState(false);
  const [metricsSuccessMsg, setMetricsSuccessMsg] = useState<string | null>(null);
  const [isReloading, setIsReloading] = useState(false);

  React.useEffect(() => {
    setMetricsState(communityMetrics);
  }, [communityMetrics]);

  const handleMetricChange = (id: string, field: keyof CommunityMetric, val: string) => {
    setMetricsState((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: val } : m))
    );
  };

  const handleSaveAllMetrics = async () => {
    await saveCommunityMetrics(metricsState);
    setEditingMetricId(null);
    setMetricsSuccessMsg('Community metrics saved and updated live.');
    setTimeout(() => setMetricsSuccessMsg(null), 4000);
  };

  const handleAutoResearch = async () => {
    setIsResearching(true);
    try {
      const researched = await autoResearchCommunityMetrics();
      setMetricsState(researched);
      setMetricsSuccessMsg('Census 2021 & Ward Council citations updated.');
      setTimeout(() => setMetricsSuccessMsg(null), 4500);
    } catch (e) {
      console.warn(e);
    } finally {
      setIsResearching(false);
    }
  };

  const handleResetDefaults = () => {
    resetCommunityMetrics();
    setMetricsSuccessMsg('Reset to official census defaults.');
    setTimeout(() => setMetricsSuccessMsg(null), 3500);
  };

  const handleTriggerReload = async () => {
    setIsReloading(true);
    await triggerManualReload();
    setTimeout(() => setIsReloading(false), 600);
  };

  return (
    <div className="space-y-6" id="admin-settings-metrics">
      {/* Community Key Metrics */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-black text-slate-900 font-poppins flex items-center gap-2">
              <Award className="w-5 h-5 text-red-600" />
              <span>Community Key Metrics</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit the 4 core figures shown across the Hero strip and homepage (population, wards, scholarship fund, and pride).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAutoResearch}
              disabled={isResearching}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 text-indigo-600 ${isResearching ? 'animate-spin' : ''}`} />
              <span>{isResearching ? 'Updating...' : 'Populate Census Citations'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAllMetrics}
              className="bg-[#003893] hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Metrics</span>
            </button>

            <button
              type="button"
              onClick={handleResetDefaults}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              title="Reset to official census defaults"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {metricsSuccessMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{metricsSuccessMsg}</span>
          </div>
        )}

        <div className="overflow-x-auto border border-slate-200 rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Metric Title</th>
                <th className="py-3 px-4">Value</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Subtitle</th>
                <th className="py-3 px-4">Source Citation</th>
                <th className="py-3 px-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metricsState.map((metric) => {
                const isEditing = editingMetricId === metric.id;
                return (
                  <tr key={metric.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={metric.title}
                          onChange={(e) => handleMetricChange(metric.id, 'title', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                        />
                      ) : (
                        <span className="font-bold text-slate-900">{metric.title}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {isEditing ? (
                        <input
                          type="text"
                          value={metric.value}
                          onChange={(e) => handleMetricChange(metric.id, 'value', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-black text-slate-900"
                        />
                      ) : (
                        <span className="text-sm font-black text-[#003893] bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100 inline-block">
                          {metric.value}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={metric.unit || ''}
                          onChange={(e) => handleMetricChange(metric.id, 'unit', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-700"
                        />
                      ) : (
                        <span className="text-slate-600">{metric.unit || '—'}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={metric.subtitle || ''}
                          onChange={(e) => handleMetricChange(metric.id, 'subtitle', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-700"
                        />
                      ) : (
                        <span className="text-slate-700">{metric.subtitle || '—'}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={metric.sourceCitation || ''}
                          onChange={(e) => handleMetricChange(metric.id, 'sourceCitation', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-700"
                        />
                      ) : (
                        <span className="text-[11px] text-slate-500 max-w-[200px] truncate block" title={metric.sourceCitation}>
                          {metric.sourceCitation || 'Community Archive'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={handleSaveAllMetrics}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingMetricId(metric.id)}
                          className="text-slate-500 hover:text-[#003893] p-1.5 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Edit metric"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compact Auto-Reload Preferences */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900 font-poppins flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 text-[#003893] ${isReloading ? 'animate-spin' : ''}`} />
              <span>Auto-Reload Preferences</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Control background refresh interval and audio notifications for new applications.
            </p>
          </div>
          <button
            type="button"
            onClick={handleTriggerReload}
            disabled={isReloading}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReloading ? 'animate-spin' : ''}`} />
            <span>{isReloading ? 'Refreshing...' : 'Refresh Now'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between gap-3 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-700">Auto-Reload</span>
            <button
              type="button"
              onClick={() => updateAutoReloadConfig({ enabled: !autoReloadConfig.enabled })}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                autoReloadConfig.enabled
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
            >
              {autoReloadConfig.enabled ? 'On' : 'Off'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-700">Interval</span>
            <select
              value={autoReloadConfig.intervalSeconds}
              onChange={(e) => updateAutoReloadConfig({ intervalSeconds: Number(e.target.value) })}
              className="bg-white text-slate-800 text-xs font-bold rounded-lg px-2 py-1 border border-slate-300 cursor-pointer focus:outline-none"
            >
              <option value="5">5s</option>
              <option value="10">10s</option>
              <option value="15">15s</option>
              <option value="30">30s</option>
              <option value="60">60s</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-700">Sound Alert</span>
            <button
              type="button"
              onClick={() => updateAutoReloadConfig({ soundAlert: !autoReloadConfig.soundAlert })}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                autoReloadConfig.soundAlert
                  ? 'bg-[#003893] text-white hover:bg-blue-900'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
            >
              {autoReloadConfig.soundAlert ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
