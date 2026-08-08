```jsx
import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Upload,
  RefreshCw,
  Edit,
  Trash2,
  Search,
  CheckCircle,
  AlertTriangle,
  X,
  Save,
  Zap
} from 'lucide-react';

// Render backend API
const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://watertestingml.onrender.com/api';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);

  const [villages, setVillages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  const [retraining, setRetraining] = useState(false);
  const [retrainStatus, setRetrainStatus] = useState(null);

  const [editingVillage, setEditingVillage] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // ---------------------------------------------------------
  // CHECK EXISTING LOGIN
  // ---------------------------------------------------------
  useEffect(() => {
    const token = localStorage.getItem('adminToken');

    if (token) {
      setIsAuthenticated(true);
      fetchVillages();
    }
  }, []);

  // ---------------------------------------------------------
  // FETCH VILLAGES
  // ---------------------------------------------------------
  const fetchVillages = async () => {
    try {
      const response = await fetch(`${API_URL}/villages`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setVillages(data.data || []);
      } else {
        console.error('Failed to fetch villages:', data);
      }
    } catch (err) {
      console.error('Error fetching admin villages:', err);
    }
  };

  // ---------------------------------------------------------
  // ADMIN LOGIN
  // ---------------------------------------------------------
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);

    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('adminToken', data.token);

        setIsAuthenticated(true);
        setPassword('');
        setLoginError(null);

        fetchVillages();
      } else {
        setLoginError(
          data.message || 'Invalid admin credentials'
        );
      }
    } catch (err) {
      console.error('Login error:', err);
      setLoginError(
        'Server authentication error. Please check the backend connection.'
      );
    }
  };

  // ---------------------------------------------------------
  // LOGOUT
  // ---------------------------------------------------------
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
    setVillages([]);
  };

  // ---------------------------------------------------------
  // EXCEL UPLOAD
  // ---------------------------------------------------------
  const handleFileUpload = async (e) => {
    e.preventDefault();

    if (!uploadFile) {
      setUploadStatus({
        type: 'error',
        message: 'Please select an Excel or CSV file.'
      });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    try {
      const formData = new FormData();
      formData.append('dataset', uploadFile);

      const response = await fetch(
        `${API_URL}/admin/upload-excel`,
        {
          method: 'POST',
          body: formData
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setUploadStatus({
          type: 'success',
          message: data.message
        });

        setUploadFile(null);

        // Reset file input visually
        e.target.reset();

        await fetchVillages();
      } else {
        setUploadStatus({
          type: 'error',
          message: data.error || 'Upload failed'
        });
      }
    } catch (err) {
      console.error('Upload error:', err);

      setUploadStatus({
        type: 'error',
        message:
          'Failed to upload Excel dataset. Check server connection.'
      });
    } finally {
      setUploading(false);
    }
  };

  // ---------------------------------------------------------
  // RETRAIN ML MODEL
  // ---------------------------------------------------------
  const handleRetrain = async () => {
    setRetraining(true);
    setRetrainStatus(null);

    try {
      const response = await fetch(
        `${API_URL}/admin/retrain`,
        {
          method: 'POST'
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setRetrainStatus({
          type: 'success',
          message:
            'Calibrated Random Forest & Model Bundle retrained successfully!'
        });
      } else {
        setRetrainStatus({
          type: 'error',
          message:
            data.error || 'Retraining failed'
        });
      }
    } catch (err) {
      console.error('Retrain error:', err);

      setRetrainStatus({
        type: 'error',
        message:
          'Server error during ML model retraining'
      });
    } finally {
      setRetraining(false);
    }
  };

  // ---------------------------------------------------------
  // DELETE VILLAGE
  // ---------------------------------------------------------
  const handleDelete = async (id, name) => {
    if (
      !window.confirm(
        `Are you sure you want to delete water record for ${name}?`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/villages/${id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        await fetchVillages();
      } else {
        alert(data.error || 'Failed to delete record');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Server error while deleting record');
    }
  };

  // ---------------------------------------------------------
  // OPEN EDIT MODAL
  // ---------------------------------------------------------
  const handleOpenEdit = (village) => {
    setEditingVillage(village);

    setEditFormData({
      ...village
    });
  };

  // ---------------------------------------------------------
  // SAVE EDIT
  // ---------------------------------------------------------
  const handleSaveEdit = async () => {
    if (!editingVillage) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/villages/${editingVillage._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(editFormData)
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setEditingVillage(null);
        setEditFormData({});
        await fetchVillages();
      } else {
        alert(data.error || 'Failed to update record');
      }
    } catch (err) {
      console.error('Edit error:', err);
      alert('Server error while updating record');
    }
  };

  // ---------------------------------------------------------
  // FILTER VILLAGES
  // ---------------------------------------------------------
  const filteredVillages = villages.filter((v) => {
    const village =
      String(v.Village || '').toLowerCase();

    const mandal =
      String(v.Mandal || '').toLowerCase();

    const district =
      String(v.District || '').toLowerCase();

    const search =
      searchQuery.toLowerCase();

    return (
      village.includes(search) ||
      mandal.includes(search) ||
      district.includes(search)
    );
  });

  // =========================================================
  // LOGIN PAGE
  // =========================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">

        <div className="w-full max-w-md">

          <div className="glass-card p-6 sm:p-8 border border-slate-800 rounded-2xl space-y-6 text-center">

            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-cyan-400" />
            </div>

            {/* Heading */}
            <div>
              <h1 className="text-2xl font-bold text-white">
                Admin Authentication
              </h1>

              <p className="text-xs text-slate-400 mt-1">
                Village Water Quality Intelligence System
              </p>
            </div>

            {/* Error */}
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
                {loginError}
              </div>
            )}

            {/* Login Form */}
            <form
              onSubmit={handleLogin}
              className="space-y-4 text-left"
            >

              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Username
                </label>

                <input
                  type="text"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  placeholder="admin"
                  required
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="••••••••"
                  required
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
                />
              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition-all text-sm"
              >
                Sign In to Admin Console
              </button>

            </form>

            {/* Demo credentials */}
            <p className="text-[11px] text-slate-500">
              Default Demo Credentials:
              {' '}
              Username{' '}
              <strong className="text-slate-300">
                admin
              </strong>
              {' '}
              |
              {' '}
              Password{' '}
              <strong className="text-slate-300">
                admin
              </strong>
            </p>

          </div>

        </div>

      </div>
    );
  }

  // =========================================================
  // ADMIN DASHBOARD
  // =========================================================
  return (
    <div className="space-y-8">

      {/* =====================================================
          ADMIN HEADER
      ====================================================== */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

        <div className="flex items-center space-x-4">

          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              System Admin & Water Data Oversight
            </h1>

            <p className="text-sm text-slate-400">
              Import Excel datasets instantly, trigger ML model
              retraining, and manage village records.
            </p>
          </div>

        </div>

        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-rose-400 text-xs font-semibold transition-colors"
        >
          Sign Out
        </button>

      </div>

      {/* =====================================================
          TOP CONTROLS
      ====================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ===================================================
            EXCEL UPLOAD
        ==================================================== */}
        <div className="glass-card p-6 sm:p-8 border border-cyan-500/30 rounded-2xl space-y-4">

          <div className="flex items-center justify-between">

            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-cyan-400" />

              Fast Excel Dataset Importer
              (.xlsx / .csv)
            </h2>

            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">

              <Zap className="w-3 h-3 text-emerald-400" />

              High-Speed Engine

            </span>

          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Batch import village records. Existing records
            will be updated and new villages will be created
            automatically.
          </p>

          {uploadStatus && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                uploadStatus.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}
            >

              {uploadStatus.type === 'success' ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}

              {uploadStatus.message}

            </div>
          )}

          <form
            onSubmit={handleFileUpload}
            className="space-y-4"
          >

            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) =>
                setUploadFile(e.target.files?.[0] || null)
              }
              className="w-full text-xs text-slate-300 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30 cursor-pointer"
            />

            <button
              type="submit"
              disabled={!uploadFile || uploading}
              className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 transition-all text-xs flex items-center justify-center gap-2"
            >

              <Upload className="w-4 h-4" />

              <span>
                {uploading
                  ? 'Batch Importing Dataset...'
                  : 'Instant Dataset Import & Update DB'}
              </span>

            </button>

          </form>

        </div>

        {/* ===================================================
            RETRAIN ML
        ==================================================== */}
        <div className="glass-card p-6 sm:p-8 border border-sky-500/30 rounded-2xl space-y-4 flex flex-col justify-between">

          <div>

            <h2 className="text-base font-bold text-white flex items-center gap-2">

              <RefreshCw className="w-5 h-5 text-cyan-400" />

              Retrain Calibrated ML Engine

            </h2>

            <p className="text-xs text-slate-400 leading-relaxed mt-1">
              Re-fit the Random Forest model with probability
              calibration to update continuous probabilities.
            </p>

          </div>

          {retrainStatus && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                retrainStatus.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}
            >

              {retrainStatus.type === 'success' ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}

              {retrainStatus.message}

            </div>
          )}

          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-50 transition-all text-xs flex items-center justify-center gap-2 shadow-lg"
          >

            <RefreshCw
              className={`w-4 h-4 ${
                retraining ? 'animate-spin' : ''
              }`}
            />

            <span>
              {retraining
                ? 'Retraining ML Models...'
                : 'Execute ML Model Retraining'}
            </span>

          </button>

        </div>

      </div>

      {/* =====================================================
          VILLAGE DATABASE
      ====================================================== */}
      <div className="glass-card p-6 sm:p-8 space-y-6 rounded-2xl">

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

          <div>

            <h2 className="text-lg font-bold text-white">
              Village Water Quality Records
              {' '}
              ({filteredVillages.length})
            </h2>

            <p className="text-xs text-slate-400">
              View, edit parameters, or delete village entries.
            </p>

          </div>

          <div className="relative w-full sm:w-72">

            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              placeholder="Search records..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-cyan-500 focus:outline-none"
            />

          </div>

        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">

          <table className="w-full text-left text-xs">

            <thead className="bg-slate-900/90 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">

              <tr>

                <th className="p-3">Village</th>
                <th className="p-3">Mandal</th>
                <th className="p-3">District</th>
                <th className="p-3">Classification</th>
                <th className="p-3">Safe Prob (%)</th>
                <th className="p-3">Unsafe Prob (%)</th>
                <th className="p-3">Water Quality Score</th>
                <th className="p-3 text-right">Actions</th>

              </tr>

            </thead>

            <tbody className="divide-y divide-slate-800/80 text-slate-300">

              {filteredVillages.map((v, idx) => {

                const isSafe =
                  (
                    v.WaterQualityStatus &&
                    String(v.WaterQualityStatus).toLowerCase() === 'safe'
                  ) ||
                  (
                    v.drinkable &&
                    String(v.drinkable).toLowerCase() === 'drinkable'
                  );

                const safeProb =
                  v.safeProbability ??
                  (isSafe ? 88.0 : 18.0);

                const unsafeProb =
                  v.unsafeProbability ??
                  Number(
                    (100.0 - Number(safeProb)).toFixed(1)
                  );

                const score =
                  v.waterQualityScore ??
                  v.safetyScore ??
                  (isSafe ? 88.0 : 42.0);

                return (
                  <tr
                    key={v._id || idx}
                    className="hover:bg-slate-800/40 transition-colors"
                  >

                    <td className="p-3 font-bold text-white">
                      {v.Village}
                    </td>

                    <td className="p-3">
                      {v.Mandal}
                    </td>

                    <td className="p-3 text-slate-400">
                      {v.District}
                    </td>

                    <td className="p-3">

                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          isSafe
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isSafe
                          ? 'Drinkable'
                          : 'Not Drinkable'}
                      </span>

                    </td>

                    <td className="p-3 font-extrabold text-emerald-400">
                      {safeProb}%
                    </td>

                    <td className="p-3 font-extrabold text-rose-400">
                      {unsafeProb}%
                    </td>

                    <td className="p-3 font-bold text-cyan-300">
                      {score}%
                    </td>

                    <td className="p-3 text-right space-x-2">

                      <button
                        onClick={() =>
                          handleOpenEdit(v)
                        }
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-300 text-slate-400 transition-colors"
                        title="Edit Record"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(
                            v._id,
                            v.Village
                          )
                        }
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                    </td>

                  </tr>
                );
              })}

              {filteredVillages.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="p-8 text-center text-slate-500"
                  >
                    No village records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* =====================================================
          EDIT MODAL
      ====================================================== */}
      {editingVillage && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">

          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-800 pb-3">

              <h3 className="font-bold text-white text-base">
                Edit Water Record -{' '}
                {editingVillage.Village}
              </h3>

              <button
                onClick={() =>
                  setEditingVillage(null)
                }
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">

              {/* pH */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  pH Level
                </label>

                <input
                  type="number"
                  step="0.1"
                  value={editFormData.pH ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      pH: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* TDS */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  TDS (mg/L)
                </label>

                <input
                  type="number"
                  value={editFormData.TDS ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      TDS: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Turbidity */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Turbidity (NTU)
                </label>

                <input
                  type="number"
                  step="0.1"
                  value={editFormData.Turbidity ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Turbidity: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Fluoride */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Fluoride (mg/L)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={editFormData.Fluoride ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Fluoride: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Nitrate */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Nitrate (mg/L)
                </label>

                <input
                  type="number"
                  step="0.1"
                  value={editFormData.Nitrate ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Nitrate: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Iron */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Iron (mg/L)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={editFormData.Iron ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Iron: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Hardness */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Hardness (mg/L)
                </label>

                <input
                  type="number"
                  value={editFormData.Hardness ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Hardness: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Chloride */}
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">
                  Chloride (mg/L)
                </label>

                <input
                  type="number"
                  value={editFormData.Chloride ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Chloride: e.target.value
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                />
              </div>

              {/* Bacteria */}
              <div className="col-span-2">

                <label className="block text-slate-300 mb-1 font-semibold">
                  Bacteria Contamination
                </label>

                <select
                  value={
                    editFormData.Bacteria === 1 ||
                    String(
                      editFormData.Bacteria
                    ).toLowerCase() === 'present'
                      ? 'Present'
                      : 'Absent'
                  }
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      Bacteria:
                        e.target.value === 'Present'
                          ? 1
                          : 0
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
                >

                  <option value="Absent">
                    Absent (Safe)
                  </option>

                  <option value="Present">
                    Present (Hazardous)
                  </option>

                </select>

              </div>

            </div>

            {/* Modal Buttons */}
            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">

              <button
                onClick={() =>
                  setEditingVillage(null)
                }
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Save className="w-4 h-4" />
                Recalculate & Save Changes
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}
```
