import React, { useEffect, useState } from 'react';
import {
  Star,
  Loader2,
  TrendingUp,
  Brain,
  Code,
  Award,
} from 'lucide-react';

import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import {
  ScoreCircle,
  ProgressBar,
} from '../../components/ui/Progress';

interface PlacementScoreResult {
  total_score: number;
  technical: number;
  aptitude: number;
  communication: number;
  projects: number;
  strengths: string[];
  weaknesses: string[];
  improvement_plan: string[];
}

interface PlacementStats {
  interviews: number;
  quizzes: number;
  avgInterview: number;
  avgQuiz: number;
  certs: number;
  resumes: number;
}

export const PlacementScore: React.FC = () => {
  const {
    user,
    profile,
  } = useAuth();

  const [result, setResult] =
    useState<PlacementScoreResult | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [loadingStats, setLoadingStats] =
    useState(true);

  const [stats, setStats] =
    useState<PlacementStats>({
      interviews: 0,
      quizzes: 0,
      avgInterview: 0,
      avgQuiz: 0,
      certs: 0,
      resumes: 0,
    });

  /*
   * ==========================================
   * LOAD USER STATISTICS
   * ==========================================
   */
  useEffect(() => {
    if (user?.id) {
      loadStats();
    } else {
      setLoadingStats(false);
    }
  }, [user?.id]);

  const loadStats = async () => {
    if (!user?.id) {
      setLoadingStats(false);
      return;
    }

    setLoadingStats(true);

    try {
      /*
       * We intentionally handle each table separately.
       *
       * This prevents the entire page from breaking if
       * one of these tables has not been created yet.
       */

      const interviewResult =
        await supabase
          .from('interview_results')
          .select('overall_score')
          .eq('user_id', user.id);

      const quizResult =
        await supabase
          .from('quiz_results')
          .select('score')
          .eq('user_id', user.id);

      const certificateResult =
        await supabase
          .from('certificates')
          .select('id', {
            count: 'exact',
            head: true,
          })
          .eq('user_id', user.id);

      const resumeResult =
        await supabase
          .from('resumes')
          .select('id', {
            count: 'exact',
            head: true,
          })
          .eq('user_id', user.id);

      /*
       * If a table doesn't exist, Supabase returns an error.
       * We simply treat that table as having no records.
       */

      const interviews =
        !interviewResult.error
          ? interviewResult.data ?? []
          : [];

      const quizzes =
        !quizResult.error
          ? quizResult.data ?? []
          : [];

      const interviewScores =
        interviews
          .map(item =>
            Number(item.overall_score)
          )
          .filter(score =>
            Number.isFinite(score)
          );

      const quizScores =
        quizzes
          .map(item =>
            Number(item.score)
          )
          .filter(score =>
            Number.isFinite(score)
          );

      const avgInterview =
        interviewScores.length > 0
          ? Math.round(
              interviewScores.reduce(
                (sum, score) =>
                  sum + score,
                0
              ) /
                interviewScores.length
            )
          : 0;

      const avgQuiz =
        quizScores.length > 0
          ? Math.round(
              quizScores.reduce(
                (sum, score) =>
                  sum + score,
                0
              ) /
                quizScores.length
            )
          : 0;

      setStats({
        interviews:
          interviewScores.length,

        quizzes:
          quizScores.length,

        avgInterview,

        avgQuiz,

        certs:
          certificateResult.error
            ? 0
            : certificateResult.count ?? 0,

        resumes:
          resumeResult.error
            ? 0
            : resumeResult.count ?? 0,
      });

    } catch (error) {
      console.error(
        'Failed to load placement statistics:',
        error
      );

      /*
       * Keep the application working even if
       * some tables are unavailable.
       */
      setStats({
        interviews: 0,
        quizzes: 0,
        avgInterview: 0,
        avgQuiz: 0,
        certs: 0,
        resumes: 0,
      });

    } finally {
      setLoadingStats(false);
    }
  };

  /*
   * ==========================================
   * ARRAY HELPERS
   * ==========================================
   */
  const getArrayLength = (
    value: unknown
  ): number => {
    return Array.isArray(value)
      ? value.length
      : 0;
  };

  /*
   * ==========================================
   * CALCULATE TECHNICAL SCORE
   * ==========================================
   */
  const calculateTechnicalScore = (): number => {
    if (!profile) {
      return 0;
    }

    const skills =
      getArrayLength(profile.skills);

    const projects =
      getArrayLength(profile.projects);

    const experience =
      getArrayLength(profile.experience);

    /*
     * Skills contribute most to technical readiness.
     */
    const skillScore =
      Math.min(
        60,
        skills * 10
      );

    /*
     * Projects demonstrate practical
     * technical knowledge.
     */
    const projectScore =
      Math.min(
        25,
        projects * 12.5
      );

    /*
     * Experience contributes additional points.
     */
    const experienceScore =
      Math.min(
        15,
        experience * 7.5
      );

    return Math.min(
      100,
      Math.round(
        skillScore +
        projectScore +
        experienceScore
      )
    );
  };

  /*
   * ==========================================
   * CALCULATE PROJECT SCORE
   * ==========================================
   */
  const calculateProjectScore = (): number => {
    if (!profile) {
      return 0;
    }

    const projects =
      getArrayLength(
        profile.projects
      );

    const certifications =
      getArrayLength(
        profile.certifications
      );

    const experience =
      getArrayLength(
        profile.experience
      );

    /*
     * Projects
     */
    const projectScore =
      Math.min(
        60,
        projects * 20
      );

    /*
     * Experience
     */
    const experienceScore =
      Math.min(
        25,
        experience * 12.5
      );

    /*
     * Certifications
     */
    const certificateScore =
      Math.min(
        15,
        certifications * 5
      );

    return Math.min(
      100,
      Math.round(
        projectScore +
        experienceScore +
        certificateScore
      )
    );
  };

  /*
   * ==========================================
   * CALCULATE COMMUNICATION SCORE
   * ==========================================
   */
  const calculateCommunicationScore = (): number => {
    /*
     * Real interview results are preferred.
     */
    if (stats.avgInterview > 0) {
      return Math.min(
        100,
        stats.avgInterview
      );
    }

    /*
     * If the user hasn't taken an interview,
     * don't invent a score.
     *
     * We use profile completeness only as
     * a small indication of communication/profile
     * preparation.
     */
    if (!profile) {
      return 0;
    }

    let score = 0;

    if (profile.full_name) {
      score += 10;
    }

    if (profile.bio) {
      score += 20;
    }

    if (profile.phone) {
      score += 10;
    }

    if (profile.linkedin_url) {
      score += 15;
    }

    if (profile.github_url) {
      score += 10;
    }

    if (profile.portfolio_url) {
      score += 10;
    }

    if (profile.target_role) {
      score += 15;
    }

    if (profile.target_company) {
      score += 10;
    }

    return Math.min(
      100,
      score
    );
  };

  /*
   * ==========================================
   * CALCULATE APTITUDE SCORE
   * ==========================================
   */
  const calculateAptitudeScore = (): number => {
    /*
     * Use actual quiz performance.
     */
    if (stats.avgQuiz > 0) {
      return Math.min(
        100,
        stats.avgQuiz
      );
    }

    /*
     * No quiz = no invented score.
     */
    return 0;
  };

  /*
   * ==========================================
   * GENERATE STRENGTHS
   * ==========================================
   */
  const generateStrengths = (
    technical: number,
    aptitude: number,
    communication: number,
    projects: number
  ): string[] => {
    const strengths: string[] = [];

    if (technical >= 70) {
      strengths.push(
        'Strong technical skill profile'
      );
    }

    if (aptitude >= 70) {
      strengths.push(
        'Good aptitude practice performance'
      );
    }

    if (communication >= 70) {
      strengths.push(
        'Good communication and interview readiness'
      );
    }

    if (projects >= 70) {
      strengths.push(
        'Good practical project experience'
      );
    }

    if (
      profile &&
      getArrayLength(
        profile.certifications
      ) > 0
    ) {
      strengths.push(
        'Has professional or academic certifications'
      );
    }

    if (
      profile &&
      profile.target_role
    ) {
      strengths.push(
        'Has defined a target career role'
      );
    }

    if (strengths.length === 0) {
      strengths.push(
        'Profile has been started'
      );
    }

    return strengths;
  };

  /*
   * ==========================================
   * GENERATE WEAKNESSES
   * ==========================================
   */
  const generateWeaknesses = (
    technical: number,
    aptitude: number,
    communication: number,
    projects: number
  ): string[] => {
    const weaknesses: string[] = [];

    if (technical < 60) {
      weaknesses.push(
        'Build more relevant technical skills'
      );
    }

    if (aptitude < 60) {
      weaknesses.push(
        'Practice aptitude and reasoning regularly'
      );
    }

    if (communication < 60) {
      weaknesses.push(
        'Improve interview and communication practice'
      );
    }

    if (projects < 60) {
      weaknesses.push(
        'Add practical projects and document your work'
      );
    }

    if (
      profile &&
      getArrayLength(
        profile.certifications
      ) === 0
    ) {
      weaknesses.push(
        'Consider adding relevant certifications'
      );
    }

    if (
      profile &&
      !profile.target_role
    ) {
      weaknesses.push(
        'Define a target career role'
      );
    }

    if (weaknesses.length === 0) {
      weaknesses.push(
        'Continue practicing to maintain your readiness'
      );
    }

    return weaknesses;
  };

  /*
   * ==========================================
   * GENERATE IMPROVEMENT PLAN
   * ==========================================
   */
  const generateImprovementPlan = (
    technical: number,
    aptitude: number,
    communication: number,
    projects: number
  ): string[] => {
    const plan: string[] = [];

    if (technical < 60) {
      plan.push(
        'Strengthen the technical skills relevant to your selected career role.'
      );
    }

    if (aptitude < 60) {
      plan.push(
        'Practice quantitative aptitude, logical reasoning, and verbal ability regularly.'
      );
    }

    if (communication < 60) {
      plan.push(
        'Practice mock interviews and improve your ability to explain your skills and projects.'
      );
    }

    if (projects < 60) {
      plan.push(
        'Build and document practical projects that demonstrate your abilities.'
      );
    }

    if (
      profile &&
      getArrayLength(
        profile.certifications
      ) === 0
    ) {
      plan.push(
        'Add relevant certifications or completed courses to your profile.'
      );
    }

    if (plan.length === 0) {
      plan.push(
        'Maintain your current preparation and continue practicing interviews and assessments.'
      );
    }

    return plan.slice(0, 5);
  };

  /*
   * ==========================================
   * CALCULATE PLACEMENT SCORE
   * ==========================================
   */
  const analyze = async () => {
    if (!user?.id) {
      return;
    }

    setLoading(true);

    try {
      /*
       * Always use the latest profile data.
       */
      let currentProfile =
        profile;

      /*
       * If Auth profile is missing,
       * try loading it directly.
       */
      if (!currentProfile) {
        const {
          data,
          error,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq(
            'user_id',
            user.id
          )
          .maybeSingle();

        if (error) {
          console.error(
            'Profile loading error:',
            error
          );
        }

        currentProfile =
          data;
      }

      /*
       * If there is still no profile,
       * don't try to read properties from null.
       */
      if (!currentProfile) {
        setResult({
          total_score: 0,
          technical: 0,
          aptitude: 0,
          communication: 0,
          projects: 0,
          strengths: [
            'Create your profile to begin your readiness analysis'
          ],
          weaknesses: [
            'Profile information is not available yet'
          ],
          improvement_plan: [
            'Complete your profile with your education, skills, projects, and career goals'
          ],
        });

        return;
      }

      /*
       * Temporarily use the latest profile
       * for calculations.
       */
      const originalProfile =
        profile;

      /*
       * Technical
       */
      const skills =
        getArrayLength(
          currentProfile.skills
        );

      const projectCount =
        getArrayLength(
          currentProfile.projects
        );

      const experienceCount =
        getArrayLength(
          currentProfile.experience
        );

      const certificationCount =
        getArrayLength(
          currentProfile.certifications
        );

      /*
       * TECHNICAL SCORE
       */
      const technical = Math.min(
        100,
        Math.round(
          Math.min(
            60,
            skills * 10
          ) +
          Math.min(
            25,
            projectCount * 12.5
          ) +
          Math.min(
            15,
            experienceCount * 7.5
          )
        )
      );

      /*
       * APTITUDE
       */
      const aptitude =
        stats.avgQuiz > 0
          ? Math.min(
              100,
              stats.avgQuiz
            )
          : 0;

      /*
       * COMMUNICATION
       */
      let communication = 0;

      if (stats.avgInterview > 0) {
        communication =
          Math.min(
            100,
            stats.avgInterview
          );
      } else {
        if (
          currentProfile.full_name
        ) {
          communication += 10;
        }

        if (
          currentProfile.bio
        ) {
          communication += 20;
        }

        if (
          currentProfile.linkedin_url
        ) {
          communication += 15;
        }

        if (
          currentProfile.github_url
        ) {
          communication += 10;
        }

        if (
          currentProfile.portfolio_url
        ) {
          communication += 10;
        }

        if (
          currentProfile.target_role
        ) {
          communication += 20;
        }

        if (
          currentProfile.target_company
        ) {
          communication += 15;
        }
      }

      communication =
        Math.min(
          100,
          communication
        );

      /*
       * PROJECT EXPERIENCE
       */
      const projects = Math.min(
        100,
        Math.round(
          Math.min(
            60,
            projectCount * 20
          ) +
          Math.min(
            25,
            experienceCount * 12.5
          ) +
          Math.min(
            15,
            certificationCount * 5
          )
        )
      );

      /*
       * OVERALL SCORE
       *
       * Technical      = 35%
       * Aptitude       = 20%
       * Communication  = 20%
       * Projects       = 25%
       */
      const total_score = Math.round(
        technical * 0.35 +
        aptitude * 0.20 +
        communication * 0.20 +
        projects * 0.25
      );

      /*
       * Use the current profile for
       * personalized text generation.
       */
      const strengths =
        generateStrengthsForProfile(
          currentProfile,
          technical,
          aptitude,
          communication,
          projects
        );

      const weaknesses =
        generateWeaknessesForProfile(
          currentProfile,
          technical,
          aptitude,
          communication,
          projects
        );

      const improvement_plan =
        generateImprovementPlanForProfile(
          currentProfile,
          technical,
          aptitude,
          communication,
          projects
        );

      setResult({
        total_score,
        technical,
        aptitude,
        communication,
        projects,
        strengths,
        weaknesses,
        improvement_plan,
      });

      /*
       * Prevent unused variable warning
       */
      void originalProfile;

    } catch (error) {
      console.error(
        'Placement score calculation failed:',
        error
      );

      setResult(null);

    } finally {
      setLoading(false);
    }
  };

  /*
   * ==========================================
   * SCORE AREAS
   * ==========================================
   */
  const areas = result
    ? [
        {
          label: 'Technical Skills',
          value: result.technical,
          icon: Code,
          color:
            'from-blue-600 to-blue-400',
        },
        {
          label: 'Aptitude',
          value: result.aptitude,
          icon: Brain,
          color:
            'from-purple-600 to-purple-400',
        },
        {
          label: 'Communication',
          value:
            result.communication,
          icon: Star,
          color:
            'from-green-600 to-green-400',
        },
        {
          label: 'Project Experience',
          value: result.projects,
          icon: Award,
          color:
            'from-orange-600 to-orange-400',
        },
      ]
    : [];

  /*
   * ==========================================
   * LOADING STATE
   * ==========================================
   */
  if (loadingStats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">

        <div className="text-center">

          <Loader2
            size={32}
            className="animate-spin text-primary-400 mx-auto mb-3"
          />

          <p className="text-surface-400">
            Loading your placement data...
          </p>

        </div>

      </div>
    );
  }

  /*
   * ==========================================
   * UI
   * ==========================================
   */
  return (
    <div className="space-y-6">

      {/* ================================
          STATS
      ================================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">

        {[
          {
            label: 'Interviews',
            value:
              stats.interviews,
          },
          {
            label: 'Avg Interview',
            value:
              `${stats.avgInterview}%`,
          },
          {
            label: 'Quizzes',
            value:
              stats.quizzes,
          },
          {
            label: 'Avg Quiz',
            value:
              `${stats.avgQuiz}%`,
          },
          {
            label: 'Certificates',
            value:
              stats.certs,
          },
          {
            label: 'Resumes',
            value:
              stats.resumes,
          },
        ].map(
          ({
            label,
            value,
          }) => (

            <div
              key={label}
              className="card text-center py-3"
            >

              <div className="text-xl font-bold text-white">
                {value}
              </div>

              <div className="text-xs text-surface-400">
                {label}
              </div>

            </div>

          )
        )}

      </div>

      {/* ================================
          NO RESULT
      ================================= */}
      {!result ? (

        <div className="card text-center py-12">

          <div className="w-20 h-20 rounded-3xl bg-primary-500/10 flex items-center justify-center mx-auto mb-6">

            <Star
              size={36}
              className="text-primary-400"
            />

          </div>

          <h2 className="text-2xl font-bold text-white mb-3">
            Placement Readiness Score
          </h2>

          <p className="text-surface-400 max-w-md mx-auto mb-8">
            Calculate your readiness using
            your profile, skills, projects,
            certifications, quizzes, and
            interview performance.
          </p>

          <button
            onClick={analyze}
            disabled={
              loading ||
              !user
            }
            className="btn-primary text-base px-8 py-3.5"
          >

            {loading ? (

              <>
                <Loader2
                  size={16}
                  className="animate-spin"
                />

                Calculating...
              </>

            ) : (

              <>
                <Star size={16} />

                Calculate My Score
              </>

            )}

          </button>

        </div>

      ) : (

        <div className="space-y-6">

          {/* ==========================
              MAIN SCORE
          =========================== */}
          <div className="card text-center py-8">

            <ScoreCircle
              score={
                result.total_score
              }
              size={150}
              label="Overall Readiness"
            />

            <h2 className="text-2xl font-bold text-white mt-4 mb-2">

              {result.total_score >= 80
                ? 'Placement Ready!'
                : result.total_score >= 60
                ? 'Almost There!'
                : result.total_score >= 40
                ? 'Keep Practicing!'
                : 'Build Your Foundation!'}

            </h2>

            <p className="text-surface-400">
              Your score is based on
              the information and
              preparation data currently
              available in your profile.
            </p>

            <button
              onClick={analyze}
              disabled={loading}
              className="btn-ghost text-sm mt-4"
            >

              {loading ? (

                <>
                  <Loader2
                    size={12}
                    className="animate-spin"
                  />

                  Calculating...
                </>

              ) : (

                <>
                  Recalculate
                </>

              )}

            </button>

          </div>

          {/* ==========================
              AREA BREAKDOWN
          =========================== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {areas.map(
              ({
                label,
                value,
                icon: Icon,
                color,
              }) => (

                <div
                  key={label}
                  className="card"
                >

                  <div className="flex items-center gap-3 mb-3">

                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}
                    >

                      <Icon
                        size={18}
                        className="text-white"
                      />

                    </div>

                    <div>

                      <p className="text-white font-semibold">
                        {label}
                      </p>

                      <p className="text-xs text-surface-400">
                        {value}%
                      </p>

                    </div>

                    <div className="ml-auto">

                      <ScoreCircle
                        score={value}
                        size={50}
                      />

                    </div>

                  </div>

                  <ProgressBar
                    value={value}
                    size="sm"
                    showValue={false}
                  />

                </div>

              )
            )}

          </div>

          {/* ==========================
              STRENGTHS / WEAKNESSES
          =========================== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="card">

              <h4 className="text-white font-semibold mb-3 text-accent-400">
                Strengths
              </h4>

              <ul className="space-y-2">

                {result.strengths.map(
                  (strength, index) => (

                    <li
                      key={index}
                      className="flex items-start gap-2 text-sm text-surface-300"
                    >

                      <div className="w-1.5 h-1.5 rounded-full bg-accent-400 shrink-0 mt-1.5" />

                      <span>
                        {strength}
                      </span>

                    </li>

                  )
                )}

              </ul>

            </div>

            <div className="card">

              <h4 className="text-white font-semibold mb-3 text-yellow-400">
                Areas to Improve
              </h4>

              <ul className="space-y-2">

                {result.weaknesses.map(
                  (weakness, index) => (

                    <li
                      key={index}
                      className="flex items-start gap-2 text-sm text-surface-300"
                    >

                      <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0 mt-1.5" />

                      <span>
                        {weakness}
                      </span>

                    </li>

                  )
                )}

              </ul>

            </div>

          </div>

          {/* ==========================
              IMPROVEMENT PLAN
          =========================== */}
          {result.improvement_plan.length > 0 && (

            <div className="card">

              <h4 className="text-white font-bold mb-4 flex items-center gap-2">

                <TrendingUp
                  size={16}
                  className="text-primary-400"
                />

                30-Day Improvement Plan

              </h4>

              <div className="space-y-2">

                {result.improvement_plan.map(
                  (item, index) => (

                    <div
                      key={index}
                      className="flex items-start gap-3 text-sm text-surface-300"
                    >

                      <span className="w-5 h-5 rounded-full bg-primary-600/20 text-primary-400 text-xs flex items-center justify-center shrink-0 font-bold">
                        {index + 1}
                      </span>

                      <span>
                        {item}
                      </span>

                    </div>

                  )
                )}

              </div>

            </div>

          )}

        </div>

      )}

    </div>
  );
};

