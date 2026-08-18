import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  MapPin,
  DollarSign,
  ExternalLink,
  Search,
  Building,
  Clock,
  Sparkles,
  GraduationCap,
  CheckCircle2,
  BookOpen,
  TrendingUp,
} from 'lucide-react';

import { supabase, geminiAI } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Job, Internship } from '../../lib/types';

type ListType = 'jobs' | 'internships';

interface ListingsProps {
  type: ListType;
}

/* =========================================================
   AI RECOMMENDATION TYPES
========================================================= */

interface AIRecommendation {
  // Internship response
  type?: string;
  role?: string;
  companies?: string[];
  why_suitable?: string;
  skills_to_learn?: string[];
  how_to_apply?: string;

  // Job response
  job_title?: string;
  department?: string;
  skills_required?: string[];
  match_percentage?: number;
  why_match?: string;
  career_path?: string | string[];

  // General/fallback
  title?: string;
  company?: string;
  location?: string;
  description?: string;
}

interface AIRecommendationResponse {
  recommendations?: AIRecommendation[];
}

/* =========================================================
   PARSE GEMINI RESPONSE
========================================================= */

const parseAIRecommendations = (
  response: string
): AIRecommendation[] => {
  try {
    if (!response || !response.trim()) {
      console.error('Gemini returned an empty response.');
      return [];
    }

    let cleaned = response.trim();

    /*
     * Remove markdown code blocks.
     *
     * Example:
     *
     * ```json
     * {
     *   ...
     * }
     * ```
     */
    cleaned = cleaned
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    /*
     * Find the first JSON object.
     */
    const start = cleaned.indexOf('{');

    if (start === -1) {
      /*
       * Gemini may sometimes return a direct array.
       */
      const arrayStart = cleaned.indexOf('[');

      if (arrayStart !== -1) {
        const arrayEnd = cleaned.lastIndexOf(']');

        if (arrayEnd !== -1) {
          try {
            const parsedArray = JSON.parse(
              cleaned.substring(
                arrayStart,
                arrayEnd + 1
              )
            );

            if (Array.isArray(parsedArray)) {
              return parsedArray;
            }
          } catch (error) {
            console.error(
              'Failed to parse JSON array:',
              error
            );
          }
        }
      }

      console.error(
        'No JSON object found in Gemini response:',
        cleaned
      );

      return [];
    }

    /*
     * Extract exactly one complete JSON object.
     *
     * This prevents errors such as:
     *
     * Unexpected non-whitespace character
     */
    let depth = 0;
    let inString = false;
    let escaped = false;
    let end = -1;

    for (
      let i = start;
      i < cleaned.length;
      i++
    ) {
      const char = cleaned[i];

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === '"') {
        inString = !inString;
        continue;
      }

      if (inString) {
        continue;
      }

      if (char === '{') {
        depth++;
      }

      if (char === '}') {
        depth--;

        if (depth === 0) {
          end = i;
          break;
        }
      }
    }

    if (end === -1) {
      console.error(
        'Incomplete JSON returned by Gemini:',
        cleaned
      );

      return [];
    }

    const jsonText = cleaned.substring(
      start,
      end + 1
    );

    console.log(
      'Extracted AI JSON:',
      jsonText
    );

    const parsed:
      | AIRecommendationResponse
      | AIRecommendation
      | AIRecommendation[] =
      JSON.parse(jsonText);

    /*
     * =====================================================
     * FORMAT 1
     *
     * {
     *   "recommendations": [...]
     * }
     * =====================================================
     */

    if (
      parsed &&
      !Array.isArray(parsed) &&
      Array.isArray(
        (parsed as AIRecommendationResponse)
          .recommendations
      )
    ) {
      return (
        (parsed as AIRecommendationResponse)
          .recommendations ?? []
      );
    }

    /*
     * =====================================================
     * FORMAT 2
     *
     * Single recommendation object:
     *
     * {
     *   "job_title": "Junior Python Developer",
     *   ...
     * }
     *
     * Your screenshot is returning this format.
     * =====================================================
     */

    if (
      parsed &&
      !Array.isArray(parsed) &&
      (
        (parsed as AIRecommendation).job_title ||
        (parsed as AIRecommendation).role ||
        (parsed as AIRecommendation).title
      )
    ) {
      return [
        parsed as AIRecommendation,
      ];
    }

    /*
     * =====================================================
     * FORMAT 3
     *
     * Direct array:
     *
     * [
     *   {...},
     *   {...}
     * ]
     * =====================================================
     */

    if (Array.isArray(parsed)) {
      return parsed;
    }

    console.error(
      'Unknown Gemini response format:',
      parsed
    );

    return [];
  } catch (error) {
    console.error(
      'Failed to parse AI recommendations:',
      error
    );

    return [];
  }
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export const Listings: React.FC<ListingsProps> = ({
  type,
}) => {
  const { profile } = useAuth();

  const [items, setItems] = useState<
    (Job | Internship)[]
  >([]);

  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);

  const [aiRecs, setAiRecs] = useState<
    AIRecommendation[]
  >([]);

  const [gettingRecs, setGettingRecs] =
    useState(false);

  const [aiError, setAiError] = useState('');

  const isJob = type === 'jobs';

  /* =========================================================
     LOAD ITEMS
========================================================= */

  useEffect(() => {
    loadItems();

    setAiRecs([]);
    setAiError('');
    setSearch('');
  }, [type]);

  const loadItems = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from(type)
        .select('*')
        .eq('is_active', true)
        .order('created_at', {
          ascending: false,
        });

      if (error) {
        console.error(
          `Failed to load ${type}:`,
          error
        );

        setItems([]);
        return;
      }

      setItems(data ?? []);
    } catch (error) {
      console.error(
        `Failed to load ${type}:`,
        error
      );

      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     AI RECOMMENDATIONS
========================================================= */

  const getAIRecs = async () => {
    setGettingRecs(true);
    setAiError('');
    setAiRecs([]);

    try {
      /*
       * Use different AI actions for jobs and internships.
       */
      const action =
        type === 'internships'
          ? 'internship_recommendation'
          : 'job_recommendations';

      console.log(
        'Requesting AI recommendation:',
        action
      );

      console.log(
        'User profile:',
        profile
      );

      const result = await geminiAI(action, {
        profile,
      });

      console.log(
        'Raw Gemini response:',
        result
      );

      /*
       * Parse Gemini response.
       */
      const recommendations =
        parseAIRecommendations(result);

      console.log(
        'Parsed recommendations:',
        recommendations
      );

      if (recommendations.length === 0) {
        throw new Error(
          'AI returned no recommendations.'
        );
      }

      setAiRecs(recommendations);
    } catch (error) {
      console.error(
        'AI recommendation error:',
        error
      );

      setAiError(
        'Unable to generate recommendations right now. Please try again.'
      );
    } finally {
      setGettingRecs(false);
    }
  };

  /* =========================================================
     SEARCH
========================================================= */

  const filtered = items.filter((item) => {
    const q = search
      .toLowerCase()
      .trim();

    if (!q) {
      return true;
    }

    return (
      item.title
        .toLowerCase()
        .includes(q) ||
      item.company
        .toLowerCase()
        .includes(q) ||
      (item.location ?? '')
        .toLowerCase()
        .includes(q)
    );
  });

  /* =========================================================
     CAREER PATH
========================================================= */

  const getCareerPath = (
    careerPath?: string | string[]
  ): string[] => {
    if (!careerPath) {
      return [];
    }

    if (Array.isArray(careerPath)) {
      return careerPath;
    }

    /*
     * Example:
     *
     * Junior Python Developer
     * ->
     * Python Developer
     * ->
     * Senior Software Engineer
     */

    return careerPath
      .split('->')
      .map((item) => item.trim())
      .filter(Boolean);
  };

  /* =========================================================
     PAGE
========================================================= */

  return (
    <div className="space-y-5 sm:space-y-6">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="space-y-3">

        <div>
          <h2 className="text-white text-lg sm:text-xl font-bold">
            {isJob
              ? 'Job Opportunities'
              : 'Internship Opportunities'}
          </h2>

          <p className="text-surface-400 text-xs sm:text-sm mt-1">
            {isJob
              ? 'Find jobs matching your skills and career goals.'
              : 'Find internships matching your skills and career goals.'}
          </p>
        </div>

        {/* SEARCH */}

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">

          <div className="relative flex-1 min-w-0">

            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="input pl-9 w-full"
              placeholder={
                isJob
                  ? 'Search jobs...'
                  : 'Search internships...'
              }
            />

          </div>

          {/* AI BUTTON */}

          <button
            onClick={getAIRecs}
            disabled={gettingRecs}
            className="btn-primary w-full sm:w-auto justify-center text-sm py-2.5 whitespace-nowrap disabled:opacity-60"
          >

            <Sparkles size={14} />

            {gettingRecs
              ? 'Getting Recommendations...'
              : 'AI Recommendations'}

          </button>

        </div>

      </div>

      {/* =====================================================
          AI ERROR
      ====================================================== */}

      {aiError && (

        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">

          <p className="text-red-400 text-xs sm:text-sm">
            {aiError}
          </p>

        </div>

      )}

      {/* =====================================================
          AI RECOMMENDATIONS
      ====================================================== */}

      {aiRecs.length > 0 && (

        <div className="space-y-3">

          <div className="flex items-center gap-2">

            <Sparkles
              size={17}
              className="text-primary-400"
            />

            <h3 className="text-primary-400 font-semibold text-sm sm:text-base">
              AI Personalized Recommendations
            </h3>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {aiRecs.map(
              (rec, index) => {

                /* =================================================
                   JOB RECOMMENDATION
                ================================================== */

                if (isJob) {

                  const jobTitle =
                    rec.job_title ??
                    rec.title ??
                    'Recommended Job';

                  const department =
                    rec.department ??
                    'Computer Science and Engineering';

                  const skills =
                    Array.isArray(
                      rec.skills_required
                    )
                      ? rec.skills_required
                      : [];

                  const match =
                    typeof rec.match_percentage ===
                    'number'
                      ? rec.match_percentage
                      : null;

                  const whyMatch =
                    rec.why_match ??
                    rec.why_suitable ??
                    '';

                  const careerPath =
                    getCareerPath(
                      rec.career_path
                    );

                  return (

                    <div
                      key={`job-${index}`}
                      className="card border-primary-500/20 bg-primary-500/5 hover:bg-primary-500/10 transition-all"
                    >

                      {/* JOB HEADER */}

                      <div className="flex items-start gap-3 mb-4">

                        <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-primary-500/15 flex items-center justify-center">

                          <Briefcase
                            size={19}
                            className="text-primary-400"
                          />

                        </div>

                        <div className="min-w-0 flex-1">

                          <span className="text-[11px] sm:text-xs text-primary-400 font-medium">
                            {department}
                          </span>

                          <h3 className="text-white font-bold text-sm sm:text-base mt-0.5 break-words">
                            {jobTitle}
                          </h3>

                        </div>

                        {/* MATCH */}

                        {match !== null && (

                          <div className="shrink-0 text-center">

                            <div className="text-green-400 font-bold text-sm">
                              {match}%
                            </div>

                            <div className="text-[9px] text-surface-500">
                              MATCH
                            </div>

                          </div>

                        )}

                      </div>

                      {/* MATCH BAR */}

                      {match !== null && (

                        <div className="mb-4">

                          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">

                            <div
                              className="h-full bg-primary-500 rounded-full transition-all"
                              style={{
                                width: `${Math.min(
                                  Math.max(
                                    match,
                                    0
                                  ),
                                  100
                                )}%`,
                              }}
                            />

                          </div>

                        </div>

                      )}

                      {/* WHY MATCH */}

                      {whyMatch && (

                        <div className="mb-4">

                          <div className="flex items-center gap-1.5 mb-1.5">

                            <CheckCircle2
                              size={13}
                              className="text-green-400"
                            />

                            <p className="text-xs font-semibold text-surface-300">
                              Why this matches you
                            </p>

                          </div>

                          <p className="text-xs sm:text-sm text-surface-400 leading-relaxed">
                            {whyMatch}
                          </p>

                        </div>

                      )}

                      {/* SKILLS */}

                      {skills.length > 0 && (

                        <div className="mb-4">

                          <div className="flex items-center gap-1.5 mb-2">

                            <BookOpen
                              size={13}
                              className="text-cyan-400"
                            />

                            <p className="text-xs font-semibold text-surface-300">
                              Required Skills
                            </p>

                          </div>

                          <div className="flex flex-wrap gap-1.5">

                            {skills.map(
                              (
                                skill,
                                skillIndex
                              ) => (

                                <span
                                  key={
                                    skillIndex
                                  }
                                  className="tag text-xs"
                                >
                                  {skill}
                                </span>

                              )
                            )}

                          </div>

                        </div>

                      )}

                      {/* CAREER PATH */}

                      {careerPath.length >
                        0 && (

                        <div className="border-t border-white/10 pt-3">

                          <div className="flex items-center gap-1.5 mb-2">

                            <TrendingUp
                              size={13}
                              className="text-primary-400"
                            />

                            <p className="text-xs font-semibold text-surface-300">
                              Career Path
                            </p>

                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">

                            {careerPath.map(
                              (
                                step,
                                stepIndex
                              ) => (

                                <React.Fragment
                                  key={
                                    stepIndex
                                  }
                                >

                                  <span className="text-xs text-surface-400">
                                    {step}
                                  </span>

                                  {stepIndex <
                                    careerPath.length -
                                      1 && (

                                    <span className="text-primary-400">
                                      →
                                    </span>

                                  )}

                                </React.Fragment>

                              )
                            )}

                          </div>

                        </div>

                      )}

                    </div>

                  );
                }

                /* =================================================
                   INTERNSHIP RECOMMENDATION
                ================================================== */

                const role =
                  rec.role ??
                  rec.title ??
                  'Recommended Internship';

                const companies =
                  rec.companies ??
                  (rec.company
                    ? [rec.company]
                    : []);

                const skills =
                  Array.isArray(
                    rec.skills_to_learn
                  )
                    ? rec.skills_to_learn
                    : [];

                const whySuitable =
                  rec.why_suitable ??
                  '';

                const howToApply =
                  rec.how_to_apply ??
                  '';

                return (

                  <div
                    key={`internship-${index}`}
                    className="card border-primary-500/20 bg-primary-500/5 hover:bg-primary-500/10 transition-all"
                  >

                    {/* INTERNSHIP HEADER */}

                    <div className="flex items-start gap-3 mb-4">

                      <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-primary-500/15 flex items-center justify-center">

                        <GraduationCap
                          size={19}
                          className="text-primary-400"
                        />

                      </div>

                      <div className="min-w-0 flex-1">

                        <span className="text-[11px] sm:text-xs text-primary-400 font-medium">
                          {rec.type ??
                            'Internship Recommendation'}
                        </span>

                        <h3 className="text-white font-bold text-sm sm:text-base mt-0.5 break-words">
                          {role}
                        </h3>

                      </div>

                    </div>

                    {/* COMPANIES */}

                    {companies.length >
                      0 && (

                      <div className="mb-4">

                        <p className="text-xs text-surface-500 mb-2">
                          Recommended Companies
                        </p>

                        <div className="flex flex-wrap gap-1.5">

                          {companies.map(
                            (
                              company,
                              companyIndex
                            ) => (

                              <span
                                key={
                                  companyIndex
                                }
                                className="tag text-xs"
                              >

                                <Building
                                  size={10}
                                />

                                {company}

                              </span>

                            )
                          )}

                        </div>

                      </div>

                    )}

                    {/* WHY SUITABLE */}

                    {whySuitable && (

                      <div className="mb-4">

                        <div className="flex items-center gap-1.5 mb-1.5">

                          <CheckCircle2
                            size={13}
                            className="text-green-400"
                          />

                          <p className="text-xs font-semibold text-surface-300">
                            Why this is suitable
                          </p>

                        </div>

                        <p className="text-xs sm:text-sm text-surface-400 leading-relaxed">
                          {whySuitable}
                        </p>

                      </div>

                    )}

                    {/* SKILLS TO LEARN */}

                    {skills.length > 0 && (

                      <div className="mb-4">

                        <div className="flex items-center gap-1.5 mb-2">

                          <BookOpen
                            size={13}
                            className="text-cyan-400"
                          />

                          <p className="text-xs font-semibold text-surface-300">
                            Skills to Learn
                          </p>

                        </div>

                        <div className="flex flex-wrap gap-1.5">

                          {skills.map(
                            (
                              skill,
                              skillIndex
                            ) => (

                              <span
                                key={
                                  skillIndex
                                }
                                className="tag text-xs"
                              >
                                {skill}
                              </span>

                            )
                          )}

                        </div>

                      </div>

                    )}

                    {/* HOW TO APPLY */}

                    {howToApply && (

                      <div className="border-t border-white/10 pt-3">

                        <p className="text-xs font-semibold text-surface-300 mb-1">
                          How to Apply
                        </p>

                        <p className="text-xs text-surface-400 leading-relaxed">
                          {howToApply}
                        </p>

                      </div>

                    )}

                  </div>

                );
              }
            )}

          </div>

        </div>

      )}

      {/* =====================================================
          LISTING COUNT
      ====================================================== */}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-surface-400">

        <span>
          {filtered.length} {type} found
        </span>

        <span className="hidden sm:inline">
          |
        </span>

        <span>
          Active listings only
        </span>

      </div>

      {/* =====================================================
          LOADING
      ====================================================== */}

      {loading ? (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {[...Array(6)].map(
            (_, index) => (

              <div
                key={index}
                className="skeleton h-56 rounded-2xl"
              />

            )
          )}

        </div>

      ) : (

        /* ===================================================
           NORMAL JOB / INTERNSHIP CARDS
        ==================================================== */

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {filtered.map((item) => {

            const job = isJob
              ? (item as Job)
              : null;

            const intern = !isJob
              ? (item as Internship)
              : null;

            return (

              <div
                key={item.id}
                className="card hover:bg-white/10 transition-all hover:-translate-y-1 group"
              >

                {/* HEADER */}

                <div className="flex items-start justify-between gap-2 mb-3">

                  <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/10 flex items-center justify-center">

                    <Building
                      size={18}
                      className="text-primary-400"
                    />

                  </div>

                  <span
                    className={`badge text-xs ${
                      isJob
                        ? 'badge-info'
                        : 'badge-success'
                    }`}
                  >

                    {isJob
                      ? job?.job_type?.replace(
                          '_',
                          ' '
                        )
                      : intern?.duration}

                  </span>

                </div>

                {/* TITLE */}

                <h3 className="text-white font-bold mb-1 break-words">
                  {item.title}
                </h3>

                {/* COMPANY */}

                <p className="text-primary-400 font-medium text-sm mb-3">
                  {item.company}
                </p>

                {/* DETAILS */}

                <div className="space-y-1.5 mb-4">

                  {item.location && (

                    <div className="flex items-start gap-1.5 text-xs text-surface-400">

                      <MapPin
                        size={10}
                        className="mt-0.5 shrink-0"
                      />

                      <span>
                        {item.location}
                      </span>

                    </div>

                  )}

                  {isJob &&
                    job?.salary_range && (

                      <div className="flex items-start gap-1.5 text-xs text-accent-400">

                        <DollarSign
                          size={10}
                          className="mt-0.5 shrink-0"
                        />

                        <span>
                          {job.salary_range}
                        </span>

                      </div>

                    )}

                  {!isJob &&
                    intern?.stipend && (

                      <div className="flex items-start gap-1.5 text-xs text-accent-400">

                        <DollarSign
                          size={10}
                          className="mt-0.5 shrink-0"
                        />

                        <span>
                          {intern.stipend}
                        </span>

                      </div>

                    )}

                  {isJob &&
                    job?.experience_level && (

                      <div className="flex items-start gap-1.5 text-xs text-surface-400">

                        <Clock
                          size={10}
                          className="mt-0.5 shrink-0"
                        />

                        <span>
                          {job.experience_level}{' '}
                          level
                        </span>

                      </div>

                    )}

                </div>

                {/* REQUIREMENTS */}

                {item.requirements &&
                  item.requirements.length >
                    0 && (

                    <div className="flex flex-wrap gap-1 mb-4">

                      {item.requirements
                        .slice(0, 3)
                        .map(
                          (
                            requirement
                          ) => (

                            <span
                              key={
                                requirement
                              }
                              className="tag text-xs"
                            >
                              {requirement}
                            </span>

                          )
                        )}

                      {item.requirements.length >
                        3 && (

                        <span className="tag text-xs">
                          +
                          {item.requirements
                            .length - 3}
                        </span>

                      )}

                    </div>

                  )}

                {/* DESCRIPTION */}

                {item.description && (

                  <p className="text-surface-400 text-xs mb-4 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>

                )}

                {/* APPLY BUTTON */}

                {item.apply_url && (

                  <a
                    href={item.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary w-full justify-center text-xs py-2"
                  >

                    <ExternalLink
                      size={12}
                    />

                    Apply Now

                  </a>

                )}

              </div>

            );
          })}

        </div>

      )}

      {/* =====================================================
          EMPTY STATE
      ====================================================== */}

      {!loading &&
        filtered.length === 0 && (

          <div className="card text-center py-12">

            <Briefcase
              size={40}
              className="text-surface-600 mx-auto mb-3"
            />

            <p className="text-surface-400 text-sm">
              No {type} found matching your
              search
            </p>

          </div>

        )}

    </div>
  );
};