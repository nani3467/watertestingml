
import React, { useEffect, useMemo, useState } from 'react';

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

import API_BASE_URL from '../config/api';

// ============================================================
// ADMIN PAGE
// ============================================================

export default function AdminPage() {

  // ==========================================================
  // AUTHENTICATION
  // ==========================================================

  const [isAuthenticated, setIsAuthenticated] =
    useState(false);

  const [username, setUsername] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [loginError, setLoginError] =
    useState('');

  const [loggingIn, setLoggingIn] =
    useState(false);

  // ==========================================================
  // VILLAGES
  // ==========================================================

  const [villages, setVillages] =
    useState([]);

  const [loadingVillages, setLoadingVillages] =
    useState(false);

  const [villageError, setVillageError] =
    useState('');

  const [searchQuery, setSearchQuery] =
    useState('');

  // ==========================================================
  // UPLOAD
  // ==========================================================

  const [uploadFile, setUploadFile] =
    useState(null);

  const [uploading, setUploading] =
    useState(false);

  const [uploadStatus, setUploadStatus] =
    useState(null);

  // ==========================================================
  // RETRAIN
  // ==========================================================

  const [retraining, setRetraining] =
    useState(false);

  const [retrainStatus, setRetrainStatus] =
    useState(null);

  // ==========================================================
  // EDIT
  // ==========================================================

  const [editingVillage, setEditingVillage] =
    useState(null);

  const [editFormData, setEditFormData] =
    useState({});

  const [savingEdit, setSavingEdit] =
    useState(false);

  // ==========================================================
  // CHECK EXISTING LOGIN
  // ==========================================================

  useEffect(() => {

    const token =
      localStorage.getItem('adminToken');

    if (token) {

      setIsAuthenticated(true);

      fetchVillages();

    }

  }, []);

  // ==========================================================
  // FETCH VILLAGES
  // ==========================================================

  const fetchVillages = async () => {

    setLoadingVillages(true);
    setVillageError('');

    try {

      const response = await fetch(
        `${API_BASE_URL}/villages`
      );

      if (!response.ok) {

        throw new Error(
          `Server returned ${response.status}`
        );

      }

      const data =
        await response.json();

      console.log(
        'Village API response:',
        data
      );

      if (data.success) {

        setVillages(
          Array.isArray(data.data)
            ? data.data
            : []
        );

      } else {

        setVillageError(
          data.error ||
          data.message ||
          'Unable to load village records.'
        );

        setVillages([]);

      }

    } catch (error) {

      console.error(
        'Fetch villages error:',
        error
      );

      setVillageError(
        'Cannot connect to the Render backend.'
      );

      setVillages([]);

    } finally {

      setLoadingVillages(false);

    }

  };

  // ==========================================================
  // LOGIN
  // ==========================================================

  const handleLogin = async (event) => {

    event.preventDefault();

    setLoginError('');
    setLoggingIn(true);

    try {

      const response = await fetch(
        `${API_BASE_URL}/admin/login`,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json'
          },

          body: JSON.stringify({
            username:
              username.trim(),

            password:
              password
          })
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API request failed (${response.status}): ${text}`);
      }

      const data =
        await response.json();

      console.log(
        'Login response:',
        data
      );

      if (
        response.ok &&
        data.success
      ) {

        localStorage.setItem(
          'adminToken',
          data.token
        );

        setIsAuthenticated(true);

        setPassword('');

        await fetchVillages();

      } else {

        setLoginError(
          data.message ||
          data.error ||
          'Invalid admin credentials.'
        );

      }

    } catch (error) {

      console.error(
        'Login error:',
        error
      );

      setLoginError(
        'Cannot connect to the backend server.'
      );

    } finally {

      setLoggingIn(false);

    }

  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {

    localStorage.removeItem(
      'adminToken'
    );

    setIsAuthenticated(false);

    setUsername('');

    setPassword('');

    setVillages([]);

  };

  // ==========================================================
  // FILE SELECTION
  // ==========================================================

  const handleFileChange = (event) => {

    const file =
      event.target.files?.[0] ||
      null;

    setUploadFile(file);

    setUploadStatus(null);

  };

  // ==========================================================
  // UPLOAD EXCEL / CSV
  // ==========================================================

  const handleFileUpload = async (event) => {

    event.preventDefault();

    if (!uploadFile) {

      setUploadStatus({
        type: 'error',
        message:
          'Please select an Excel or CSV file.'
      });

      return;

    }

    setUploading(true);

    setUploadStatus(null);

    try {

      const formData =
        new FormData();

      formData.append(
        'dataset',
        uploadFile
      );

      const response =
        await fetch(
          `${API_BASE_URL}/admin/upload-excel`,
          {
            method: 'POST',
            body: formData
          }
        );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API request failed (${response.status}): ${text}`);
      }

      const data =
        await response.json();

      console.log(
        'Upload response:',
        data
      );

      if (
        response.ok &&
        data.success
      ) {

        setUploadStatus({
          type: 'success',

          message:
            data.message ||
            `Successfully imported ${
              data.importedCount || 0
            } records.`
        });

        setUploadFile(null);

        const fileInput =
          document.getElementById(
            'dataset-upload'
          );

        if (fileInput) {

          fileInput.value = '';

        }

        // Refresh database records
        await fetchVillages();

      } else {

        setUploadStatus({
          type: 'error',

          message:
            data.error ||
            data.message ||
            'Dataset upload failed.'
        });

      }

    } catch (error) {

      console.error(
        'Upload error:',
        error
      );

      setUploadStatus({
        type: 'error',

        message:
          'Cannot connect to the backend. Check the Render server.'
      });

    } finally {

      setUploading(false);

    }

  };

  // ==========================================================
  // RETRAIN MODEL
  // ==========================================================

  const handleRetrain = async () => {

    setRetraining(true);

    setRetrainStatus(null);

    try {

      const response =
        await fetch(
          `${API_BASE_URL}/admin/retrain`,
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'application/json'
            }
          }
        );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API request failed (${response.status}): ${text}`);
      }

      const data =
        await response.json();

      console.log(
        'Retrain response:',
        data
      );

      if (
        response.ok &&
        data.success
      ) {

        setRetrainStatus({
          type: 'success',

          message:
            data.message ||
            'ML model retrained successfully.'
        });

      } else {

        setRetrainStatus({
          type: 'error',

          message:
            data.error ||
            data.message ||
            'ML retraining failed.'
        });

      }

    } catch (error) {

      console.error(
        'Retrain error:',
        error
      );

      setRetrainStatus({
        type: 'error',

        message:
          'Cannot connect to the ML backend.'
      });

    } finally {

      setRetraining(false);

    }

  };

  // ==========================================================
  // DELETE VILLAGE
  // ==========================================================

  const handleDelete = async (
    id,
    villageName
  ) => {

    if (!id) {

      alert(
        'This village does not have a valid database ID.'
      );

      return;

    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete the water record for ${villageName}?`
      );

    if (!confirmed) {

      return;

    }

    try {

      const response =
        await fetch(
          `${API_BASE_URL}/villages/${id}`,
          {
            method: 'DELETE'
          }
        );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API request failed (${response.status}): ${text}`);
      }

      const data =
        await response.json();

      console.log(
        'Delete response:',
        data
      );

      if (
        response.ok &&
        data.success
      ) {

        await fetchVillages();

      } else {

        alert(
          data.error ||
          data.message ||
          'Unable to delete record.'
        );

      }

    } catch (error) {

      console.error(
        'Delete error:',
        error
      );

      alert(
        'Server error while deleting record.'
      );

    }

  };

  // ==========================================================
  // OPEN EDIT MODAL
  // ==========================================================

  const handleOpenEdit = (
    village
  ) => {

    setEditingVillage(
      village
    );

    setEditFormData({

      ...village,

      pH:
        village.pH ?? '',

      TDS:
        village.TDS ?? '',

      Turbidity:
        village.Turbidity ?? '',

      Fluoride:
        village.Fluoride ?? '',

      Nitrate:
        village.Nitrate ?? '',

      Iron:
        village.Iron ?? '',

      Hardness:
        village.Hardness ?? '',

      Chloride:
        village.Chloride ?? '',

      Bacteria:
        village.Bacteria ?? 0

    });

  };

  // ==========================================================
  // SAVE EDIT
  // ==========================================================

  const handleSaveEdit = async () => {

    if (!editingVillage?._id) {

      alert(
        'Invalid village record ID.'
      );

      return;

    }

    setSavingEdit(true);

    try {

      const updatedData = {

        ...editFormData,

        pH:
          Number(
            editFormData.pH
          ),

        TDS:
          Number(
            editFormData.TDS
          ),

        Turbidity:
          Number(
            editFormData.Turbidity
          ),

        Fluoride:
          Number(
            editFormData.Fluoride
          ),

        Nitrate:
          Number(
            editFormData.Nitrate
          ),

        Iron:
          Number(
            editFormData.Iron
          ),

        Hardness:
          Number(
            editFormData.Hardness
          ),

        Chloride:
          Number(
            editFormData.Chloride
          ),

        Bacteria:
          Number(
            editFormData.Bacteria
          )

      };

      const response =
        await fetch(
          `${API_BASE_URL}/villages/${editingVillage._id}`,
          {
            method: 'PUT',

            headers: {
              'Content-Type':
                'application/json'
            },

            body:
              JSON.stringify(
                updatedData
              )
          }
        );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API request failed (${response.status}): ${text}`);
      }

      const data =
        await response.json();

      console.log(
        'Edit response:',
        data
      );

      if (
        response.ok &&
        data.success
      ) {

        setEditingVillage(
          null
        );

        setEditFormData({});

        await fetchVillages();

      } else {

        alert(
          data.error ||
          data.message ||
          'Unable to update record.'
        );

      }

    } catch (error) {

      console.error(
        'Edit error:',
        error
      );

      alert(
        'Server error while updating record.'
      );

    } finally {

      setSavingEdit(false);

    }

  };

  // ==========================================================
  // FILTER VILLAGES
  // ==========================================================

  const filteredVillages =
    useMemo(() => {

      const search =
        searchQuery
          .trim()
          .toLowerCase();

      if (!search) {

        return villages;

      }

      return villages.filter(
        (village) => {

          const villageName =
            String(
              village.Village ||
              ''
            ).toLowerCase();

          const mandal =
            String(
              village.Mandal ||
              ''
            ).toLowerCase();

          const district =
            String(
              village.District ||
              ''
            ).toLowerCase();

          return (
            villageName.includes(
              search
            ) ||
            mandal.includes(
              search
            ) ||
            district.includes(
              search
            )
          );

        }
      );

    }, [
      villages,
      searchQuery
    ]);

  // ==========================================================
  // LOGIN SCREEN
  // ==========================================================

  if (!isAuthenticated) {

    return (

      <div className="min-h-screen flex items-center justify-center p-6">

        <div className="w-full max-w-md">

          <div className="glass-card p-8 rounded-2xl border border-slate-800 text-center space-y-6">

            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto">

              <Lock className="w-8 h-8 text-cyan-400" />

            </div>

            <div>

              <h1 className="text-2xl font-bold text-white">

                Admin Authentication

              </h1>

              <p className="text-xs text-slate-400 mt-1">

                Village Water Quality Intelligence System

              </p>

            </div>

            {loginError && (

              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">

                {loginError}

              </div>

            )}

            <form
              onSubmit={handleLogin}
              className="space-y-4 text-left"
            >

              <div>

                <label className="block text-xs font-semibold text-slate-300 mb-1">

                  Username

                </label>

                <input
                  type="text"
                  value={username}
                  onChange={(event) =>
                    setUsername(
                      event.target.value
                    )
                  }
                  placeholder="admin"
                  autoComplete="username"
                  required
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
                />

              </div>

              <div>

                <label className="block text-xs font-semibold text-slate-300 mb-1">

                  Password

                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(
                      event.target.value
                    )
                  }
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
                />

              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 shadow-lg shadow-cyan-500/25 transition-all text-sm"
              >

                {loggingIn
                  ? 'Connecting...'
                  : 'Sign In to Admin Console'}

              </button>

            </form>

            <p className="text-[11px] text-slate-500">

              Default Demo Credentials:
              {' '}

              <strong className="text-slate-300">
                admin
              </strong>

              {' | '}

              Password:

              {' '}

              <strong className="text-slate-300">
                admin
              </strong>

            </p>

            <p className="text-[10px] text-slate-600 break-all">

              API: {API_BASE_URL}

            </p>

          </div>

        </div>

      </div>

    );

  }

  // ==========================================================
  // ADMIN DASHBOARD
  // ==========================================================

  return (

    <div className="space-y-8">

      {/* ======================================================
          HEADER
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

              Import datasets, retrain ML models,
              and manage village water-quality records.

            </p>

          </div>

        </div>

        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-rose-400 text-xs font-semibold"
        >

          Sign Out

        </button>

      </div>


      {/* ======================================================
          DATABASE SUMMARY
      ====================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="glass-card p-5 border border-cyan-500/20">

          <p className="text-xs text-slate-400">
            Total Village Records
          </p>

          <p className="text-3xl font-extrabold text-cyan-400 mt-1">
            {villages.length}
          </p>

        </div>

        <div className="glass-card p-5 border border-emerald-500/20">

          <p className="text-xs text-slate-400">
            Drinkable Records
          </p>

          <p className="text-3xl font-extrabold text-emerald-400 mt-1">

            {
              villages.filter(
                (village) =>
                  String(
                    village.WaterQualityStatus ||
                    ''
                  ).toLowerCase() === 'safe' ||
                  String(
                    village.drinkable ||
                    ''
                  ).toLowerCase() === 'drinkable'
              ).length
            }

          </p>

        </div>

        <div className="glass-card p-5 border border-rose-500/20">

          <p className="text-xs text-slate-400">
            Not Drinkable
          </p>

          <p className="text-3xl font-extrabold text-rose-400 mt-1">

            {
              villages.filter(
                (village) =>
                  !(
                    String(
                      village.WaterQualityStatus ||
                      ''
                    ).toLowerCase() === 'safe' ||
                    String(
                      village.drinkable ||
                      ''
                    ).toLowerCase() === 'drinkable'
                  )
              ).length
            }

          </p>

        </div>

      </div>


      {/* ======================================================
          TOP CONTROLS
      ====================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">


        {/* ====================================================
            UPLOAD
        ==================================================== */}

        <div className="glass-card p-6 sm:p-8 border border-cyan-500/30 space-y-4">

          <div className="flex items-center justify-between gap-3">

            <h2 className="text-base font-bold text-white flex items-center gap-2">

              <Upload className="w-5 h-5 text-cyan-400" />

              Excel Dataset Importer

            </h2>

            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">

              <Zap className="w-3 h-3" />

              Active

            </span>

          </div>

          <p className="text-xs text-slate-400 leading-relaxed">

            Upload your Excel or CSV water-quality
            dataset. Existing village records are
            updated and new villages are created.

          </p>

          {uploadStatus && (

            <div
              className={
                'p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ' +
                (
                  uploadStatus.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                )
              }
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
              id="dataset-upload"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={
                handleFileChange
              }
              className="w-full text-xs text-slate-300 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30 cursor-pointer"
            />

            {uploadFile && (

              <p className="text-xs text-cyan-300">

                Selected:
                {' '}
                {uploadFile.name}

              </p>

            )}

            <button
              type="submit"
              disabled={
                !uploadFile ||
                uploading
              }
              className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 transition-all text-xs flex items-center justify-center gap-2"
            >

              <Upload className="w-4 h-4" />

              {uploading
                ? 'Importing Dataset...'
                : 'Import Dataset & Update Database'}

            </button>

          </form>

        </div>


        {/* ====================================================
            RETRAIN
        ==================================================== */}

        <div className="glass-card p-6 sm:p-8 border border-sky-500/30 space-y-4 flex flex-col justify-between">

          <div>

            <h2 className="text-base font-bold text-white flex items-center gap-2">

              <RefreshCw className="w-5 h-5 text-cyan-400" />

              Retrain ML Engine

            </h2>

            <p className="text-xs text-slate-400 leading-relaxed mt-1">

              Retrain the machine-learning model
              using the current water-quality dataset.

            </p>

          </div>

          {retrainStatus && (

            <div
              className={
                'p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ' +
                (
                  retrainStatus.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                )
              }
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
              className={
                'w-4 h-4 ' +
                (
                  retraining
                    ? 'animate-spin'
                    : ''
                )
              }
            />

            {retraining
              ? 'Retraining ML Models...'
              : 'Execute ML Model Retraining'}

          </button>

        </div>

      </div>


      {/* ======================================================
          DATABASE
      ====================================================== */}

      <div className="glass-card p-6 sm:p-8 space-y-6">

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

          <div>

            <h2 className="text-lg font-bold text-white">

              Village Water Quality Records
              {' '}
              ({filteredVillages.length})

            </h2>

            <p className="text-xs text-slate-400">

              View, edit, or delete village entries.

            </p>

          </div>

          <div className="relative w-full sm:w-72">

            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />

            <input
              type="text"
              value={searchQuery}
              onChange={
                (event) =>
                  setSearchQuery(
                    event.target.value
                  )
              }
              placeholder="Search village, mandal or district..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-cyan-500 focus:outline-none"
            />

          </div>

        </div>


        {/* API ERROR */}

        {villageError && (

          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">

            <div className="font-bold mb-1">
              Unable to load village records
            </div>

            <div>
              {villageError}
            </div>

            <button
              onClick={fetchVillages}
              className="mt-3 px-4 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold"
            >
              Retry
            </button>

          </div>

        )}


        {/* LOADING */}

        {loadingVillages ? (

          <div className="p-12 text-center">

            <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mx-auto" />

            <p className="text-xs text-slate-400 mt-3">

              Loading village records...

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-xs">

              <thead className="bg-slate-900/90 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">

                <tr>

                  <th className="p-3">
                    Village
                  </th>

                  <th className="p-3">
                    Mandal
                  </th>

                  <th className="p-3">
                    District
                  </th>

                  <th className="p-3">
                    Classification
                  </th>

                  <th className="p-3">
                    Safe Prob (%)
                  </th>

                  <th className="p-3">
                    Unsafe Prob (%)
                  </th>

                  <th className="p-3">
                    Quality Score
                  </th>

                  <th className="p-3 text-right">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-800/80 text-slate-300">

                {filteredVillages.length === 0 ? (

                  <tr>

                    <td
                      colSpan="8"
                      className="p-12 text-center"
                    >

                      <div className="text-slate-500">

                        <p className="font-semibold">

                          No village records found.

                        </p>

                        {villages.length === 0 && (

                          <p className="text-xs mt-2">

                            Upload your Excel dataset
                            to populate the database.

                          </p>

                        )}

                      </div>

                    </td>

                  </tr>

                ) : (

                  filteredVillages.map(
                    (village, index) => {

                      const status =
                        String(
                          village.WaterQualityStatus ||
                          ''
                        ).toLowerCase();

                      const drinkable =
                        String(
                          village.drinkable ||
                          ''
                        ).toLowerCase();

                      const isSafe =
                        status === 'safe' ||
                        drinkable === 'drinkable';

                      const safeProb =
                        village.safeProbability !==
                          undefined &&
                        village.safeProbability !==
                          null
                          ? Number(
                              village.safeProbability
                            )
                          : isSafe
                            ? 88
                            : 18;

                      const unsafeProb =
                        village.unsafeProbability !==
                          undefined &&
                        village.unsafeProbability !==
                          null
                          ? Number(
                              village.unsafeProbability
                            )
                          : 100 -
                            safeProb;

                      const score =
                        village.waterQualityScore !==
                          undefined &&
                        village.waterQualityScore !==
                          null
                          ? Number(
                              village.waterQualityScore
                            )
                          : village.safetyScore !==
                              undefined &&
                            village.safetyScore !==
                              null
                            ? Number(
                                village.safetyScore
                              )
                            : isSafe
                              ? 88
                              : 42;

                      return (

                        <tr
                          key={
                            village._id ||
                            index
                          }
                          className="hover:bg-slate-800/40 transition-colors"
                        >

                          <td className="p-3 font-bold text-white">

                            {village.Village ||
                              '-'}

                          </td>

                          <td className="p-3">

                            {village.Mandal ||
                              '-'}

                          </td>

                          <td className="p-3 text-slate-400">

                            {village.District ||
                              '-'}

                          </td>

                          <td className="p-3">

                            <span
                              className={
                                'px-2 py-0.5 rounded-full font-bold ' +
                                (
                                  isSafe
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                )
                              }
                            >

                              {isSafe
                                ? 'Drinkable'
                                : 'Not Drinkable'}

                            </span>

                          </td>

                          <td className="p-3 font-extrabold text-emerald-400">

                            {safeProb.toFixed(1)}%

                          </td>

                          <td className="p-3 font-extrabold text-rose-400">

                            {unsafeProb.toFixed(1)}%

                          </td>

                          <td className="p-3 font-bold text-cyan-300">

                            {score.toFixed(1)}%

                          </td>

                          <td className="p-3 text-right whitespace-nowrap">

                            <button
                              onClick={() =>
                                handleOpenEdit(
                                  village
                                )
                              }
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-300 text-slate-400 transition-colors mr-2"
                              title="Edit Record"
                            >

                              <Edit className="w-3.5 h-3.5" />

                            </button>

                            <button
                              onClick={() =>
                                handleDelete(
                                  village._id,
                                  village.Village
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

                    }
                  )

                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ======================================================
          EDIT MODAL
      ====================================================== */}

      {editingVillage && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">

          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-800 pb-3">

              <h3 className="font-bold text-white text-base">

                Edit Water Record -
                {' '}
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

              {[
                [
                  'pH',
                  'pH Level',
                  '0.1'
                ],

                [
                  'TDS',
                  'TDS (mg/L)',
                  '1'
                ],

                [
                  'Turbidity',
                  'Turbidity (NTU)',
                  '0.1'
                ],

                [
                  'Fluoride',
                  'Fluoride (mg/L)',
                  '0.01'
                ],

                [
                  'Nitrate',
                  'Nitrate (mg/L)',
                  '0.1'
                ],

                [
                  'Iron',
                  'Iron (mg/L)',
                  '0.01'
                ],

                [
                  'Hardness',
                  'Hardness (mg/L)',
                  '1'
                ],

                [
                  'Chloride',
                  'Chloride (mg/L)',
                  '1'
                ]

              ].map(
                ([key, label, step]) => (

                  <div key={key}>

                    <label className="block text-slate-300 mb-1 font-semibold">

                      {label}

                    </label>

                    <input
                      type="number"
                      step={step}
                      value={
                        editFormData[key] ??
                        ''
                      }
                      onChange={
                        (event) =>
                          setEditFormData({
                            ...editFormData,

                            [key]:
                              event.target.value
                          })
                      }
                      className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-bold"
                    />

                  </div>

                )
              )}


              <div className="col-span-2">

                <label className="block text-slate-300 mb-1 font-semibold">

                  Bacteria Contamination

                </label>

                <select
                  value={
                    Number(
                      editFormData.Bacteria
                    ) === 1
                      ? 'Present'
                      : 'Absent'
                  }
                  onChange={
                    (event) =>
                      setEditFormData({
                        ...editFormData,

                        Bacteria:
                          event.target.value ===
                          'Present'
                            ? 1
                            : 0
                      })
                  }
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
                >

                  <option value="Absent">
                    Absent
                  </option>

                  <option value="Present">
                    Present
                  </option>

                </select>

              </div>

            </div>


            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">

              <button
                onClick={() =>
                  setEditingVillage(null)
                }
                disabled={savingEdit}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 disabled:opacity-50"
              >

                Cancel

              </button>

              <button
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow disabled:opacity-50"
              >

                {savingEdit ? (

                  <RefreshCw className="w-4 h-4 animate-spin" />

                ) : (

                  <Save className="w-4 h-4" />

                )}

                {savingEdit
                  ? 'Saving...'
                  : 'Recalculate & Save'}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}