/*
 * ==================================================
 * PROFILE-BASED PERSONALIZED FUNCTIONS
 * ==================================================
 *
 * These functions receive the current user's profile.
 *
 * No department is hardcoded.
 * No user's personal information is hardcoded.
 * ==================================================
 */

const generateStrengthsForProfile = (
  currentProfile: any,
  technical: number,
  aptitude: number,
  communication: number,
  projects: number
): string[] => {
  const strengths: string[] = [];

  if (technical >= 70) {
    strengths.push(
      'Strong technical skill profile'
    );
  }

  if (aptitude >= 70) {
    strengths.push(
      'Good aptitude assessment performance'
    );
  }

  if (communication >= 70) {
    strengths.push(
      'Good interview and communication performance'
    );
  }

  if (projects >= 70) {
    strengths.push(
      'Good practical project experience'
    );
  }

  if (
    Array.isArray(
      currentProfile?.certifications
    ) &&
    currentProfile.certifications.length > 0
  ) {
    strengths.push(
      'Relevant certifications have been added'
    );
  }

  if (
    currentProfile?.target_role
  ) {
    strengths.push(
      'A target career role has been defined'
    );
  }

  if (
    currentProfile?.branch
  ) {
    strengths.push(
      'Academic department information is available'
    );
  }

  if (strengths.length === 0) {
    strengths.push(
      'Profile preparation has been started'
    );
  }

  return strengths;
};

