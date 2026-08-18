import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Wand2,
  Loader2,
  ChevronDown,
  ChevronUp,
  CheckCircle as CheckCircleIcon,
  Target,
} from 'lucide-react';

import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';
import type { LearningRoadmap } from '../../lib/types';

interface Phase {
  phase: number;
  title: string;
  duration: string;
  topics: string[];
  projects: string[];
  resources: string[];
  milestone: string;
}

interface RoadmapContent {
  phases: Phase[];
}

export const LearningRoadmapPage: React.FC = () => {
  const { user, profile } = useAuth();

  const [roadmaps, setRoadmaps] = useState<LearningRoadmap[]>([]);
  const [activeRoadmap, setActiveRoadmap] =
    useState<LearningRoadmap | null>(null);

  const [config, setConfig] = useState({
    targetRole: '',
    timeframe: '6-month',
  });

  const [generating, setGenerating] = useState(false);

  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);

  const [openPhase, setOpenPhase] = useState<number | null>(0);

  const [view, setView] = useState<'list' | 'generate'>('list');

  /*
   * Load the user's roadmaps
   */
  useEffect(() => {
    if (user) {
      loadRoadmaps();
    }
  }, [user]);

  /*
   * Use profile target role when profile becomes available
   */
  useEffect(() => {
    if (profile?.target_role) {
      setConfig((prev) => ({
        ...prev,
        targetRole: profile.target_role ?? '',
      }));
    }
  }, [profile]);

  /*
   * Load roadmaps from Supabase
   */
  const loadRoadmaps = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('learning_roadmaps')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to load roadmaps:', error);

      setAlert({
        type: 'error',
        msg: 'Failed to load your roadmaps.',
      });

      return;
    }

    setRoadmaps(data ?? []);

    if (data && data.length > 0) {
      setActiveRoadmap(data[0]);
    }
  };

  /*
   * Safely parse Gemini response
   */
  const parseRoadmapResponse = (raw: string): RoadmapContent => {
    try {
      let cleaned = raw.trim();

      // Remove markdown code fences
      cleaned = cleaned
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      // Find JSON object if Gemini added extra text
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');

      if (start !== -1 && end !== -1) {
        cleaned = cleaned.substring(start, end + 1);
      }

      const parsed = JSON.parse(cleaned);

      if (
        parsed &&
        Array.isArray(parsed.phases) &&
        parsed.phases.length > 0
      ) {
        return {
          phases: parsed.phases.map((phase: any, index: number) => ({
            phase: Number(phase.phase) || index + 1,
            title: phase.title || `Phase ${index + 1}`,
            duration: phase.duration || '4 weeks',
            topics: Array.isArray(phase.topics)
              ? phase.topics
              : [],
            projects: Array.isArray(phase.projects)
              ? phase.projects
              : [],
            resources: Array.isArray(phase.resources)
              ? phase.resources
              : [],
            milestone: phase.milestone || 'Complete this phase',
          })),
        };
      }

      throw new Error('Invalid roadmap structure');
    } catch (error) {
      console.error('Roadmap parsing error:', error);

      /*
       * Fallback roadmap
       */
      return {
        phases: [
          {
            phase: 1,
            title: 'Foundation',
            duration: '4 weeks',
            topics: [
              'Programming fundamentals',
              'Core concepts',
              'Problem solving',
            ],
            projects: [
              'Build a beginner mini project',
            ],
            resources: [
              'Official documentation',
              'Online tutorials',
            ],
            milestone:
              'Complete the fundamentals and build one mini project',
          },
        ],
      };
    }
  };

  /*
   * Generate new roadmap
   */
  const generate = async () => {
    if (!user) {
      setAlert({
        type: 'error',
        msg: 'Please log in before generating a roadmap.',
      });
      return;
    }

    if (!config.targetRole.trim()) {
      setAlert({
        type: 'error',
        msg: 'Enter a target role.',
      });
      return;
    }

    setGenerating(true);
    setAlert(null);

    try {
      /*
       * Call Gemini
       */
      const raw = await geminiAI('generate_roadmap', {
        targetRole: config.targetRole.trim(),
        currentSkills: profile?.skills ?? [],
        timeframe: config.timeframe,
      });

      console.log('Gemini roadmap response:', raw);

      /*
       * Parse Gemini response
       */
      const parsed = parseRoadmapResponse(raw);

      /*
       * IMPORTANT:
       * user_id is explicitly added here.
       */
      const { data, error } = await supabase
        .from('learning_roadmaps')
        .insert({
          user_id: user.id,
          title: `${config.targetRole.trim()} Roadmap - ${config.timeframe}`,
          target_role: config.targetRole.trim(),
          content: parsed,
        })
        .select()
        .single();

      /*
       * IMPORTANT:
       * Check Supabase error.
       */
      if (error) {
        console.error('Roadmap database error:', error);

        throw new Error(
          error.message || 'Failed to save roadmap'
        );
      }

      if (!data) {
        throw new Error('Roadmap was not returned after saving.');
      }

      /*
       * Update UI immediately
       */
      setRoadmaps((prev) => [data, ...prev]);
      setActiveRoadmap(data);

      /*
       * Open first phase
       */
      setOpenPhase(0);

      /*
       * Return to roadmap list
       */
      setView('list');

      setAlert({
        type: 'success',
        msg: 'Roadmap generated and saved successfully!',
      });
    } catch (error) {
      console.error('Roadmap generation failed:', error);

      setAlert({
        type: 'error',
        msg:
          error instanceof Error
            ? error.message
            : 'Failed to generate roadmap.',
      });
    } finally {
      setGenerating(false);
    }
  };

  /*
   * Get phases safely
   */
  const phases: Phase[] =
    activeRoadmap?.content &&
    Array.isArray(activeRoadmap.content.phases)
      ? activeRoadmap.content.phases
      : [];

  return (
    <div className="space-y-6">

      {/* Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.msg}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Header / Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

        <div className="flex gap-2 overflow-x-auto pb-1">

          <button
            onClick={() => setView('list')}
            className={
              view === 'list'
                ? 'btn-primary text-sm py-2 whitespace-nowrap'
                : 'btn-ghost text-sm py-2 whitespace-nowrap'
            }
          >
            <BookOpen size={14} />
            My Roadmaps ({roadmaps.length})
          </button>

          <button
            onClick={() => setView('generate')}
            className={
              view === 'generate'
                ? 'btn-primary text-sm py-2 whitespace-nowrap'
                : 'btn-ghost text-sm py-2 whitespace-nowrap'
            }
          >
            <Wand2 size={14} />
            Generate New
          </button>

        </div>
      </div>

      {/* Generate View */}
      {view === 'generate' ? (

        <div className="max-w-lg mx-auto card space-y-4">

          <div className="text-center mb-2">

            <BookOpen
              size={28}
              className="text-primary-400 mx-auto mb-2"
            />

            <h3 className="text-white font-bold text-xl">
              Generate Learning Roadmap
            </h3>

            <p className="text-surface-400 text-sm">
              Get a personalized week-by-week study plan
            </p>

          </div>

          {/* Target Role */}
          <div>

            <label className="input-label">
              Target Role
            </label>

            <input
              type="text"
              value={config.targetRole}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  targetRole: e.target.value,
                }))
              }
              className="input"
              placeholder="Software Engineer, Data Scientist, ML Engineer..."
            />

          </div>

          {/* Timeframe */}
          <div>

            <label className="input-label">
              Timeframe
            </label>

            <div className="grid grid-cols-3 gap-2">

              {['3-month', '6-month', '1-year'].map((timeframe) => (

                <button
                  key={timeframe}
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      timeframe,
                    }))
                  }
                  className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                    config.timeframe === timeframe
                      ? 'bg-primary-600 text-white'
                      : 'bg-white/5 text-surface-300 hover:bg-white/10'
                  }`}
                >
                  {timeframe}
                </button>

              ))}

            </div>

          </div>

          {/* Generate */}
          <button
            onClick={generate}
            disabled={generating}
            className="btn-primary w-full justify-center"
          >

            {generating ? (
              <>
                <Loader2
                  size={14}
                  className="animate-spin"
                />
                Generating...
              </>
            ) : (
              <>
                <Wand2 size={14} />
                Generate Roadmap
              </>
            )}

          </button>

        </div>

      ) : (

        <div>

          {/* Existing Roadmaps */}
          {roadmaps.length > 1 && (

            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">

              {roadmaps.map((roadmap) => (

                <button
                  key={roadmap.id}
                  onClick={() => {
                    setActiveRoadmap(roadmap);
                    setOpenPhase(0);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeRoadmap?.id === roadmap.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-white/5 text-surface-300 hover:bg-white/10'
                  }`}
                >
                  {roadmap.title}
                </button>

              ))}

            </div>

          )}

          {/* Roadmap Display */}
          {activeRoadmap && phases.length > 0 ? (

            <div className="space-y-3">

              {/* Roadmap Header */}
              <div className="card mb-4">

                <h2 className="text-xl font-bold text-white">
                  {activeRoadmap.title}
                </h2>

                <p className="text-surface-400 text-sm mt-1">
                  Target: {activeRoadmap.target_role}
                </p>

                <div className="flex flex-wrap gap-2 mt-3">

                  <span className="badge-primary">
                    {phases.length} Phases
                  </span>

                  <span className="badge-info">
                    Personalized Plan
                  </span>

                </div>

              </div>

              {/* Timeline */}
              <div className="relative">

                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-white/10" />

                {phases.map((phase, index) => (

                  <div
                    key={`${phase.phase}-${index}`}
                    className="relative pl-14 mb-4"
                  >

                    {/* Phase Number */}
                    <div className="absolute left-3 top-3 w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold z-10">
                      {phase.phase}
                    </div>

                    {/* Phase Card */}
                    <div className="card hover:bg-white/10 transition-all">

                      <button
                        className="w-full text-left"
                        onClick={() =>
                          setOpenPhase(
                            openPhase === index
                              ? null
                              : index
                          )
                        }
                      >

                        <div className="flex items-center justify-between gap-3">

                          <div className="min-w-0">

                            <h3 className="text-white font-bold">
                              {phase.title}
                            </h3>

                            <p className="text-primary-400 text-xs mt-1">
                              {phase.duration}
                            </p>

                          </div>

                          <div className="flex items-center gap-2 shrink-0">

                            <span className="badge-success text-xs hidden sm:inline-flex">
                              {phase.milestone}
                            </span>

                            {openPhase === index ? (
                              <ChevronUp
                                size={14}
                                className="text-surface-400"
                              />
                            ) : (
                              <ChevronDown
                                size={14}
                                className="text-surface-400"
                              />
                            )}

                          </div>

                        </div>

                        {/* Mobile milestone */}
                        <span className="badge-success text-xs mt-2 sm:hidden inline-flex">
                          {phase.milestone}
                        </span>

                      </button>

                      {/* Phase Details */}
                      {openPhase === index && (

                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/10 pt-4">

                          {/* Topics */}
                          <div>

                            <p className="text-xs font-semibold text-surface-400 mb-2 uppercase tracking-wide">
                              Topics
                            </p>

                            <ul className="space-y-2">

                              {phase.topics?.length > 0 ? (

                                phase.topics.map((topic, index) => (

                                  <li
                                    key={index}
                                    className="text-xs text-surface-300 flex items-start gap-1.5"
                                  >
                                    <Target
                                      size={10}
                                      className="text-primary-400 mt-0.5 shrink-0"
                                    />

                                    <span>{topic}</span>
                                  </li>

                                ))

                              ) : (
                                <li className="text-xs text-surface-500">
                                  No topics provided
                                </li>
                              )}

                            </ul>

                          </div>

                          {/* Projects */}
                          <div>

                            <p className="text-xs font-semibold text-surface-400 mb-2 uppercase tracking-wide">
                              Projects
                            </p>

                            <ul className="space-y-2">

                              {phase.projects?.length > 0 ? (

                                phase.projects.map((project, index) => (

                                  <li
                                    key={index}
                                    className="text-xs text-surface-300 flex items-start gap-1.5"
                                  >
                                    <CheckCircleIcon
                                      size={10}
                                      className="text-accent-400 mt-0.5 shrink-0"
                                    />

                                    <span>{project}</span>
                                  </li>

                                ))

                              ) : (
                                <li className="text-xs text-surface-500">
                                  No projects provided
                                </li>
                              )}

                            </ul>

                          </div>

                          {/* Resources */}
                          <div>

                            <p className="text-xs font-semibold text-surface-400 mb-2 uppercase tracking-wide">
                              Resources
                            </p>

                            <ul className="space-y-2">

                              {phase.resources?.length > 0 ? (

                                phase.resources.map((resource, index) => (

                                  <li
                                    key={index}
                                    className="text-xs text-surface-300 flex items-start gap-1.5"
                                  >
                                    <BookOpen
                                      size={10}
                                      className="text-cyan-400 mt-0.5 shrink-0"
                                    />

                                    <span>{resource}</span>
                                  </li>

                                ))

                              ) : (
                                <li className="text-xs text-surface-500">
                                  No resources provided
                                </li>
                              )}

                            </ul>

                          </div>

                        </div>

                      )}

                    </div>

                  </div>

                ))}

              </div>

            </div>

          ) : (

            /* Empty State */
            <div className="card text-center py-16">

              <BookOpen
                size={48}
                className="text-surface-600 mx-auto mb-4"
              />

              <h3 className="text-white font-bold text-xl mb-2">
                No Roadmaps Yet
              </h3>

              <p className="text-surface-400 mb-6">
                Generate your first personalized learning roadmap
              </p>

              <button
                onClick={() => setView('generate')}
                className="btn-primary"
              >
                <Wand2 size={16} />
                Generate Roadmap
              </button>

            </div>

          )}

        </div>

      )}

    </div>
  );
};