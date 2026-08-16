import React, { useEffect, useState } from 'react';
import {
  Camera,
  Save,
  Loader2,
  Plus,
  X,
} from 'lucide-react';

import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Alert } from '../../components/ui/Alert';
import type { Profile as ProfileType } from '../../lib/types';

export const ProfilePage: React.FC = () => {
  const {
    user,
    profile,
    refreshProfile,
  } = useAuth();

  const [form, setForm] =
    useState<Partial<ProfileType>>({});

  const [skillInput, setSkillInput] =
    useState('');

  const [saving, setSaving] =
    useState(false);

  const [uploadingPhoto, setUploadingPhoto] =
    useState(false);

  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);

  /*
   * ==========================================
   * LOAD PROFILE
   * ==========================================
   */
  useEffect(() => {
    if (profile) {
      setForm(profile);
    } else {
      setForm({});
    }
  }, [profile]);

  /*
   * ==========================================
   * HANDLE INPUT CHANGES
   * ==========================================
   */
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  /*
   * ==========================================
   * ADD SKILL
   * ==========================================
   */
  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) {
      return;
    }

    const currentSkills = form.skills ?? [];

    if (!currentSkills.includes(skill)) {
      setForm(prev => ({
        ...prev,
        skills: [
          ...(prev.skills ?? []),
          skill,
        ],
      }));
    }

    setSkillInput('');
  };

  /*
   * ==========================================
   * REMOVE SKILL
   * ==========================================
   */
  const removeSkill = (
    skillToRemove: string
  ) => {
    setForm(prev => ({
      ...prev,
      skills: (
        prev.skills ?? []
      ).filter(
        skill =>
          skill !== skillToRemove
      ),
    }));
  };

  /*
   * ==========================================
   * PROFILE PHOTO UPLOAD
   * ==========================================
   */
  const uploadProfilePhoto = async (
    file: File
  ) => {
    if (!user?.id) {
      setAlert({
        type: 'error',
        msg: 'Please login first.',
      });

      return;
    }

    try {
      setUploadingPhoto(true);
      setAlert(null);

      /*
       * Check file type
       */
      if (!file.type.startsWith('image/')) {
        throw new Error(
          'Please select an image file.'
        );
      }

      /*
       * Maximum file size = 5 MB
       */
      if (file.size > 5 * 1024 * 1024) {
        throw new Error(
          'Image must be smaller than 5 MB.'
        );
      }

      /*
       * Get extension
       */
      const extension =
        file.name
          .split('.')
          .pop()
          ?.toLowerCase() || 'jpg';

      /*
       * Store each user's image
       * inside their own folder.
       */
      const filePath =
        `${user.id}/avatar.${extension}`;

      /*
       * Upload image
       */
      const {
        error: uploadError,
      } = await supabase.storage
        .from('avatars')
        .upload(
          filePath,
          file,
          {
            upsert: true,
            contentType: file.type,
          }
        );

      if (uploadError) {
        console.error(
          'Photo upload error:',
          uploadError
        );

        throw uploadError;
      }

      /*
       * Get public image URL
       */
      const {
        data: publicUrlData,
      } = supabase.storage
        .from('avatars')
        .getPublicUrl(
          filePath
        );

      const photoUrl =
        publicUrlData.publicUrl;

      /*
       * Save photo URL to profile
       */
      const {
        error: profileError,
      } = await supabase
        .from('profiles')
        .update({
          profile_photo: photoUrl,
          updated_at:
            new Date().toISOString(),
        })
        .eq(
          'user_id',
          user.id
        );

      if (profileError) {
        console.error(
          'Profile photo database error:',
          profileError
        );

        throw profileError;
      }

      /*
       * Update UI immediately
       */
      setForm(prev => ({
        ...prev,
        profile_photo:
          photoUrl,
      }));

      /*
       * Reload profile
       */
      await refreshProfile();

      setAlert({
        type: 'success',
        msg:
          'Profile photo updated successfully!',
      });

    } catch (error) {
      console.error(
        'PROFILE PHOTO ERROR:',
        error
      );

      setAlert({
        type: 'error',
        msg:
          error instanceof Error
            ? error.message
            : 'Failed to upload profile photo.',
      });

    } finally {
      setUploadingPhoto(false);
    }
  };

  /*
   * ==========================================
   * SAVE PROFILE
   * ==========================================
   */
  const save = async () => {
    if (!user?.id) {
      setAlert({
        type: 'error',
        msg:
          'Please login before saving your profile.',
      });

      return;
    }

    setSaving(true);
    setAlert(null);

    try {
      /*
       * Only values entered by the user
       * are stored.
       */
      const payload = {
        user_id: user.id,

        full_name:
          form.full_name?.trim() || '',

        email:
          form.email?.trim() ||
          user.email ||
          '',

        phone:
          form.phone?.trim() || '',

        bio:
          form.bio?.trim() || '',

        college:
          form.college?.trim() || '',

        branch:
          form.branch?.trim() || '',

        year:
          form.year?.trim() || '',

        cgpa:
          form.cgpa?.trim() || '',

        skills:
          form.skills ?? [],

        interests:
          form.interests ?? [],

        projects:
          form.projects ?? [],

        certifications:
          form.certifications ?? [],

        experience:
          form.experience ?? [],

        target_role:
          form.target_role?.trim() || '',

        target_company:
          form.target_company?.trim() || '',

        placement_status:
          form.placement_status ||
          'not_started',

        linkedin_url:
          form.linkedin_url?.trim() || '',

        github_url:
          form.github_url?.trim() || '',

        portfolio_url:
          form.portfolio_url?.trim() || '',

        profile_photo:
          form.profile_photo ||
          null,

        updated_at:
          new Date().toISOString(),
      };

      console.log(
        'PROFILE PAYLOAD:',
        payload
      );

      /*
       * Insert if new profile.
       * Update if profile already exists.
       */
      const {
        data,
        error,
      } = await supabase
        .from('profiles')
        .upsert(
          payload,
          {
            onConflict:
              'user_id',
          }
        )
        .select()
        .single();

      if (error) {
        console.error(
          'SUPABASE PROFILE ERROR:',
          error
        );

        throw error;
      }

      console.log(
        'PROFILE SAVED:',
        data
      );

      /*
       * Update local UI
       */
      setForm(prev => ({
        ...prev,
        ...data,
      }));

      /*
       * Reload profile from Supabase
       */
      await refreshProfile();

      setAlert({
        type: 'success',
        msg:
          'Profile saved successfully!',
      });

    } catch (error) {
      console.error(
        'PROFILE SAVE FAILED:',
        error
      );

      setAlert({
        type: 'error',
        msg:
          error instanceof Error
            ? error.message
            : 'Failed to save profile.',
      });

    } finally {
      setSaving(false);
    }
  };

  /*
   * ==========================================
   * PROFILE COMPLETION
   * ==========================================
   */
  const completion = (() => {
    const fields = [
      form.full_name,
      form.college,
      form.branch,
      form.bio,
      form.linkedin_url,
      form.github_url,
      form.target_role,
      form.phone,
      form.cgpa,
      form.year,
    ];

    const fieldScore =
      (
        fields.filter(Boolean).length /
        fields.length
      ) * 70;

    const skillScore =
      Math.min(
        30,
        (form.skills?.length ?? 0) * 5
      );

    return Math.min(
      100,
      Math.round(
        fieldScore + skillScore
      )
    );
  })();

  return (
    <div className="space-y-6 max-w-3xl mx-auto">

      {/* ====================================
          ALERT
      ==================================== */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.msg}
          onClose={() =>
            setAlert(null)
          }
        />
      )}

      {/* ====================================
          PROFILE HEADER
      ==================================== */}
      <div className="card">

        <div className="flex items-center gap-6">

          {/* PHOTO */}
          <div className="relative">

            {form.profile_photo ? (

              <img
                src={form.profile_photo}
                alt="Profile"
                className="w-24 h-24 rounded-2xl object-cover"
              />

            ) : (

              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-3xl font-bold text-white">

                {form.full_name?.[0] ??
                  user?.email?.[0]?.toUpperCase() ??
                  'U'}

              </div>

            )}

            {/* CAMERA BUTTON */}
            <label
              htmlFor="profile-photo"
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center border-2 border-surface-900 cursor-pointer"
            >

              {uploadingPhoto ? (

                <Loader2
                  size={14}
                  className="text-white animate-spin"
                />

              ) : (

                <Camera
                  size={14}
                  className="text-white"
                />

              )}

            </label>

            {/* HIDDEN FILE INPUT */}
            <input
              id="profile-photo"
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingPhoto}
              onChange={async e => {

                const file =
                  e.target.files?.[0];

                if (file) {
                  await uploadProfilePhoto(
                    file
                  );
                }

                e.target.value = '';

              }}
            />

          </div>

          {/* PROFILE NAME */}
          <div className="flex-1">

            <h2 className="text-xl font-bold text-white">
              {form.full_name ||
                'Your Name'}
            </h2>

            <p className="text-surface-400 text-sm">
              {form.college ||
                'Your College'}
            </p>

            {/* COMPLETION */}
            <div className="flex items-center gap-2 mt-2">

              <div className="flex-1 h-1.5 bg-surface-700 rounded-full overflow-hidden max-w-[200px]">

                <div
                  className="h-full bg-gradient-to-r from-primary-600 to-accent-500 rounded-full transition-all"
                  style={{
                    width:
                      `${completion}%`,
                  }}
                />

              </div>

              <span className="text-xs text-surface-400">
                {completion}%
                complete
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* ====================================
          PERSONAL INFORMATION
      ==================================== */}
      <div className="card space-y-4">

        <h3 className="text-white font-bold text-lg border-b border-white/10 pb-3">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {[
            {
              name: 'full_name',
              label: 'Full Name',
              placeholder:
                'Enter your full name',
            },
            {
              name: 'email',
              label: 'Email',
              placeholder:
                'Enter your email',
            },
            {
              name: 'phone',
              label: 'Phone',
              placeholder:
                'Enter your phone number',
            },
          ].map(
            ({
              name,
              label,
              placeholder,
            }) => (

              <div key={name}>

                <label className="input-label">
                  {label}
                </label>

                <input
                  type="text"
                  name={name}
                  value={
                    (form[
                      name as keyof ProfileType
                    ] as string) ??
                    ''
                  }
                  onChange={
                    handleChange
                  }
                  className="input"
                  placeholder={
                    placeholder
                  }
                />

              </div>

            )
          )}

          <div>

            <label className="input-label">
              Bio
            </label>

            <textarea
              name="bio"
              value={
                form.bio ?? ''
              }
              onChange={
                handleChange
              }
              className="textarea"
              rows={3}
              placeholder="Tell us about yourself"
            />

          </div>

        </div>

      </div>

      {/* ====================================
          ACADEMIC DETAILS
      ==================================== */}
      <div className="card space-y-4">

        <h3 className="text-white font-bold text-lg border-b border-white/10 pb-3">
          Academic Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {[
            {
              name: 'college',
              label: 'College Name',
              placeholder:
                'Enter your college name',
            },
            {
              name: 'branch',
              label: 'Branch',
              placeholder:
                'Enter your department or branch',
            },
            {
              name: 'year',
              label: 'Year',
              placeholder:
                'Enter your current year',
            },
            {
              name: 'cgpa',
              label: 'CGPA / Percentage',
              placeholder:
                'Enter your CGPA or percentage',
            },
          ].map(
            ({
              name,
              label,
              placeholder,
            }) => (

              <div key={name}>

                <label className="input-label">
                  {label}
                </label>

                <input
                  type="text"
                  name={name}
                  value={
                    (form[
                      name as keyof ProfileType
                    ] as string) ??
                    ''
                  }
                  onChange={
                    handleChange
                  }
                  className="input"
                  placeholder={
                    placeholder
                  }
                />

              </div>

            )
          )}

        </div>

      </div>

      {/* ====================================
          CAREER GOALS
      ==================================== */}
      <div className="card space-y-4">

        <h3 className="text-white font-bold text-lg border-b border-white/10 pb-3">
          Career Goals
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {[
            {
              name: 'target_role',
              label: 'Target Role',
              placeholder:
                'Enter your target role',
            },
            {
              name: 'target_company',
              label: 'Dream Company',
              placeholder:
                'Enter your target company',
            },
          ].map(
            ({
              name,
              label,
              placeholder,
            }) => (

              <div key={name}>

                <label className="input-label">
                  {label}
                </label>

                <input
                  type="text"
                  name={name}
                  value={
                    (form[
                      name as keyof ProfileType
                    ] as string) ??
                    ''
                  }
                  onChange={
                    handleChange
                  }
                  className="input"
                  placeholder={
                    placeholder
                  }
                />

              </div>

            )
          )}

          <div>

            <label className="input-label">
              Placement Status
            </label>

            <select
              name="placement_status"
              value={
                form.placement_status ??
                'not_started'
              }
              onChange={
                handleChange
              }
              className="select"
            >

              <option
                value="not_started"
                className="bg-surface-800"
              >
                Not Started
              </option>

              <option
                value="preparing"
                className="bg-surface-800"
              >
                Preparing
              </option>

              <option
                value="applying"
                className="bg-surface-800"
              >
                Applying
              </option>

              <option
                value="interviewing"
                className="bg-surface-800"
              >
                Interviewing
              </option>

              <option
                value="placed"
                className="bg-surface-800"
              >
                Placed
              </option>

            </select>

          </div>

        </div>

      </div>

      {/* ====================================
          SKILLS
      ==================================== */}
      <div className="card space-y-4">

        <h3 className="text-white font-bold text-lg border-b border-white/10 pb-3">
          Skills
        </h3>

        <div className="flex gap-2">

          <input
            type="text"
            value={skillInput}
            onChange={e =>
              setSkillInput(
                e.target.value
              )
            }
            onKeyDown={e => {

              if (
                e.key === 'Enter'
              ) {
                e.preventDefault();
                addSkill();
              }

            }}
            className="input flex-1"
            placeholder="Enter a skill"
          />

          <button
            type="button"
            onClick={addSkill}
            className="btn-primary px-4"
            title="Add skill"
          >
            <Plus size={16} />
          </button>

        </div>

        <div className="flex flex-wrap gap-2">

          {(form.skills ?? []).map(
            skill => (

              <div
                key={skill}
                className="flex items-center gap-1.5 px-3 py-1 bg-primary-600/20 border border-primary-500/30 rounded-full text-sm text-primary-300"
              >

                {skill}

                <button
                  type="button"
                  onClick={() =>
                    removeSkill(
                      skill
                    )
                  }
                  className="hover:text-red-400 transition-colors"
                  title="Remove skill"
                >
                  <X size={12} />
                </button>

              </div>

            )
          )}

          {(form.skills ?? [])
            .length === 0 && (

            <p className="text-surface-500 text-sm">
              No skills added yet
            </p>

          )}

        </div>

      </div>

      {/* ====================================
          SOCIAL LINKS
      ==================================== */}
      <div className="card space-y-4">

        <h3 className="text-white font-bold text-lg border-b border-white/10 pb-3">
          Social Links
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {[
            {
              name: 'linkedin_url',
              label: 'LinkedIn URL',
              placeholder:
                'Enter your LinkedIn URL',
            },
            {
              name: 'github_url',
              label: 'GitHub URL',
              placeholder:
                'Enter your GitHub URL',
            },
            {
              name: 'portfolio_url',
              label: 'Portfolio URL',
              placeholder:
                'Enter your portfolio URL',
            },
          ].map(
            ({
              name,
              label,
              placeholder,
            }) => (

              <div key={name}>

                <label className="input-label">
                  {label}
                </label>

                <input
                  type="url"
                  name={name}
                  value={
                    (form[
                      name as keyof ProfileType
                    ] as string) ??
                    ''
                  }
                  onChange={
                    handleChange
                  }
                  className="input"
                  placeholder={
                    placeholder
                  }
                />

              </div>

            )
          )}

        </div>

      </div>

      {/* ====================================
          SAVE BUTTON
      ==================================== */}
      <button
        type="button"
        onClick={save}
        disabled={
          saving ||
          uploadingPhoto
        }
        className="btn-primary w-full justify-center py-3.5 text-base"
      >

        {saving ? (

          <>
            <Loader2
              size={16}
              className="animate-spin"
            />

            Saving...
          </>

        ) : (

          <>
            <Save size={16} />

            Save Profile
          </>

        )}

      </button>

    </div>
  );
};