const generateWeaknessesForProfile = (
  currentProfile: any,
  technical: number,
  aptitude: number,
  communication: number,
  projects: number
): string[] => {
  const weaknesses: string[] = [];

  if (technical < 60) {
    weaknesses.push(
      'More role-relevant technical skill development is needed'
    );
  }

  if (aptitude < 60) {
    weaknesses.push(
      'More aptitude and reasoning practice is recommended'
    );
  }

  if (communication < 60) {
    weaknesses.push(
      'More interview and communication practice is recommended'
    );
  }

  if (projects < 60) {
    weaknesses.push(
      'More practical projects or experience would strengthen the profile'
    );
  }

  if (
    Array.isArray(
      currentProfile?.certifications
    ) &&
    currentProfile.certifications.length === 0
  ) {
    weaknesses.push(
      'No certifications have been added yet'
    );
  }

  if (
    !currentProfile?.target_role
  ) {
    weaknesses.push(
      'A target career role has not been defined'
    );
  }

  return weaknesses;
};

const generateImprovementPlanForProfile = (
  currentProfile: any,
  technical: number,
  aptitude: number,
  communication: number,
  projects: number
): string[] => {
  const plan: string[] = [];

  if (technical < 60) {
    plan.push(
      'Develop the technical skills most relevant to your selected career path.'
    );
  }

  if (aptitude < 60) {
    plan.push(
      'Practice quantitative aptitude, logical reasoning, and problem solving regularly.'
    );
  }

  if (communication < 60) {
    plan.push(
      'Practice mock interviews and improve your ability to explain your skills and experience.'
    );
  }

  if (projects < 60) {
    plan.push(
      'Build and document practical projects that demonstrate your abilities.'
    );
  }

  if (
    Array.isArray(
      currentProfile?.certifications
    ) &&
    currentProfile.certifications.length === 0
  ) {
    plan.push(
      'Add relevant certifications or completed courses to your profile.'
    );
  }

  if (plan.length === 0) {
    plan.push(
      'Continue practicing and maintain your current level of placement preparation.'
    );
  }

  return plan.slice(0, 5);
};