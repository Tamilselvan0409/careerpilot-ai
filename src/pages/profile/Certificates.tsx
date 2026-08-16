import React, { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  Trash2,
  ExternalLink,
  Calendar,
  Building
} from 'lucide-react';

import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Certificate } from '../../lib/types';
import { Alert } from '../../components/ui/Alert';

export const CertificatesPage: React.FC = () => {
  const { user } = useAuth();

  const [certs, setCerts] = useState<Certificate[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: '',
    issuer: '',
    issue_date: '',
    expiry_date: '',
    credential_url: ''
  });

  const [saving, setSaving] = useState(false);

  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);

  // =========================================================
  // LOAD CERTIFICATES
  // =========================================================

  useEffect(() => {
    loadCerts();
  }, [user]);

  const loadCerts = async () => {
    if (!user) {
      setCerts([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', user.id)
        .order('issue_date', {
          ascending: false
        });

      if (error) {
        console.error('Load certificates error:', error);

        setAlert({
          type: 'error',
          msg: 'Failed to load certificates.'
        });

        return;
      }

      setCerts(data ?? []);
    } catch (error) {
      console.error('Load certificates error:', error);

      setAlert({
        type: 'error',
        msg: 'Failed to load certificates.'
      });
    }
  };

  // =========================================================
  // SAVE CERTIFICATE
  // =========================================================

  const save = async () => {
    if (!user) {
      setAlert({
        type: 'error',
        msg: 'You must be logged in to save a certificate.'
      });

      return;
    }

    if (!form.title.trim()) {
      setAlert({
        type: 'error',
        msg: 'Certificate title is required.'
      });

      return;
    }

    setSaving(true);
    setAlert(null);

    try {
      const { error } = await supabase
        .from('certificates')
        .insert({
          user_id: user.id,
          title: form.title.trim(),
          issuer: form.issuer.trim() || null,
          issue_date: form.issue_date || null,
          expiry_date: form.expiry_date || null,
          credential_url:
            form.credential_url.trim() || null
        });

      if (error) {
        console.error(
          'Certificate insert error:',
          error
        );

        throw error;
      }

      setForm({
        title: '',
        issuer: '',
        issue_date: '',
        expiry_date: '',
        credential_url: ''
      });

      setShowForm(false);

      await loadCerts();

      setAlert({
        type: 'success',
        msg: 'Certificate added successfully!'
      });

    } catch (error) {
      console.error(
        'Failed to save certificate:',
        error
      );

      const message =
        error &&
        typeof error === 'object' &&
        'message' in error
          ? String(
              (error as { message?: unknown })
                .message
            )
          : 'Failed to save certificate.';

      setAlert({
        type: 'error',
        msg: message
      });

    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // DELETE CERTIFICATE
  // =========================================================

  const del = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('certificates')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error(
          'Delete certificate error:',
          error
        );

        throw error;
      }

      await loadCerts();

      setAlert({
        type: 'success',
        msg: 'Certificate deleted successfully.'
      });

    } catch (error) {
      console.error(
        'Failed to delete certificate:',
        error
      );

      setAlert({
        type: 'error',
        msg: 'Failed to delete certificate.'
      });
    }
  };

  // =========================================================
  // FORM FIELD DEFINITIONS
  // =========================================================

  const fields = [
    {
      key: 'title',
      label: 'Certificate Title *',
      placeholder: 'AWS Certified Developer'
    },
    {
      key: 'issuer',
      label: 'Issuer',
      placeholder: 'Amazon Web Services'
    },
    {
      key: 'issue_date',
      label: 'Issue Date',
      type: 'date'
    },
    {
      key: 'expiry_date',
      label: 'Expiry Date',
      type: 'date'
    },
    {
      key: 'credential_url',
      label: 'Credential URL',
      placeholder: 'https://...'
    }
  ];

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="space-y-6">

      {alert && (
        <Alert
          type={alert.type}
          message={alert.msg}
          onClose={() => setAlert(null)}
        />
      )}

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <h3 className="text-white font-bold text-lg">
          My Certificates ({certs.length})
        </h3>

        <button
          onClick={() => {
            setAlert(null);
            setShowForm(true);
          }}
          className="btn-primary text-sm py-2"
        >
          <Plus size={14} />
          Add Certificate
        </button>

      </div>

      {/* =====================================================
          ADD CERTIFICATE FORM
      ===================================================== */}

      {showForm && (
        <div className="card space-y-4">

          <h3 className="text-white font-semibold">
            New Certificate
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {fields.map(
              ({
                key,
                label,
                placeholder,
                type
              }) => (

                <div key={key}>

                  <label className="input-label">
                    {label}
                  </label>

                  <input
                    type={type ?? 'text'}
                    value={
                      form[
                        key as keyof typeof form
                      ]
                    }
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [key]: e.target.value
                      }))
                    }
                    className="input"
                    placeholder={placeholder}
                  />

                </div>

              )
            )}

          </div>

          <div className="flex gap-3">

            <button
              onClick={save}
              disabled={saving}
              className="btn-primary"
            >
              {saving
                ? 'Saving...'
                : 'Save Certificate'}
            </button>

            <button
              onClick={() => {
                setShowForm(false);
                setAlert(null);
              }}
              className="btn-ghost"
            >
              Cancel
            </button>

          </div>

        </div>
      )}

      {/* =====================================================
          EMPTY STATE
      ===================================================== */}

      {certs.length === 0 ? (

        <div className="card text-center py-16">

          <Award
            size={48}
            className="text-surface-600 mx-auto mb-4"
          />

          <h3 className="text-white font-bold text-xl mb-2">
            No Certificates Yet
          </h3>

          <p className="text-surface-400 mb-6">
            Add your certifications to showcase
            your skills
          </p>

          <button
            onClick={() => {
              setAlert(null);
              setShowForm(true);
            }}
            className="btn-primary"
          >
            <Plus size={16} />
            Add Your First Certificate
          </button>

        </div>

      ) : (

        /* ===================================================
           CERTIFICATE LIST
        =================================================== */

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {certs.map((cert) => (

            <div
              key={cert.id}
              className="card hover:bg-white/10 transition-all group"
            >

              <div className="flex items-start justify-between mb-3">

                <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">

                  <Award
                    size={18}
                    className="text-yellow-400"
                  />

                </div>

                <button
                  onClick={() => del(cert.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-surface-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                  title="Delete certificate"
                >
                  <Trash2 size={14} />
                </button>

              </div>

              <h3 className="text-white font-semibold mb-1">
                {cert.title}
              </h3>

              {cert.issuer && (

                <div className="flex items-center gap-1 text-xs text-surface-400 mb-2">

                  <Building size={10} />

                  {cert.issuer}

                </div>

              )}

              {cert.issue_date && (

                <div className="flex items-center gap-1 text-xs text-surface-400 mb-3">

                  <Calendar size={10} />

                  {new Date(
                    cert.issue_date
                  ).toLocaleDateString()}

                  {cert.expiry_date &&
                    ` – ${new Date(
                      cert.expiry_date
                    ).toLocaleDateString()}`}

                </div>

              )}

              {cert.credential_url && (

                <a
                  href={cert.credential_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors"
                >

                  <ExternalLink size={10} />

                  View Credential

                </a>

              )}

            </div>

          ))}

        </div>

      )}

    </div>
  );
};