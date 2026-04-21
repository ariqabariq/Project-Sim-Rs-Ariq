import React, { useState, useEffect } from 'react';
import { 
  User, Lock, Activity, Users, Calendar, 
  Pill, FileText, Settings, LogOut, 
  Stethoscope, Bed, ClipboardList, Menu, X, Plus, Trash2, Edit,
  ChevronLeft, Search, Bell, Eye, Save, AlertCircle, Clock, HeartPulse,
  Mic, CheckCircle, PauseCircle, AlertTriangle,
  Power, CreditCard, Phone, MapPin, FileCheck, ShieldCheck, Volume2, Image as ImageIcon,
  Mail, ArrowLeft, Briefcase, Ambulance, Moon, Sun, RotateCcw
} from 'lucide-react';

// --- KONFIGURASI KONEKSI ---
const API_URL = 'http://localhost:3001/api'; 
// Pastikan nama filenya persis sama dengan yang ada di foldermu (perhatikan huruf besar/kecilnya)
import logoImg from './logo.png';

// --- DATA DUMMY (CADANGAN) ---
const MOCK_DATA = {
  doctors: [
    { id: 1, name: 'dr. Budi Santoso, Sp.PD', poli: 'Poli Dalam', status: 'Available' },
    { id: 2, name: 'dr. Siti Aminah, Sp.A', poli: 'Poli Anak', status: 'Busy' },
  ],
 // --- GANTI BAGIAN PATIENTS DI DALAM MOCK_DATA ---
  patients: [
    { 
      id: 1, 
      no_rm: 'RM-DUMMY', 
      nik: '1234567890', 
      nama_lengkap: 'Data Contoh (Server Offline)', // Gunakan nama_lengkap
      jenis_kelamin: 'Laki-laki',
      tgl_lahir: '1990-01-01', 
      jenis_asuransi: 'Umum',
      no_hp: '08123456789'
    },
  ],
  medicines: [
    // PERBAIKAN: Menggunakan 'jenis' agar sesuai backend
    { id: 1, name: 'Paracetamol 500mg', stock: 150, jenis: 'Tablet', price: 5000 },
  ],
  inpatients: [
    { id: 1, name: 'Budi (Kamar Melati 01)', doctor: 'dr. Budi', status: 'Perawatan' },
  ]
};

// --- CSS MANUAL ---
const globalStyles = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', sans-serif; }
  body, html, #root { height: 100%; width: 100%; background-color: #f0f2f5; }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .items-center { align-items: center; }
  .justify-center { justify-content: center; }
  .justify-between { justify-content: space-between; }
  .w-full { width: 100%; }
  .h-screen { height: 100vh; }
  .text-center { text-align: center; }

  /* --- FIX FINAL: TOMBOL KALENDER PERMANEN & JELAS --- */
  
  /* 1. Reset posisi input */
  input[type="date"] {
    position: relative;
    cursor: text;
  }

  /* 2. Targetkan ikon kalender browser */
  input[type="date"]::-webkit-calendar-picker-indicator {
    /* WAJIB: Paksa muncul 100% (jangan transparan) */
    opacity: 1 !important;
    
    /* WAJIB: Paksa warna hitam pekat */
    filter: invert(0) !important;
    
    /* TAMPILAN TOMBOL FISIK */
    background-color: #e2e8f0; /* Latar abu-abu terang (seperti tombol) */
    padding: 8px;              /* Ruang klik yang luas */
    border-radius: 8px;        /* Sudut tombol melengkung */
    
    /* Posisi & Ukuran */
    cursor: pointer;
    margin-right: 6px;
    transform: scale(1.1);     /* Perbesar sedikit biar pas */
    transition: all 0.2s ease-in-out;
  }

  /* 3. Efek saat mouse mendekat (Hover) */
  input[type="date"]::-webkit-calendar-picker-indicator:hover {
    background-color: #fee2e2; /* Berubah jadi merah muda */
    transform: scale(1.2);     /* Membesar sedikit */
    box-shadow: 0 2px 4px rgba(0,0,0,0.1); /* Efek bayangan */
  }
  
  .login-bg {
    background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); /* Warna Emerald yang sangat lembut */
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .login-card {
    background: white;
    padding: 2.5rem;
    border-radius: 1.5rem;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    width: 100%;
    max-width: 400px;
    border: 1px solid rgba(255, 255, 255, 0.5);
    animation: fadeIn 0.5s ease-out;
  }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

  .input-group { margin-bottom: 1rem; text-align: left; }
  .input-label { display: block; font-size: 0.75rem; font-weight: 700; color: #64748b; margin-bottom: 0.25rem; margin-left: 0.25rem; }
  .input-wrapper { position: relative; }
  
  /* ICON TIDAK MENGHALANGI KLIK */
  .input-icon { 
      position: absolute; 
      left: 1rem; 
      top: 50%; 
      transform: translateY(-50%); 
      color: #94a3b8; 
      pointer-events: none; 
      z-index: 10;
  }

  /* WARNA INPUT LOGIN & FORM (Fix Teks Putih jadi Hitam) */
  .form-input {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.5rem; 
    border-radius: 0.75rem;
    border: 1px solid #e2e8f0;
    outline: none;
    transition: all 0.2s;
    background: white;
    color: #1e293b !important; /* Warna Teks Hitam */
    font-weight: 500;
  }
  
  .form-select {
    appearance: none;
    background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-position: right 1rem center;
    background-size: 1em;
    color: #1e293b !important; 
  }

  .form-input:focus {
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(150, 0, 25, 0.1);
  }
  .btn-primary {
    width: 100%;
    background-color: #059669 !important; /* Hijau RS Gotong Royong */
    color: white;
    font-weight: 700;
    padding: 0.75rem;
    border-radius: 0.75rem;
    border: none;
    cursor: pointer;
    transition: background-color 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
  .btn-primary:hover { background-color: #047857 !important; } /* Hijau gelap saat di-hover */
  .btn-link { background: none; border: none; cursor: pointer; color: #64748b; font-size: 0.875rem; }
  .btn-link:hover { color: #059669 !important; }
  .text-primary { color: #059669 !important; }
  .text-secondary { color: #64748b; }
   
  .sidebar { background: white; border-right: 1px solid #e2e8f0; }
  .main-content { background-color: #f8fafc; }
  .header { background: white; border-bottom: 1px solid #e2e8f0; }
  .card { background: white; border-radius: 1rem; padding: 1.5rem; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }

  /* --- TEMA GELAP (DARK MODE) --- */
  body.dark-mode {
    background-color: #0f172a;
    color: #f1f5f9;
  }
  body.dark-mode .main-content, body.dark-mode #root {
    background-color: #0f172a !important;
  }
  body.dark-mode .bg-white, body.dark-mode .card, body.dark-mode .sidebar, body.dark-mode .header {
    background-color: #1e293b !important;
    border-color: #334155 !important;
  }
  body.dark-mode .bg-slate-50, body.dark-mode .bg-slate-100 {
    background-color: #0f172a !important;
  }
  body.dark-mode .text-slate-800, body.dark-mode .text-slate-700 {
    color: #f8fafc !important;
  }
  body.dark-mode .text-slate-600, body.dark-mode .text-slate-500 {
    color: #94a3b8 !important;
  }
  body.dark-mode .border-slate-100, body.dark-mode .border-slate-200 {
    border-color: #334155 !important;
  }
  body.dark-mode .form-input, body.dark-mode .form-select {
    background-color: #0f172a !important;
    color: #f8fafc !important;
    border-color: #334155 !important;
  }
  /* Menggelapkan tabel hover dan header tabel */
  body.dark-mode th { background-color: #334155 !important; color: #f8fafc !important; }
  body.dark-mode tr:hover { background-color: #0f172a !important; }

  /* --- FIX: Mengubah semua background warna pastel menjadi gelap di Dark Mode --- */
  body.dark-mode .bg-blue-50,
  body.dark-mode .bg-emerald-50,
  body.dark-mode .bg-green-50,
  body.dark-mode .bg-orange-50,
  body.dark-mode .bg-blue-100,
  body.dark-mode .bg-green-100,
  body.dark-mode .bg-red-100 {
    background-color: #1e293b !important;
    border-color: #334155 !important;
  }
  
  /* Menyesuaikan warna teks agar tetap terbaca jelas di atas warna gelap */
  body.dark-mode .text-blue-600, body.dark-mode .text-blue-700 { color: #93c5fd !important; }
  body.dark-mode .text-red-600, body.dark-mode .text-emerald-700 { color: #fca5a5 !important; }
  body.dark-mode .text-green-600, body.dark-mode .text-green-700 { color: #86efac !important; }
  body.dark-mode .text-orange-600, body.dark-mode .text-orange-700 { color: #fdba74 !important; }
  
  /* Menyesuaikan garis tepi (border) */
  body.dark-mode .border-blue-100, body.dark-mode .border-blue-200,
  body.dark-mode .border-red-100, body.dark-mode .border-green-100 {
    border-color: #334155 !important;
  }

  /* --- FIX DARK MODE UNTUK HALAMAN LOGIN --- */
  body.dark-mode .login-bg { background: #0f172a !important; }
  body.dark-mode .login-card { background: #1e293b !important; border-color: #334155 !important; }

  /* --- FIX KETERBACAAN JUDUL DASHBOARD --- */
  .dashboard-title {
    color: #1e293b !important; /* Slate 800 - dark blue-grey for light mode */
  }

  body.dark-mode .dashboard-title {
    color: #f8fafc !important; /* White for dark mode */
  }

  /* --- FIX WARNA TEKS LOGIN DI DARK MODE --- */
  body.dark-mode .text-primary {
    color: #ffffff !important; /* Memaksa tulisan RS Gotong Royong menjadi putih */
  }
  /* Memaksa teks yang mengandung warna emerald bawaan tailwind menjadi putih di dark mode khusus halaman login */
  body.dark-mode .text-emerald-700 {
    color: #ffffff !important;
  }

`;
  



// --- KOMPONEN UTAMA APLIKASI ---

export default function App() {
  const [user, setUser] = useState(null); 
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  // --- STATE DATA ---
  const [medicines, setMedicines] = useState(MOCK_DATA.medicines);
  const [doctors, setDoctors] = useState(MOCK_DATA.doctors);
  const [patients, setPatients] = useState(MOCK_DATA.patients);
  const [queues, setQueues] = useState([]);
  const [inpatients, setInpatients] = useState(MOCK_DATA.inpatients);
  const [departmentsData, setDepartmentsData] = useState([]);

  // --- KONFIGURASI WAKTU SESI (5 MENIT) ---
  const SESSION_TIMEOUT = 5 * 60 * 1000; // 5 menit dalam milidetik

  // --- 1. EFEK: CEK SESI SAAT REFRESH & SETIAP 10 DETIK ---
  useEffect(() => {
    const checkSession = () => {
      const storedUser = localStorage.getItem('rs_bros_user');
      const lastActive = localStorage.getItem('rs_bros_lastActive');

      if (storedUser && lastActive) {
        const now = new Date().getTime();
        // Cek apakah waktu sekarang dikurangi waktu terakhir aktif masih di bawah 5 menit
        if (now - parseInt(lastActive) < SESSION_TIMEOUT) {
          if (!user) setUser(storedUser); // Pulihkan sesi user
        } else {
          // Jika lebih dari 5 menit, paksa logout
          if (user) {
            alert("Sesi Anda telah habis karena tidak ada aktivitas selama 5 menit. Silakan login kembali.");
            handleLogout();
          }
        }
      }
    };

    checkSession(); // Cek saat pertama kali load
    const interval = setInterval(checkSession, 10000); // Cek secara berkala setiap 10 detik

    return () => clearInterval(interval);
  }, [user]);

  // --- 2. EFEK: PANTAU AKTIVITAS USER UNTUK MERESET TIMER ---
  useEffect(() => {
    const updateActivity = () => {
      // Hanya update waktu jika user sedang login
      if (localStorage.getItem('rs_bros_user')) {
        localStorage.setItem('rs_bros_lastActive', new Date().getTime().toString());
      }
    };

    // Deteksi pergerakan mouse, ketikan keyboard, dan klik
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
    };
  }, []);

  // --- AUTO-FIX: Tailwind Script ---
  useEffect(() => {
    if (!document.querySelector('#tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  // --- EFEK: AMBIL DATA ---
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);
  

  // --- GANTI FUNGSI fetchData INI ---
  const fetchData = async () => {
    try {
      // Ambil Obat
      const resObat = await fetch(`${API_URL}/medicines`).catch(err => console.log("Gagal Obat:", err));
      if(resObat && resObat.ok) { const data = await resObat.json(); setMedicines(data); }

      // Ambil Departemen / Poli
      const resDept = await fetch(`${API_URL}/departments`).catch(err => console.log("Gagal Poli:", err));
      if(resDept && resDept.ok) { 
      const dataDept = await resDept.json(); 
      setDepartmentsData(dataDept); }

      // Ambil Dokter
      const resDokter = await fetch(`${API_URL}/doctors`).catch(err => console.log("Gagal Dokter:", err));
      if(resDokter && resDokter.ok) { const data = await resDokter.json(); setDoctors(data); }

      // Ambil Pasien (INI YANG PENTING)
      console.log("Mengambil data pasien dari server...");
      const resPasien = await fetch(`${API_URL}/patients`);
      
      if(resPasien.ok) { 
        const data = await resPasien.json(); 
        console.log("Data Pasien Diterima:", data); // Cek Console browser (F12)
        setPatients(data); 
      } 
      
      // TAMBAHKAN INI: Ambil Rawat Inap
      const resInap = await fetch(`${API_URL}/inpatients`).catch(err => console.log("Gagal Rawat Inap:", err));
      if(resInap && resInap.ok) { 
          const dataInap = await resInap.json(); 
          setInpatients(dataInap); 
      }

      // Ambil Data Antrian Hari Ini
      const resQueues = await fetch(`${API_URL}/queues`).catch(err => console.log("Gagal antrian:", err));
      if(resQueues && resQueues.ok) { 
          const dataQueues = await resQueues.json(); 
          setQueues(dataQueues); 
      }
      
      else {
        throw new Error("Gagal mengambil pasien");
      }

    } catch (error) {
      console.error("Mode Offline / Error Koneksi:", error);
      // Jangan timpa dengan MOCK_DATA jika kita ingin melihat data asli
      // Tapi untuk keamanan, biarkan mock data jika data kosong
      if (patients.length === 0) setPatients(MOCK_DATA.patients);
    }
  };

  const handleLoginSuccess = (roleData) => {
    setUser(roleData);
    setActiveTab('dashboard');
    
    // Simpan informasi login dan waktu aktif ke browser
    localStorage.setItem('rs_bros_user', roleData);
    localStorage.setItem('rs_bros_lastActive', new Date().getTime().toString());
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
    
    // Hapus informasi login dari browser saat logout
    localStorage.removeItem('rs_bros_user');
    localStorage.removeItem('rs_bros_lastActive');
  };

  // --- MENU ---
  const getMenuItems = () => {
    const common = [
      { id: 'pengaturan', label: 'Pengaturan Akun', icon: Settings },
    ];

    const adminMenu = [
      { id: 'dashboard', label: 'Dashboard Admin', icon: Activity },
      { id: 'antrian', label: 'Antrian & Panggil', icon: Volume2 }, 
      { id: 'formulir-daftar', label: 'Input Pasien Baru', icon: FileCheck },
      { id: 'data-pasien', label: 'Data Pasien', icon: Users },
      { id: 'data-dokter', label: 'Data Dokter', icon: Stethoscope },
      { id: 'poli', label: 'Departemen / Poli', icon: HeartPulse },
      { id: 'rawat-inap', label: 'Rawat Inap', icon: Bed },
      { id: 'apotek', label: 'Apotek & Obat', icon: Pill },
    ];

    const doctorMenu = [
      { id: 'dashboard', label: 'Dashboard Dokter', icon: Activity },
      { id: 'antrian', label: 'Panggil Pasien', icon: Volume2 },
      { id: 'jadwal-dokter', label: 'Jadwal Saya', icon: Calendar },
      { id: 'data-pasien', label: 'Data Pasien', icon: Users },
      { id: 'rawat-inap', label: 'Pasien Rawat Inap', icon: Bed },
    ];

    const patientMenu = [
      { id: 'dashboard', label: 'Beranda Pasien', icon: Activity },
      { id: 'antrian', label: 'Monitor Antrian', icon: Volume2 }, 
      { id: 'formulir-daftar', label: 'Formulir Pendaftaran', icon: FileCheck },
      { id: 'poli', label: 'Info Poli & Dokter', icon: Stethoscope },
      { id: 'riwayat', label: 'Riwayat Medis', icon: FileText },
    ];

    if (user === 'admin') return [...adminMenu, ...common];
    if (user === 'dokter') return [...doctorMenu, ...common];
    if (user === 'pasien') return [...patientMenu, ...common];
    return common;
  };

  // --- STATE TEMA GELAP (DARK MODE) ---
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Cek apakah user sebelumnya sudah memilih dark mode
    return localStorage.getItem('rs_bros_theme') === 'dark';
  });

  // --- EFEK: TERAPKAN TEMA KE SELURUH WEB ---
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('rs_bros_theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('rs_bros_theme', 'light');
    }
  }, [isDarkMode]);
  
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardStats role={user} patients={patients} doctors={doctors} inpatients={inpatients} queues={queues} setActiveTab={setActiveTab} />;
      case 'apotek': return <PharmacyPage data={medicines} />;
      case 'data-dokter':
      case 'jadwal-dokter': return <DoctorsPage data={doctors} role={user} refresh={fetchData} departmentsData={departmentsData} />;

      // HALAMAN 2: Pendaftaran Master Data RM (Baru)
      case 'input_pasien': return <NewRegistrationPage 
          onSuccess={() => {
              fetchData(); // Refresh data pasien otomatis
              setActiveTab('pasien'); // Pindah ke tabel master pasien setelah sukses
          }} 
      />;

      case 'antrian': return <QueuePage 
          queues={queues} 
          patients={patients} 
          departments={departmentsData} 
          doctors={doctors} 
          role={user} 
          refresh={fetchData} 
      />;

      // Di dalam renderContent() di App.jsx
    
      case 'formulir-daftar': return (
          <NewRegistrationPage 
              role={user} 
              // SAAT SUKSES: Ambil data terbaru (fetchData), BARU pindah tab
              onSuccess={() => { fetchData(); setActiveTab('data-pasien'); }} 
          />
      );

      case 'data-pasien': return (
          <PatientsPage 
              data={patients} 
              // KITA KIRIM FUNGSI fetchData AGAR TOMBOL REFRESH BERGUNA
              refresh={fetchData} 
          />
      );
      case 'poli': return <DepartmentPage departmentsData={departmentsData} doctors={doctors} role={user} refresh={fetchData} />;
      case 'rawat-inap': return <InpatientPage data={inpatients} refresh={fetchData} role={user} />;
      case 'pengaturan': return <SettingsPage user={user} setUser={setUser} />;
      case 'riwayat': return <MedicalRecordPage />;
      default: return <div className="p-6 text-center text-slate-500">Halaman sedang dimuat...</div>;
    }
  };

  if (!user) {
    if (!showLogin) {
      // TAMPILKAN LANDING PAGE DULU
      return (
        <>
          <style>{globalStyles}</style>
          <LandingPage onLoginClick={() => setShowLogin(true)} />
        </>
      );
    }
    // JIKA TOMBOL LOGIN DIKLIK, TAMPILKAN LAYAR LOGIN (AuthScreen)
    return (
      <>
        <style>{globalStyles}</style>
        {/* Kirim props onBack agar bisa kembali ke Landing Page */}
        <AuthScreen onLogin={handleLoginSuccess} onBack={() => setShowLogin(false)} />
      </>
    );
  }

  return (
    <>
      <style>{globalStyles}</style>
      <div className="flex h-screen w-full overflow-hidden main-content">
        <aside 
          className={`${isSidebarOpen ? 'w-72' : 'w-20'} sidebar transition-all duration-300 flex flex-col shadow-xl z-30 relative`}
        >
          <div className="h-24 flex items-center justify-center border-b border-emerald-700 bg-[#059669] dark:bg-slate-800 dark:border-slate-700">
            {isSidebarOpen ? (
              <div className="flex flex-col items-center justify-center p-4 w-full">
                {/* LOGO & TEKS HORIZONTAL UNTUK SIDEBAR */}
                <div className="flex items-center gap-3 mb-1">
                  <img src={logoImg} alt="Logo RS" className="h-10 w-10 object-contain drop-shadow-sm" />
                  <div className="text-left leading-tight">
                    <span className="block text-white font-black text-lg tracking-wide">RS GOTONG</span>
                    <span className="block text-emerald-200 font-bold text-sm tracking-widest">ROYONG</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white/90 p-1 rounded-lg shadow-sm">
                 <img src={logoImg} alt="Logo" className="h-8 w-8 object-contain" />
              </div>
            )}
          </div>
           
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="absolute -right-3 top-28 bg-white border border-slate-200 p-1 rounded-full shadow-md text-slate-500 hover:text-[#059669] transition z-50"
          >
            {isSidebarOpen ? <ChevronLeft size={16} /> : <Menu size={16} />}
          </button>

          <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1 custom-scrollbar">
            {getMenuItems().map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 mb-1 ${
                  activeTab === item.id 
                  ? 'bg-[#059669] text-white font-bold shadow-md' 
                  : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <item.icon size={22} className={`${activeTab === item.id ? 'text-white' : ''}`} />
                {isSidebarOpen && <span className="ml-3 text-sm">{item.label}</span>}
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-slate-100">
            <button onClick={handleLogout} className="w-full flex items-center p-3 text-red-500 hover:bg-emerald-50 rounded-xl transition-colors font-medium">
              <LogOut size={20} />
              {isSidebarOpen && <span className="ml-3">Keluar</span>}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="header h-20 flex items-center justify-between px-8 z-20 sticky top-0">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 capitalize tracking-tight dashboard-title"> 
                {activeTab.replace('-', ' ')}
              </h2>
              <p className="text-xs text-slate-400">Selamat datang kembali, {user}</p>
            </div>
            
            <div className="flex items-center gap-6">
              
              {/* TOMBOL TOGGLE DARK MODE */}
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)} 
                className="p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200 transition flex items-center justify-center shadow-sm"
                title={isDarkMode ? "Matikan Tema Gelap" : "Nyalakan Tema Gelap"}
                style={{ backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' }}
              >
                {isDarkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} />}
              </button>

              <div className="flex items-center gap-3 pl-6 border-l border-slate-200" style={{ borderColor: isDarkMode ? '#334155' : '#e2e8f0' }}>
                <div className="text-right hidden md:block">
                  <span className="block text-sm font-bold text-slate-700 capitalize">{user}</span>
                  <span className="block text-xs text-[#059669] bg-[#059669]/10 px-2 py-0.5 rounded-full w-fit ml-auto mt-0.5">● Online</span>
                </div>
                <div className="w-10 h-10 bg-gradient-to-tr from-[#059669] to-red-700 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-[#059669]/30">
                  {user?.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 md:p-8 relative scroll-smooth">
            {renderContent()}
          </main>
        </div>
      </div>
    </>
  );
}

// --- SUB-KOMPONEN HALAMAN ---

function DashboardStats({ role, patients, doctors, inpatients, setActiveTab }) {
  const [isOnDuty, setIsOnDuty] = useState(false);

  if (role === 'dokter') {
    return (
      <div className="space-y-6">
        <div className={`rounded-3xl p-8 shadow-xl transition-all duration-500 flex flex-col md:flex-row items-center justify-between overflow-hidden relative ${isOnDuty ? 'bg-[#059669] text-white' : 'bg-slate-800 text-slate-400'}`}>
           <div className="relative z-10 flex items-center gap-6">
             <div className={`w-20 h-20 rounded-full flex items-center justify-center border-4 ${isOnDuty ? 'border-red-400 bg-red-700' : 'border-slate-600 bg-slate-700'}`}>
                <Stethoscope size={32} className="animate-pulse"/>
             </div>
             <div>
                 <h2 className={`text-3xl font-bold mb-1 ${isOnDuty ? 'text-white' : 'text-white'}`}>
                    {isOnDuty ? 'Anda Sedang Bertugas' : 'Status: Tidak Bertugas'}
                 </h2>
                 <p className={isOnDuty ? 'text-red-100' : 'text-slate-500'}>
                    {isOnDuty ? 'Pasien dapat melihat status ketersediaan anda di poli.' : 'Aktifkan status dinas untuk memulai pelayanan poli.'}
                 </p>
             </div>
           </div>
           
           <button 
             onClick={() => setIsOnDuty(!isOnDuty)}
             className={`relative z-10 mt-6 md:mt-0 px-8 py-3 rounded-full font-bold text-sm flex items-center gap-2 shadow-lg transition-transform active:scale-95 ${isOnDuty ? 'bg-white text-[#059669] hover:bg-emerald-50' : 'bg-red-600 text-white hover:bg-[#059669]'}`}
           >
             <Power size={18} /> {isOnDuty ? 'Akhiri Sesi Dinas' : 'Mulai Dinas Sekarang'}
           </button>
           <Activity className="absolute right-0 bottom-0 text-white opacity-5 w-64 h-64 -mb-10 -mr-10" />
        </div>
      </div>
    );
  }

  if (role === 'pasien') {
     return (
        <div className="space-y-6">
           <div className="bg-gradient-to-r from-[#059669] to-red-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                 <h2 className="text-2xl font-bold mb-2">Selamat Datang di RS Gotong Royong</h2>
                 <p className="text-red-100 max-w-lg mb-6">Kami berkomitmen memberikan pelayanan kesehatan terbaik.</p>
                 <button 
                    onClick={() => setActiveTab('antrian')}
                    className="bg-white text-[#059669] px-8 py-3 rounded-xl font-bold text-sm hover:bg-emerald-50 transition shadow-lg flex items-center gap-2"
                 >
                    Daftar Pelayanan <ChevronLeft size={16} className="rotate-180"/>
                 </button>
              </div>
           </div>
        </div>
     )
  }

  return (
    <div>
      {/* KOTAK HEADER DASHBOARD DENGAN WARNA HIJAU YANG BISA BERADAPTASI */}
      <div className="mb-8 rounded-2xl p-8 bg-emerald-600 dark:bg-emerald-800 text-white shadow-lg relative overflow-hidden">
         <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-2 text-white">Executive Dashboard</h2>
            <p className="text-emerald-100 font-medium">Ringkasan operasional RS Gotong Royong hari ini.</p>
         </div>
         {/* Elemen Dekoratif agar tidak terlalu polos */}
         <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full -mt-20 -mr-20"></div>
         <Activity className="absolute right-10 bottom-4 text-white opacity-10 w-32 h-32" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard icon={Users} label="Total Pasien" value={patients.length} color="bg-blue-500" />
        <StatCard icon={Stethoscope} label="Dokter Aktif" value={doctors.length} color="bg-[#059669]" />
        <StatCard icon={Bed} label="Pasien Dirawat" value={inpatients.length} color="bg-purple-500" />
        <StatCard icon={CreditCard} label="Pendapatan" value="Rp 12jt" color="bg-orange-500" />
      </div>
    </div>
  );
}

function RegistrationPage({ role, queues, setActiveTab }) {
  const isStaff = role === 'admin' || role === 'dokter';
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
           <h3 className="font-bold text-slate-700 text-xl">Monitor Antrian Real-time</h3>
           {role === 'pasien' && (
             <button onClick={() => setActiveTab('formulir-daftar')} className="bg-[#059669] text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-emerald-700">
               + Daftar Baru
             </button>
           )}
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {queues.map((q) => (
            <div key={q.id} className="card relative overflow-hidden">
               <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-slate-700 text-lg">{q.poli}</span>
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">{q.status}</span>
               </div>
               <div className="text-center bg-slate-50 rounded-xl py-6 mb-4">
                  <span className="text-xs text-slate-400 font-bold uppercase">Nomor Antrian</span>
                  <h2 className="text-5xl font-black text-[#059669]">{q.code}-{String(q.current).padStart(3,'0')}</h2>
               </div>
               <div className="text-sm text-slate-500">
                  <p>Dokter: <strong>{q.doctorName}</strong></p>
                  {isStaff && q.currentPatient && (
                    <div className="mt-2 p-2 bg-emerald-50 rounded border border-red-100 text-emerald-700">
                      Pasien: {q.currentPatient.name} ({q.currentPatient.complaint})
                    </div>
                  )}
               </div>
            </div>
          ))}
       </div>
    </div>
  );
}

// --- KOMPONEN HALAMAN APOTEK (FIX: GANTI 'TYPE' JADI 'JENIS' + WARNA FIX) ---
function PharmacyPage() { 
  const API_URL = 'http://localhost:3001/api'; 
  const [medicines, setMedicines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // State Form (PERBAIKAN: Ganti key 'unit' menjadi 'jenis')
  const [formData, setFormData] = useState({
    name: '',
    jenis: 'Tablet', // PERBAIKAN DI SINI (Konsisten dengan backend)
    stock: '', 
    price: ''
  });

  // 1. Ambil Data Obat
  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const res = await fetch(`${API_URL}/medicines`);
      const data = await res.json();
      setMedicines(data);
    } catch (err) {
      console.log("Gagal ambil data obat:", err);
    }
  };

  // 2. LOGIKA SIMPAN (DIPERBAIKI)
  const handleSave = async () => {
    // Validasi
    if (!formData.name || !formData.stock || !formData.price) {
        alert("Mohon lengkapi semua data obat!");
        return;
    }

    console.log("Mengirim data...", formData);

    try {
      let url = `${API_URL}/medicines`;
      let method = 'POST';

      if (isEditing) {
        url = `${API_URL}/medicines/${currentId}`;
        method = 'PUT';
      }

      // Pastikan angka dikirim sebagai angka
      // PERHATIKAN: Sekarang kita mengirim 'jenis'
      const payload = {
          ...formData, 
          stock: parseInt(formData.stock),
          price: parseInt(formData.price)
      };

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
       
      const result = await response.json();
      console.log("Respon Server:", result);

      if (result.success) {
        alert(result.message);
        setShowModal(false); 
        fetchMedicines(); 
        resetForm();
      } else {
          alert("Gagal: " + result.message);
      }
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan koneksi ke server. Cek Terminal Backend.");
    }
  };

  // 3. Hapus
  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus obat ini?")) {
      try {
        await fetch(`${API_URL}/medicines/${id}`, { method: 'DELETE' });
        fetchMedicines();
      } catch (error) {
        alert("Gagal menghapus");
      }
    }
  };

  // 4. Buka Modal Edit
  const handleEditClick = (item) => {
    setFormData({
      name: item.name,
      jenis: item.jenis, // PERBAIKAN: Ambil dari kolom 'jenis'
      stock: item.stock,
      price: item.price
    });
    setCurrentId(item.id);
    setIsEditing(true);
    setShowModal(true);
  };

  // 5. Buka Modal Tambah
  const handleAddClick = () => {
    resetForm();
    setIsEditing(false);
    setShowModal(true);
  }

  const resetForm = () => {
    // PERBAIKAN: Reset 'jenis'
    setFormData({ name: '', jenis: 'Tablet', stock: '', price: '' });
  }

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center mb-4">
         <div>
            <h3 className="text-xl font-bold text-slate-700">Stok Obat Apotek</h3>
            <p className="text-sm text-slate-500">Total: {medicines.length} Obat</p>
         </div>
         <button onClick={handleAddClick} className="bg-[#059669] text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow hover:bg-emerald-700 transition">
            <Plus size={16}/> Tambah Obat
         </button>
      </div>

      {/* TABEL OBAT */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="p-4">Nama Obat</th>
              <th className="p-4">Jenis</th>
              <th className="p-4">Stok</th>
              <th className="p-4">Harga</th>
              <th className="p-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((item) => (
              <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="p-4 font-medium text-slate-700">{item.name}</td>
                {/* PERBAIKAN: Tampilkan item.jenis */}
                <td className="p-4 text-slate-500">{item.jenis}</td>
                <td className="p-4 text-slate-700 font-bold">{item.stock} unit</td>
                <td className="p-4 text-slate-700">Rp {item.price.toLocaleString()}</td>
                <td className="p-4 flex gap-2">
                   <button onClick={() => handleEditClick(item)} className="text-blue-500 hover:bg-blue-50 p-2 rounded transition"><Edit size={16}/></button>
                   <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:bg-emerald-50 p-2 rounded transition"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
            {medicines.length === 0 && (
                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Belum ada data obat.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- MODAL FORMULIR --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
           <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-[fadeIn_0.3s_ease-out]">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-lg font-bold text-slate-800">{isEditing ? 'Edit Data Obat' : 'Tambah Obat Baru'}</h3>
                 <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
              </div>
              
              <div className="space-y-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Nama Obat</label>
                    <input type="text" className="w-full p-2 border rounded-lg focus:border-[#059669] outline-none bg-white text-slate-800" 
                        value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Contoh: Paracetamol" />
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Jenis</label>
                        {/* PERBAIKAN: Ganti value dan onChange ke 'jenis' + Color Fix */}
                        <select className="w-full p-2 border rounded-lg outline-none bg-white text-slate-800"
                            value={formData.jenis} onChange={e => setFormData({...formData, jenis: e.target.value})}>
                            <option>Tablet</option>
                            <option>Kapsul</option>
                            <option>Sirup</option>
                            <option>Injeksi</option>
                            <option>Salep</option>
                            <option>Botol</option>
                            <option>Tube</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Stok</label>
                        <input type="number" className="w-full p-2 border rounded-lg focus:border-[#059669] outline-none bg-white text-slate-800" 
                            value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} placeholder="0" />
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Harga Satuan (Rp)</label>
                    <input type="number" className="w-full p-2 border rounded-lg focus:border-[#059669] outline-none bg-white text-slate-800" 
                        value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="0" />
                 </div>

                 <button 
                    type="button" 
                    onClick={handleSave}
                    className="w-full bg-[#059669] text-white font-bold py-3 rounded-xl mt-4 hover:bg-emerald-700 transition active:scale-95"
                 >
                    {isEditing ? 'Simpan Perubahan' : 'Tambah Obat'}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  )
}

// --- HALAMAN DATA DOKTER (STABIL & BUG WARNA FORM DIPERBAIKI) ---
function DoctorsPage({ data, role, refresh, departmentsData }) {
  const API_URL = 'http://localhost:3001/api'; 
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const [formData, setFormData] = useState({
      name: '', poli: 'Poli Umum', status: 'Aktif',
      sip: '', phone: '',
      hari: 'Senin - Jumat', jamMulai: '08:00', jamSelesai: '16:00'
  });

  const userRole = role?.toLowerCase();
  const canEdit = userRole === 'admin' || userRole === 'dokter';

  const handleAddClick = () => {
      const firstPoli = departmentsData && departmentsData.length > 0 ? departmentsData[0].title : 'Poli Umum';
      setFormData({ 
          name: '', poli: firstPoli, status: 'Aktif', 
          sip: '', phone: '', hari: 'Senin - Jumat', jamMulai: '08:00', jamSelesai: '16:00' 
      });
      setIsEditing(false);
      setShowModal(true);
  };

  const handleEditClick = (item) => {
      let parsedHari = 'Senin - Jumat';
      let parsedMulai = '08:00';
      let parsedSelesai = '16:00';

      if (item.schedule && item.schedule !== '-' && item.schedule.includes(',')) {
          try {
              const parts = item.schedule.split(', ');
              parsedHari = parts[0];
              const times = parts[1].split(' - ');
              parsedMulai = times[0];
              parsedSelesai = times[1];
          } catch(e) { console.log("Gagal memecah jadwal"); }
      }

      setFormData({
          name: item.name, poli: item.poli, status: item.status || 'Aktif',
          sip: item.sip || '', phone: item.phone || '',
          hari: parsedHari, jamMulai: parsedMulai, jamSelesai: parsedSelesai
      });
      setCurrentId(item.id);
      setIsEditing(true);
      setShowModal(true);
  };

  const handleSave = async (e) => {
      e.preventDefault();
      if (!formData.name || !formData.poli) {
          alert("Peringatan: Nama Dokter dan Poli wajib diisi!");
          return;
      }

      const combinedSchedule = `${formData.hari}, ${formData.jamMulai} - ${formData.jamSelesai}`;
      
      const payload = {
          name: formData.name,
          poli: formData.poli,
          status: formData.status,
          sip: formData.sip,
          phone: formData.phone,
          schedule: combinedSchedule 
      };

      try {
          let url = `${API_URL}/doctors`;
          let method = 'POST';
          if (isEditing) { url = `${API_URL}/doctors/${currentId}`; method = 'PUT'; }
          
          const response = await fetch(url, {
              method: method, headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });
          const result = await response.json();
          
          if (result.success) {
              alert(result.message);
              setShowModal(false);
              refresh(); 
          } else {
              alert("Gagal menyimpan data: " + result.message);
          }
      } catch (error) {
          alert("Gagal menghubungi server.");
      }
  };

  const handleDelete = async (id, nama) => {
      if (window.confirm(`Yakin ingin menghapus dokter ${nama}?`)) {
          try {
              const response = await fetch(`${API_URL}/doctors/${id}`, { method: 'DELETE' });
              const result = await response.json();
              if (result.success) refresh();
          } catch (error) { alert("Gagal menghapus data."); }
      }
  };

  return (
      <div className="space-y-6 relative">
          <div className="flex justify-between items-center mb-4">
              <div>
                 <h3 className="text-xl font-bold text-slate-700 dashboard-title">Direktori Tenaga Medis</h3>
                 <p className="text-sm text-slate-500">Total: {data.length} Dokter</p>
              </div>
              {canEdit && (
                 <button onClick={handleAddClick} className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow hover:bg-emerald-700 transition">
                    <Plus size={16}/> Tambah Dokter
                 </button>
              )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                          <th className="p-4">Nama Dokter & SIP</th>
                          <th className="p-4">Poli & Jadwal</th>
                          <th className="p-4">Kontak</th>
                          <th className="p-4">Status</th>
                          {canEdit && <th className="p-4 text-center">Aksi</th>}
                      </tr>
                  </thead>
                  <tbody>
                      {data.map((doc) => (
                          <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                              <td className="p-4 flex items-center gap-3">
                                  <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold">
                                      {doc.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                     <p className="font-bold text-slate-800">{doc.name}</p>
                                     <p className="text-xs text-slate-400">SIP: {doc.sip || '-'}</p>
                                  </div>
                              </td>
                              <td className="p-4">
                                  <p className="text-emerald-700 font-bold flex items-center gap-1">
                                      <Stethoscope size={14}/> {doc.poli}
                                  </p>
                                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                      <Calendar size={12}/> {doc.schedule || 'Belum diatur'}
                                  </p>
                              </td>
                              <td className="p-4 text-slate-600 font-medium">
                                  {doc.phone || '-'}
                              </td>
                              <td className="p-4">
                                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                      doc.status === 'Aktif' || doc.is_duty === 1 ? 'bg-green-50 text-green-700 border-green-200' : 
                                      doc.status === 'Cuti' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                                  }`}>
                                      {doc.status || (doc.is_duty === 1 ? 'Aktif' : 'Nonaktif')}
                                  </span>
                              </td>
                              {canEdit && (
                                  <td className="p-4">
                                      <div className="flex justify-center gap-2">
                                          <button onClick={() => handleEditClick(doc)} className="text-blue-500 hover:bg-blue-50 p-2 rounded"><Edit size={16}/></button>
                                          <button onClick={() => handleDelete(doc.id, doc.name)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={16}/></button>
                                      </div>
                                  </td>
                              )}
                          </tr>
                      ))}
                      {data.length === 0 && (
                          <tr><td colSpan={canEdit ? "5" : "4"} className="p-8 text-center text-slate-400">Belum ada data tenaga medis.</td></tr>
                      )}
                  </tbody>
              </table>
          </div>

          {/* MODAL FORM DENGAN BUG WARNA DIPERBAIKI */}
          {showModal && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                  <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
                      <div className="flex justify-between items-center mb-4">
                          <h3 className="text-xl font-bold text-slate-800">{isEditing ? 'Edit Dokter' : 'Tambah Dokter'}</h3>
                          <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-emerald-500"><X size={20}/></button>
                      </div>
                      <form onSubmit={handleSave} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="md:col-span-2">
                                  <label className="block text-xs font-bold text-slate-500 mb-1">Nama Lengkap & Gelar</label>
                                  <input type="text" required className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="dr. Budi Santoso, Sp.PD" />
                              </div>
                              
                              <div>
                                  <label className="block text-xs font-bold text-slate-500 mb-1">Nomor SIP</label>
                                  <input type="text" className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800" value={formData.sip} onChange={e => setFormData({...formData, sip: e.target.value})} placeholder="123/SIP/2023" />
                              </div>

                              <div>
                                  <label className="block text-xs font-bold text-slate-500 mb-1">Nomor Telepon</label>
                                  <input type="text" className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="08123456789" />
                              </div>

                              <div>
                                  <label className="block text-xs font-bold text-slate-500 mb-1">Departemen / Poli</label>
                                  <select className="form-select w-full p-2.5 border rounded-lg bg-slate-50 text-slate-800" value={formData.poli} onChange={e => setFormData({...formData, poli: e.target.value})}>
                                      {departmentsData && departmentsData.length > 0 ? (
                                          departmentsData.map(dept => <option key={dept.id} value={dept.title} className="text-slate-800">{dept.title}</option>)
                                      ) : <option value="Poli Umum" className="text-slate-800">Poli Umum</option>}
                                  </select>
                              </div>

                              <div>
                                  <label className="block text-xs font-bold text-slate-500 mb-1">Status Kehadiran</label>
                                  <select className="form-select w-full p-2.5 border rounded-lg bg-slate-50 text-slate-800" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                      <option value="Aktif" className="text-slate-800">Aktif Bertugas</option>
                                      <option value="Cuti" className="text-slate-800">Sedang Cuti</option>
                                      <option value="Nonaktif" className="text-slate-800">Nonaktif / Resign</option>
                                  </select>
                              </div>

                              <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                  <label className="block text-xs font-bold text-slate-600 mb-2">Jadwal Praktik</label>
                                  <div className="flex flex-col sm:flex-row gap-3 items-center">
                                      <select className="form-select w-full sm:w-1/2 p-2.5 border rounded-lg bg-white text-slate-800" value={formData.hari} onChange={e => setFormData({...formData, hari: e.target.value})}>
                                          <option value="Senin" className="text-slate-800">Senin</option>
                                          <option value="Selasa" className="text-slate-800">Selasa</option>
                                          <option value="Rabu" className="text-slate-800">Rabu</option>
                                          <option value="Kamis" className="text-slate-800">Kamis</option>
                                          <option value="Jumat" className="text-slate-800">Jumat</option>
                                          <option value="Sabtu" className="text-slate-800">Sabtu</option>
                                          <option value="Minggu" className="text-slate-800">Minggu</option>
                                          <option value="Senin - Jumat" className="text-slate-800">Senin - Jumat</option>
                                          <option value="Setiap Hari" className="text-slate-800">Setiap Hari</option>
                                      </select>
                                      <div className="flex w-full sm:w-1/2 items-center gap-2">
                                          <input type="time" className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800 text-sm" value={formData.jamMulai} onChange={e => setFormData({...formData, jamMulai: e.target.value})} />
                                          <span className="text-slate-400 font-bold">-</span>
                                          <input type="time" className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800 text-sm" value={formData.jamSelesai} onChange={e => setFormData({...formData, jamSelesai: e.target.value})} />
                                      </div>
                                  </div>
                              </div>
                          </div>

                          <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-lg shadow-md mt-4 hover:bg-emerald-700 active:scale-95 transition">
                              Simpan Data Dokter
                          </button>
                      </form>
                  </div>
              </div>
          )}
      </div>
  );
}

// --- HALAMAN INPUT PASIEN BARU (STANDAR RS TIPE A) ---
function NewRegistrationPage({ onSuccess }) {
  const [formData, setFormData] = useState({
    nik: '', nama_lengkap: '', tgl_lahir: '', jenis_kelamin: 'Laki-laki',
    alamat: '', no_hp: '', jenis_asuransi: 'Umum', no_asuransi: '',
    wali_nama: '', wali_hp: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("👉 1. Tombol ditekan! Memulai proses...");

    // Validasi
    if(!formData.nik || !formData.nama_lengkap) {
        alert("NIK dan Nama wajib diisi!");
        return;
    }

    setLoading(true);

    try {
        console.log(`👉 2. Mengirim data ke: ${API_URL}/patients`);
        
        const res = await fetch(`${API_URL}/patients`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(formData)
        });
        
        // ⭐⭐⭐ INI ADALAH BARIS YANG HILANG SEBELUMNYA ⭐⭐⭐
        // Tanpa baris ini, komputer tidak tahu apa itu 'result'
        const result = await res.json(); 
        // ⭐⭐⭐ ----------------------------------------- ⭐⭐⭐

        console.log("👉 3. Respon Server:", result);

        if(result.success) {
            alert(`✅ SUKSES! Pasien Terdaftar.\nNo RM: ${result.no_rm}`);
            if (onSuccess) onSuccess(); 
        } else {
            alert("Gagal: " + result.message);
        }
    } catch(err) {
        console.error("❌ ERROR:", err);
        alert("Gagal menghubungi server.");
    } finally {
        setLoading(false);
    }
  };
  
  const fetchPatients = async () => { 
    console.log("📡 [FE] Fetching Patients...");
    try {
      // PERHATIKAN: Tidak ada method: 'GET' (karena defaultnya sudah GET)
      // Tidak ada body, tidak ada headers.
      const res = await fetch(`${API_URL}/patients`);
      
    } catch (err) { 
      console.error("❌ [FE] Error fetching patients:", err); 
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
       <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
         <FileCheck className="text-[#059669]"/> Formulir Pendaftaran Pasien (Standar RS Tipe A)
       </h2>
       <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* SECTION 1: IDENTITAS UTAMA */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 border-b pb-2">Identitas Kependudukan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-600">NIK (Nomor Induk Kependudukan) *</label>
                    <input type="number" name="nik" value={formData.nik} onChange={handleChange} required className="form-input" placeholder="16 digit NIK KTP"/>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-600">Nama Lengkap (Sesuai KTP) *</label>
                    <input type="text" name="nama_lengkap" value={formData.nama_lengkap} onChange={handleChange} required className="form-input" placeholder="Nama Lengkap"/>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-600">Tempat/Tanggal Lahir</label>
                    <input type="date" name="tgl_lahir" value={formData.tgl_lahir} onChange={handleChange} required className="form-input"/>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-600">Jenis Kelamin</label>
                    <select name="jenis_kelamin" value={formData.jenis_kelamin} onChange={handleChange} className="form-select w-full p-3 border rounded-xl bg-white text-slate-800">
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                    </select>
                </div>
            </div>
          </div>

          {/* SECTION 2: KONTAK & ALAMAT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label className="text-xs font-bold text-slate-600">Nomor HP / WhatsApp</label>
                <input type="text" name="no_hp" value={formData.no_hp} onChange={handleChange} className="form-input" placeholder="08xxx"/>
             </div>
             <div>
                <label className="text-xs font-bold text-slate-600">Alamat Domisili</label>
                <textarea name="alamat" value={formData.alamat} onChange={handleChange} className="form-input h-12 pt-2" placeholder="Alamat lengkap..."></textarea>
             </div>
          </div>

          {/* SECTION 3: PENJAMIN (ASURANSI) */}
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
             <h3 className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-4 border-b border-blue-200 pb-2">Data Penjamin / Asuransi</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-600">Jenis Penjamin</label>
                    <select name="jenis_asuransi" value={formData.jenis_asuransi} onChange={handleChange} className="form-select w-full p-3 border rounded-xl bg-white text-slate-800">
                        <option value="Umum">Umum / Pribadi</option>
                        <option value="BPJS">BPJS Kesehatan</option>
                        <option value="Asuransi Lain">Asuransi Swasta Lain</option>
                    </select>
                </div>
                {formData.jenis_asuransi !== 'Umum' && (
                    <div>
                        <label className="text-xs font-bold text-slate-600">Nomor Kartu Asuransi/BPJS</label>
                        <input type="text" name="no_asuransi" value={formData.no_asuransi} onChange={handleChange} className="form-input" placeholder="Nomor Kartu"/>
                    </div>
                )}
             </div>
          </div>

          {/* SECTION 4: KONTAK DARURAT */}
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="text-xs font-bold text-slate-600">Nama Wali / Kontak Darurat</label>
                <input type="text" name="wali_nama" value={formData.wali_nama} onChange={handleChange} className="form-input" placeholder="Nama Kerabat"/>
             </div>
             <div>
                <label className="text-xs font-bold text-slate-600">No HP Wali</label>
                <input type="text" name="wali_hp" value={formData.wali_hp} onChange={handleChange} className="form-input" placeholder="08xxx"/>
             </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#059669] text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition shadow-lg mt-4">
             {loading ? 'Menyimpan Data...' : 'SIMPAN DATA PASIEN'}
          </button>
       </form>
    </div>
  )
}

// --- GANTI TOTAL FUNCTION PatientsPage INI ---
function PatientsPage({ data, refresh }) {
  const API_URL = 'http://localhost:3001/api'; 
  const [editingPatient, setEditingPatient] = useState(null); // Data pasien yang sedang diedit
  
  // FUNGSI HAPUS
  const handleDelete = async (id, nama) => {
    if (window.confirm(`Yakin ingin menghapus data pasien: ${nama}?`)) {
       try {
          await fetch(`${API_URL}/patients/${id}`, { method: 'DELETE' });
          alert("Data berhasil dihapus!");
          refresh(); // Panggil fungsi refresh dari App.jsx
       } catch (error) {
          alert("Gagal menghapus data.");
       }
    }
  };

  // FUNGSI SIMPAN EDIT
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}/patients/${editingPatient.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editingPatient)
        });
        const result = await res.json();
        if (result.success) {
            alert("Data berhasil diupdate!");
            setEditingPatient(null); // Tutup modal
            refresh(); // Refresh tabel otomatis
        } else {
            alert("Gagal update: " + result.message);
        }
    } catch (err) {
        alert("Error koneksi server");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden relative">
       
       {/* HEADER TABEL */}
       <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
         <div>
           <h3 className="font-bold text-slate-800 text-lg">Master Data Pasien</h3>
           <p className="text-xs text-slate-500">Total terdaftar: {data.length} pasien</p>
         </div>
         <button 
            onClick={() => { console.log("Merefresh data..."); refresh(); }} 
            className="flex items-center gap-2 text-sm text-[#059669] font-bold hover:bg-emerald-50 px-3 py-2 rounded transition"
         >
           <Clock size={16}/> Refresh Data
         </button>
       </div>
       
       {/* TABEL */}
       <div className="overflow-x-auto">
         <table className="w-full text-left text-sm">
           <thead className="bg-[#059669] text-white">
             <tr>
               <th className="p-4 rounded-tl-lg">No. RM</th>
               <th className="p-4">NIK</th>
               <th className="p-4">Nama Lengkap</th>
               <th className="p-4">L/P</th>
               <th className="p-4">Tgl Lahir</th>
               <th className="p-4">Penjamin</th>
               <th className="p-4">Kontak</th>
               <th className="p-4 rounded-tr-lg text-center">Aksi</th>
             </tr>
           </thead>
           <tbody>
             {data.map((p) => (
               <tr key={p.id} className="border-b border-slate-100 hover:bg-emerald-50 transition">
                 <td className="p-4 font-bold text-[#059669]">{p.no_rm}</td>
                 <td className="p-4 font-mono text-slate-500 text-xs">{p.nik}</td>
                 <td className="p-4 font-bold text-slate-700">{p.nama_lengkap}</td>
                 <td className="p-4">{p.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}</td>
                 <td className="p-4 text-slate-600">
                    {p.tgl_lahir ? new Date(p.tgl_lahir).toLocaleDateString('id-ID') : '-'}
                 </td>
                 <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                        p.jenis_asuransi === 'BPJS' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                        {p.jenis_asuransi}
                    </span>
                 </td>
                 <td className="p-4 text-slate-600">{p.no_hp || '-'}</td>
                 <td className="p-4 flex justify-center gap-2">
                    {/* TOMBOL EDIT */}
                    <button onClick={() => setEditingPatient(p)} className="text-blue-500 hover:bg-blue-50 p-2 rounded transition" title="Edit Data">
                        <Edit size={16}/>
                    </button>
                    {/* TOMBOL HAPUS */}
                    <button onClick={() => handleDelete(p.id, p.nama_lengkap)} className="text-red-500 hover:bg-emerald-50 p-2 rounded transition" title="Hapus Data">
                        <Trash2 size={16}/>
                    </button>
                 </td>
               </tr>
             ))}
             {data.length === 0 && (
               <tr><td colSpan="8" className="p-8 text-center text-slate-400 italic">Belum ada data pasien.</td></tr>
             )}
           </tbody>
         </table>
       </div>

       {/* --- MODAL EDIT DATA (POPUP) --- */}
       {editingPatient && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-[fadeIn_0.3s_ease-out] overflow-y-auto max-h-[90vh]">
               <div className="flex justify-between items-center mb-6 border-b pb-2">
                  <h3 className="text-lg font-bold text-slate-800">Edit Data Pasien</h3>
                  <button onClick={() => setEditingPatient(null)} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
               </div>
               
               <form onSubmit={handleUpdate} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500">NIK</label>
                    <input type="text" value={editingPatient.nik} onChange={e => setEditingPatient({...editingPatient, nik: e.target.value})} className="form-input"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500">Nama Lengkap</label>
                    <input type="text" value={editingPatient.nama_lengkap} onChange={e => setEditingPatient({...editingPatient, nama_lengkap: e.target.value})} className="form-input"/>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="text-xs font-bold text-slate-500">Jenis Kelamin</label>
                        <select value={editingPatient.jenis_kelamin} onChange={e => setEditingPatient({...editingPatient, jenis_kelamin: e.target.value})} className="form-select w-full p-2 border rounded-lg bg-white">
                            <option value="Laki-laki">Laki-laki</option>
                            <option value="Perempuan">Perempuan</option>
                        </select>
                     </div>
                     <div>
                        <label className="text-xs font-bold text-slate-500">No. HP</label>
                        <input type="text" value={editingPatient.no_hp} onChange={e => setEditingPatient({...editingPatient, no_hp: e.target.value})} className="form-input"/>
                     </div>
                  </div>
                   <div>
                        <label className="text-xs font-bold text-slate-500">Alamat</label>
                        <textarea value={editingPatient.alamat} onChange={e => setEditingPatient({...editingPatient, alamat: e.target.value})} className="form-input h-20 pt-2"></textarea>
                   </div>
                  
                  <button type="submit" className="w-full bg-[#059669] text-white font-bold py-3 rounded-xl mt-4 hover:bg-emerald-700 transition">
                     Simpan Perubahan
                  </button>
               </form>
            </div>
         </div>
       )}
    </div>
  )
}

// --- FUNCTION InpatientPage INI ---
// --- GANTI TOTAL FUNCTION InpatientPage INI ---
function InpatientPage({ data, refresh, role }) {
  const API_URL = 'http://localhost:3001/api'; 
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const [formData, setFormData] = useState({
      name: '',
      room: '',
      doctor: '',
      status: 'Dirawat'
  });

  const isStaff = role === 'admin' || role === 'dokter';

  const handleAddClick = () => {
      setFormData({ name: '', room: '', doctor: '', status: 'Dirawat' });
      setIsEditing(false);
      setShowModal(true);
  };

  const handleEditClick = (item) => {
      setFormData({
          name: item.name,
          room: item.room,
          doctor: item.doctor,
          status: item.status
      });
      setCurrentId(item.id);
      setIsEditing(true);
      setShowModal(true);
  };

  const handleSave = async (e) => {
      e.preventDefault();
      try {
          let url = `${API_URL}/inpatients`;
          let method = 'POST';

          if (isEditing) {
              url = `${API_URL}/inpatients/${currentId}`;
              method = 'PUT';
          }

          const response = await fetch(url, {
              method: method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(formData)
          });

          const result = await response.json();
          if (result.success) {
              alert(result.message);
              setShowModal(false);
              refresh(); // Refresh data utama
          } else {
              alert("Gagal: " + result.message);
          }
      } catch (error) {
          alert("Error koneksi ke server.");
      }
  };

  const handleDelete = async (id) => {
      if (window.confirm("Yakin ingin menghapus pasien rawat inap ini?")) {
          try {
              await fetch(`${API_URL}/inpatients/${id}`, { method: 'DELETE' });
              refresh();
          } catch (error) {
              alert("Gagal menghapus data.");
          }
      }
  };

  return (
      <div className="space-y-6">
          <div className="flex justify-between items-center">
              <div>
                  <h3 className="text-xl font-bold text-slate-700">Pasien Rawat Inap</h3>
                  <p className="text-sm text-slate-500">Total: {data.length} Pasien</p>
              </div>
              {isStaff && (
                  <button onClick={handleAddClick} className="bg-[#059669] text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow hover:bg-emerald-700 transition">
                      <Plus size={16}/> Tambah Pasien
                  </button>
              )}
          </div>

          {/* TABEL RAWAT INAP */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                          <th className="p-4">Nama Pasien</th>
                          <th className="p-4">Kamar / Ruangan</th>
                          <th className="p-4">DPJP (Dokter)</th>
                          <th className="p-4">Status</th>
                          {isStaff && <th className="p-4 text-center">Aksi</th>}
                      </tr>
                  </thead>
                  <tbody>
                      {data.map((bed) => (
                          <tr key={bed.id} className="border-b border-slate-50 hover:bg-slate-50">
                              <td className="p-4 font-bold text-slate-700">{bed.name}</td>
                              <td className="p-4 text-[#059669] font-medium">{bed.room}</td>
                              <td className="p-4 text-slate-600">{bed.doctor}</td>
                              <td className="p-4">
                                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                      bed.status === 'Pulang' ? 'bg-green-100 text-green-700' : 
                                      bed.status === 'Kritis' ? 'bg-red-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                                  }`}>
                                      {bed.status}
                                  </span>
                              </td>
                              {isStaff && (
                                  <td className="p-4 flex justify-center gap-2">
                                      <button onClick={() => handleEditClick(bed)} className="text-blue-500 hover:bg-blue-50 p-2 rounded transition"><Edit size={16}/></button>
                                      <button onClick={() => handleDelete(bed.id)} className="text-red-500 hover:bg-emerald-50 p-2 rounded transition"><Trash2 size={16}/></button>
                                  </td>
                              )}
                          </tr>
                      ))}
                      {data.length === 0 && (
                          <tr><td colSpan={isStaff ? "5" : "4"} className="p-8 text-center text-slate-400">Belum ada pasien rawat inap.</td></tr>
                      )}
                  </tbody>
              </table>
          </div>

          {/* MODAL FORMULIR YANG DIPERBAIKI UI-NYA */}
          {showModal && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                  <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl animate-[fadeIn_0.3s_ease-out]">
                      <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-bold text-slate-800">
                              {isEditing ? 'Edit Data Rawat Inap' : 'Tambah Rawat Inap Baru'}
                          </h3>
                          <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-red-500 transition-colors bg-slate-100 p-2 rounded-full hover:bg-emerald-50">
                              <X size={20}/>
                          </button>
                      </div>
                      
                      <form onSubmit={handleSave} className="space-y-5">
                          <div>
                              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Nama Pasien</label>
                              <input type="text" required 
                                  className="w-full px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none transition-all placeholder-slate-400" 
                                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Masukkan Nama Lengkap" />
                          </div>
                          
                          <div>
                              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Nama Kamar / Kelas</label>
                              <input type="text" required 
                                  className="w-full px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none transition-all placeholder-slate-400" 
                                  value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} placeholder="Contoh: Mawar 01 (Kelas 1)" />
                          </div>
                          
                          <div>
                              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Dokter DPJP</label>
                              <input type="text" required 
                                  className="w-full px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none transition-all placeholder-slate-400" 
                                  value={formData.doctor} onChange={e => setFormData({...formData, doctor: e.target.value})} placeholder="Nama Dokter Penanggung Jawab" />
                          </div>
                          
                          <div>
                              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Status Keadaan</label>
                              {/* PENGGUNAAN CLASS form-select AGAR ADA ICON PANAH YANG RAPI */}
                              <select className="form-select w-full px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none transition-all cursor-pointer"
                                  value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                  <option value="Dirawat">Sedang Dirawat</option>
                                  <option value="Observasi">Observasi IGD</option>
                                  <option value="Kritis">Kritis (ICU)</option>
                                  <option value="Persiapan Operasi">Persiapan Operasi</option>
                                  <option value="Pulang">Diizinkan Pulang</option>
                              </select>
                          </div>

                          <button type="submit" className="w-full bg-[#059669] text-white font-bold py-4 rounded-xl mt-6 hover:bg-emerald-700 transition-all shadow-lg hover:shadow-[#059669]/30 active:scale-95 flex items-center justify-center gap-2">
                              <Save size={18}/> {isEditing ? 'Simpan Perubahan' : 'Tambahkan Pasien'}
                          </button>
                      </form>
                  </div>
              </div>
          )}
      </div>
  );
}

// --- KOMPONEN PENGATURAN AKUN ---
function SettingsPage({ user, setUser }) { // Menerima props user & fungsi update user
  const API_URL = 'http://localhost:3001/api';
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // Untuk notifikasi sukses/gagal

  // Efek: Saat halaman dibuka, isi form dengan data user yang sedang login
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage(null);

    // Validasi Password
    if (formData.password && formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Konfirmasi password tidak cocok!' });
      return;
    }

    setLoading(true);

    try {
       
      // Panggil API Backend (PUT /api/users/:id)
      const response = await fetch(`${API_URL}/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password // Kirim password hanya jika diisi
        })
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Profil berhasil diperbarui!' });
        
        // Update data user di aplikasi (React State) tanpa perlu login ulang
        setUser(prev => ({
            ...prev,
            name: formData.name,
            email: formData.email
        }));
        
        // Kosongkan field password agar aman
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      } else {
        setMessage({ type: 'error', text: result.message || 'Gagal menyimpan data.' });
      }

    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Terjadi kesalahan koneksi server.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header Kartu */}
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-4">
           <div className="w-16 h-16 bg-gradient-to-br from-[#059669] to-red-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
              {user?.name?.charAt(0).toUpperCase()}
           </div>
           <div>
              <h2 className="text-xl font-bold text-slate-800">Pengaturan Akun</h2>
              <p className="text-slate-500 text-sm">Kelola informasi profil dan keamanan Anda.</p>
           </div>
        </div>

        {/* Form Isi */}
        <div className="p-8">
          {message && (
            <div className={`p-4 mb-6 rounded-xl flex items-center gap-3 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-emerald-50 text-emerald-700 border border-red-200'}`}>
              {message.type === 'success' ? <CheckCircle size={18}/> : <AlertCircle size={18}/>}
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            {/* Bagian Profil */}
            <div>
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Informasi Dasar</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Nama Lengkap</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] outline-none transition" 
                        />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Role / Jabatan</label>
                    <div className="relative">
                        <ShieldCheck className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          value={user?.role?.toUpperCase()} 
                          disabled 
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-bold" 
                        />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">*Role tidak dapat diubah sembarangan.</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Alamat Email</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] outline-none transition" 
                        />
                    </div>
                  </div>
               </div>
            </div>

            {/* Bagian Password */}
            <div className="pt-4">
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Keamanan (Opsional)</h3>
               <p className="text-xs text-slate-500 mb-4">Kosongkan jika tidak ingin mengubah password.</p>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Password Baru</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input 
                          type="password" 
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#059669] outline-none transition" 
                        />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Ulangi Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input 
                          type="password" 
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="••••••••"
                          className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl focus:bg-white outline-none transition ${formData.password && formData.password !== formData.confirmPassword ? 'border-red-500' : 'border-slate-200 focus:border-[#059669]'}`} 
                        />
                    </div>
                  </div>
               </div>
            </div>

            {/* Tombol Simpan */}
            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-6">
               <button 
                type="submit" 
                disabled={loading}
                className="bg-[#059669] text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition active:scale-95 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
               >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save size={18} /> Simpan Perubahan
                    </>
                  )}
               </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}

function MedicalRecordPage() {
    return <div className="p-8 text-center text-slate-500">Riwayat Medis Pasien (Rekam Medis)</div>
}

// --- HALAMAN DEPARTEMEN / POLI (STABIL & FORM JADWAL DIPERBARUI) ---
function DepartmentPage({ departmentsData, doctors, role, refresh }) {
  const API_URL = 'http://localhost:3001/api';
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // STATE BARU: Jadwal dipecah menjadi Hari, Jam Mulai, dan Jam Selesai
  const [formData, setFormData] = useState({
      title: '', description: '', type: 'poli',
      hari: 'Senin - Jumat', jamMulai: '08:00', jamSelesai: '16:00'
  });

  const isAdmin = role?.toLowerCase() === 'admin';

  const displayData = departmentsData?.length > 0 ? departmentsData : [];

  const getDoctorsByPoli = (poliName) => {
    return doctors.filter(doc => doc.poli.toLowerCase().includes(poliName.toLowerCase().replace('poli ', '')));
  };

  const getIcon = (title) => {
     const t = title.toLowerCase();
     if(t.includes('gigi')) return HeartPulse;
     if(t.includes('anak')) return Users;
     if(t.includes('igd') || t.includes('darurat')) return Ambulance;
     if(t.includes('apotek') || t.includes('farmasi') || t.includes('lab')) return Pill;
     return Stethoscope;
  };

  const handleAddClick = () => {
      setFormData({ 
          title: '', description: '', type: 'poli', 
          hari: 'Senin - Jumat', jamMulai: '08:00', jamSelesai: '16:00' 
      });
      setIsEditing(false);
      setShowModal(true);
  };

  const handleEditClick = (item) => {
      let parsedHari = 'Senin - Jumat';
      let parsedMulai = '08:00';
      let parsedSelesai = '16:00';

      // Logika cerdas untuk menerjemahkan format jadwal lama & baru
      if (item.open_time && item.open_time !== '-') {
          if (item.open_time.toUpperCase() === '24 JAM' || item.open_time.includes('00.00 - 23.59')) {
              parsedHari = 'Setiap Hari';
              parsedMulai = '00:00';
              parsedSelesai = '23:59';
          } else if (item.open_time.includes(',')) {
              // Format Baru: "Senin - Jumat, 08:00 - 16:00"
              try {
                  const parts = item.open_time.split(', ');
                  parsedHari = parts[0];
                  const times = parts[1].split(' - ');
                  parsedMulai = times[0];
                  parsedSelesai = times[1];
              } catch(e) { console.log("Gagal memecah jadwal"); }
          } else if (item.open_time.includes('-')) {
              // Format Lama: "08:00 - 16:00"
              try {
                  const times = item.open_time.split(' - ');
                  parsedMulai = times[0].replace('.', ':'); // Jaga-jaga jika pakai titik
                  parsedSelesai = times[1].replace('.', ':');
              } catch(e) {}
          }
      }

      setFormData({
          title: item.title, description: item.description, type: item.type,
          hari: parsedHari, jamMulai: parsedMulai, jamSelesai: parsedSelesai
      });
      setCurrentId(item.id);
      setIsEditing(true);
      setShowModal(true);
  };

  const handleSave = async (e) => {
      e.preventDefault();

      // Menggabungkan kembali jadwal sebelum disimpan ke Database
      let combinedOpenTime;
      if (formData.hari === 'Setiap Hari' && formData.jamMulai === '00:00' && (formData.jamSelesai === '23:59' || formData.jamSelesai === '00:00')) {
          combinedOpenTime = '24 JAM'; // Fitur khusus agar UI badge 24 JAM tetap menyala
      } else {
          combinedOpenTime = `${formData.hari}, ${formData.jamMulai} - ${formData.jamSelesai}`;
      }

      const payload = {
          title: formData.title,
          description: formData.description,
          type: formData.type,
          open_time: combinedOpenTime
      };

      try {
          let url = `${API_URL}/departments`;
          let method = 'POST';
          if (isEditing) {
              url = `${API_URL}/departments/${currentId}`;
              method = 'PUT';
          }
          const response = await fetch(url, {
              method: method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });
          const result = await response.json();
          if (result.success) {
              alert("Data berhasil disimpan!");
              setShowModal(false);
              refresh();
          } else {
              alert("Gagal menyimpan data poli.");
          }
      } catch (error) {
          alert("Error koneksi ke server.");
      }
  };

  const handleDelete = async (id, title) => {
      if (window.confirm(`Yakin ingin menghapus ${title}?`)) {
          try {
             await fetch(`${API_URL}/departments/${id}`, { method: 'DELETE' });
             refresh();
          } catch(e) {
             alert("Gagal menghapus data.");
          }
      }
  };

  return (
     <div className="space-y-8 relative">
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
         <div>
           <h2 className="text-2xl font-bold text-slate-800 dashboard-title">Departemen & Poli</h2>
           <p className="text-slate-500">Kelola informasi layanan medis RS Gotong Royong</p>
         </div>
         {isAdmin && (
            <button onClick={handleAddClick} className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow hover:bg-emerald-700 transition">
               <Plus size={16}/> Tambah Poli / Unit
            </button>
         )}
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
         {displayData.map((dept) => {
            const IconComponent = getIcon(dept.title);
            const poliDoctors = getDoctorsByPoli(dept.title);

            return (
              <div key={dept.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full relative group">
                
                {isAdmin && (
                   <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <button onClick={() => handleEditClick(dept)} className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 shadow" title="Edit Poli"><Edit size={14}/></button>
                      <button onClick={() => handleDelete(dept.id, dept.title)} className="bg-red-500 text-white p-2 rounded hover:bg-red-600 shadow" title="Hapus Poli"><Trash2 size={14}/></button>
                   </div>
                )}

                <div className={`p-6 ${dept.type === 'unit_khusus' ? 'bg-emerald-50' : 'bg-slate-50'} border-b border-slate-100 relative`}>
                    <div className="flex justify-between items-start mb-4">
                       <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg ${dept.type === 'unit_khusus' ? 'bg-emerald-700' : 'bg-emerald-500'}`}>
                          <IconComponent size={24} />
                       </div>
                       <span className={`px-3 py-1 rounded-full text-xs font-bold text-center ${dept.open_time === '24 JAM' ? 'bg-emerald-100 text-emerald-700 animate-pulse' : 'bg-blue-100 text-blue-700'}`}>
                          {dept.open_time}
                       </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{dept.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{dept.description}</p>
                </div>

                <div className="p-6 flex-1 bg-white">
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      {dept.type === 'poli' ? <User size={14}/> : <ShieldCheck size={14}/>}
                      {dept.type === 'poli' ? 'Dokter Bertugas' : 'Unit Khusus'}
                   </h4>
                   <div className="space-y-3">
                      {dept.type === 'poli' && (
                         poliDoctors.length > 0 ? (
                            poliDoctors.map((doc, idx) => (
                               <div key={idx} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100">
                                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                     <Stethoscope size={14}/>
                                  </div>
                                  <div>
                                     <p className="text-sm font-bold text-slate-700">{doc.name}</p>
                                     <p className="text-xs text-emerald-600">Jadwal: {doc.schedule}</p>
                                  </div>
                               </div>
                            ))
                         ) : (
                            <div className="text-center p-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                               <p className="text-sm text-slate-400 italic">Belum ada dokter di poli ini.</p>
                            </div>
                         )
                      )}
                      {dept.type === 'unit_khusus' && (
                          <div className="text-center p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                             <p className="text-sm font-bold text-emerald-700">Layanan Aktif 24/7</p>
                          </div>
                      )}
                   </div>
                </div>
              </div>
            );
         })}
       </div>

       {/* MODAL FORMULIR POLI */}
       {showModal && (
           <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
               <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl animate-[fadeIn_0.3s_ease-out] overflow-y-auto max-h-[90vh]">
                   <div className="flex justify-between items-center mb-6">
                       <h3 className="text-xl font-bold text-slate-800">{isEditing ? 'Edit Layanan/Poli' : 'Tambah Layanan/Poli'}</h3>
                       <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-emerald-500"><X size={20}/></button>
                   </div>
                   <form onSubmit={handleSave} className="space-y-4">
                       <div>
                           <label className="block text-xs font-bold text-slate-500 mb-1">Nama Poli / Layanan</label>
                           <input type="text" required className="form-input w-full p-3 border rounded-xl bg-white text-slate-800" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Cth: Poli Mata" />
                       </div>
                       <div>
                           <label className="block text-xs font-bold text-slate-500 mb-1">Deskripsi Layanan</label>
                           <textarea required className="form-input w-full p-3 border rounded-xl bg-white text-slate-800 h-20" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Jelaskan spesialisasi..."></textarea>
                       </div>
                       
                       <div className="grid grid-cols-1 gap-4">
                           <div>
                               <label className="block text-xs font-bold text-slate-500 mb-1">Kategori</label>
                               {/* PERBAIKAN BUG WARNA: bg-slate-50 text-slate-800 */}
                               <select className="form-select w-full p-3 border rounded-xl bg-slate-50 text-slate-800" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                                   <option value="poli" className="text-slate-800">Poli / Klinik</option>
                                   <option value="unit_khusus" className="text-slate-800">Unit Khusus</option>
                               </select>
                           </div>

                           {/* UI JADWAL OPERASIONAL BARU */}
                           <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                               <label className="block text-xs font-bold text-slate-600 mb-2">Jadwal Operasional</label>
                               <div className="flex flex-col sm:flex-row gap-3 items-center">
                                   <select className="form-select w-full sm:w-1/2 p-2.5 border rounded-lg bg-white text-slate-800" value={formData.hari} onChange={e => setFormData({...formData, hari: e.target.value})}>
                                       <option value="Senin">Senin</option>
                                       <option value="Selasa">Selasa</option>
                                       <option value="Rabu">Rabu</option>
                                       <option value="Kamis">Kamis</option>
                                       <option value="Jumat">Jumat</option>
                                       <option value="Sabtu">Sabtu</option>
                                       <option value="Minggu">Minggu</option>
                                       <option value="Senin - Jumat">Senin - Jumat</option>
                                       <option value="Setiap Hari">Setiap Hari</option>
                                   </select>
                                   <div className="flex w-full sm:w-1/2 items-center gap-2">
                                       <input type="time" className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800 text-sm" value={formData.jamMulai} onChange={e => setFormData({...formData, jamMulai: e.target.value})} />
                                       <span className="text-slate-400 font-bold">-</span>
                                       <input type="time" className="form-input w-full p-2.5 border rounded-lg bg-white text-slate-800 text-sm" value={formData.jamSelesai} onChange={e => setFormData({...formData, jamSelesai: e.target.value})} />
                                   </div>
                               </div>
                           </div>
                       </div>
                       
                       <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg mt-4 hover:bg-emerald-700 active:scale-95 transition-all">
                           {isEditing ? 'Simpan Perubahan' : 'Tambahkan Data'}
                       </button>
                   </form>
               </div>
           </div>
       )}
     </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  );
}

// --- SISTEM LOGIN LENGKAP ---
function AuthScreen({ onLogin, onBack }) {
    const [view, setView] = useState('login'); 
    
    // State untuk Login
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    
    // State untuk Register
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regRole, setRegRole] = useState('pasien'); // DEFAULT ROLE

    const [loading, setLoading] = useState(false);
    
    // LOGIN
    const handleLoginSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      
      try {
         const response = await fetch(`${API_URL}/login`, {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ username, password })
         });
         const result = await response.json();
         if(result.success) {
            onLogin(result.user.role); 
            return;
         } else {
            alert(result.message);
            setLoading(false);
         }
      } catch(err) {
         console.log("Gagal connect ke server, menggunakan mode simulasi.");
         setTimeout(() => {
           setLoading(false);
           if (username === 'admin') onLogin('admin');
           else if (username === 'dokter') onLogin('dokter');
           else if (username === 'pasien') onLogin('pasien');
           else alert("Login Gagal! Pastikan server menyala atau gunakan akun demo.");
         }, 1000);
      }
    };

    // REGISTER (TERHUBUNG KE SERVER)
    const handleRegisterSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
        const response = await fetch(`${API_URL}/register`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
              name: regName,
              email: regEmail,
              password: regPassword,
              role: regRole // MENGIRIM PERAN YANG DIPILIH
           })
        });

        const result = await response.json();

        if (result.success) {
           alert("Pendaftaran Berhasil! Silakan login dengan akun baru Anda.");
           setView('login');
        } else {
           alert("Pendaftaran Gagal: " + (result.message || "Terjadi kesalahan server"));
        }

      } catch (error) {
        console.error(error);
        alert("Gagal menghubungi server! Pastikan backend (server.js) sudah dijalankan.");
      } finally {
        setLoading(false);
      }
    }

    // FORGOT PASSWORD
    const handleForgotSubmit = (e) => {
      e.preventDefault();
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        alert("Link reset password telah dikirim ke email Anda.");
        setView('login');
      }, 1500);
    }
    
    return (
      <div className="login-bg">
        <div className="login-card">

        <div className="text-center" style={{ marginBottom: '2rem' }}>
            {/* LOGO & TEKS VERTIKAL UNTUK LOGIN */}
            <div className="flex flex-col items-center justify-center mb-2">
              <img src={logoImg} alt="Logo RS Gotong Royong" className="h-16 object-contain mb-3 drop-shadow-md" />
              <h2 className="text-2xl font-black text-emerald-700 tracking-tight dark:text-emerald-400">
                RS GOTONG ROYONG
              </h2>
            </div>
            
            <p className="text-slate-500 text-sm dark:text-slate-400">Sistem Informasi Manajemen Terpadu</p>

            {/* TOMBOL KEMBALI KE BERANDA */}
            <button 
                onClick={onBack} 
                className="mt-4 text-sm text-emerald-700 font-bold hover:underline flex items-center justify-center gap-1 mx-auto dark:text-emerald-400"
            >
                <ArrowLeft size={16} /> Kembali ke Halaman Utama
            </button>
          </div>
   
          {/* TAMPILAN LOGIN */}
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit}>
              <div className="input-group">
                <label className="input-label">Username / Email</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={20} />
                  <input type="text" className="form-input" placeholder="admin / dokter / pasien" value={username} onChange={e => setUsername(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={20} />
                  <input type="password" className="form-input" placeholder="********" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
              </div>
              
              <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1.5rem' }}>
                {loading ? 'Memproses...' : 'Masuk Sistem'}
              </button>
              
              <div className="flex justify-between" style={{ marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setView('forgot')} className="btn-link">Lupa Password?</button>
                <button type="button" onClick={() => setView('register')} className="btn-link text-primary" style={{ fontWeight: 'bold' }}>Daftar Akun</button>
              </div>
            </form>
          )}

          {/* TAMPILAN REGISTER DENGAN PILIHAN KATEGORI */}
          {view === 'register' && (
             <form onSubmit={handleRegisterSubmit}>
               <h3 className="text-center text-primary" style={{fontWeight: 'bold', marginBottom: '1.5rem'}}>Pendaftaran Akun Baru</h3>
               
               <div className="input-group">
                 <label className="input-label">Nama Lengkap</label>
                 <div className="input-wrapper">
                   <User className="input-icon" size={20} />
                   <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="Nama sesuai KTP"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                   />
                 </div>
               </div>

               <div className="input-group">
                 <label className="input-label">Email Aktif</label>
                 <div className="input-wrapper">
                   <Mail className="input-icon" size={20} />
                   <input 
                      type="email" 
                      required 
                      className="form-input" 
                      placeholder="contoh@email.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                   />
                 </div>
               </div>

               <div className="input-group">
                 <label className="input-label">Kategori Akun</label>
                 <div className="input-wrapper">
                   <Briefcase className="input-icon" size={20} />
                   <select 
                      className="form-input form-select" 
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value)}
                      style={{ cursor: 'pointer' }}
                   >
                      <option value="pasien">Pasien (Umum)</option>
                      <option value="dokter">Dokter / Medis</option>
                      <option value="admin">Administrator</option>
                   </select>
                 </div>
               </div>

               <div className="input-group">
                 <label className="input-label">Password Baru</label>
                 <div className="input-wrapper">
                   <Lock className="input-icon" size={20} />
                   <input 
                      type="password" 
                      required 
                      className="form-input" 
                      placeholder="Minimal 6 karakter"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                   />
                 </div>
               </div>

               <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1.5rem' }}>
                 {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
               </button>
               <button type="button" onClick={() => setView('login')} className="btn-link w-full text-center" style={{marginTop: '1rem'}}>
                  <ArrowLeft size={14} style={{display:'inline'}}/> Kembali ke Login
               </button>
             </form>
          )}

          {/* TAMPILAN LUPA PASSWORD */}
          {view === 'forgot' && (
             <form onSubmit={handleForgotSubmit}>
               <h3 className="text-center text-primary" style={{fontWeight: 'bold', marginBottom: '1rem'}}>Reset Password</h3>
               <p className="text-center text-secondary" style={{fontSize: '0.8rem', marginBottom: '1.5rem'}}>
                  Masukkan email yang terdaftar. Kami akan mengirimkan instruksi untuk mereset password Anda.
               </p>
               <div className="input-group">
                 <label className="input-label">Email Terdaftar</label>
                 <div className="input-wrapper">
                   <Mail className="input-icon" size={20} />
                   <input type="email" required className="form-input" placeholder="contoh@email.com" />
                 </div>
               </div>
               <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1.5rem', background: '#3b82f6' }}>
                 {loading ? 'Mengirim...' : 'Kirim Link Reset'}
               </button>
               <button type="button" onClick={() => setView('login')} className="btn-link w-full text-center" style={{marginTop: '1rem'}}>
                  Batal, kembali ke Login
               </button>
             </form>
          )}

        </div>
      </div>
    );
  }

// --- HALAMAN LANDING PAGE (DENGAN TEMA MANDIRI & UI DIPERBAIKI) ---
function LandingPage({ onLoginClick }) {
  const [activeTab, setActiveTab] = useState('dokter');
  const [searchQuery, setSearchQuery] = useState('');
  
  // State mandiri untuk membaca apakah mode gelap sedang aktif di sistem
  const [isDark, setIsDark] = useState(document.body.classList.contains('dark-mode'));

  // Fungsi sakelar tema mandiri
  const handleThemeToggle = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.body.classList.add('dark-mode');
      document.documentElement.classList.add('dark');
    } else {
      document.body.classList.remove('dark-mode');
      document.documentElement.classList.remove('dark');
    }
  };

  const getPlaceholder = () => {
    if (activeTab === 'dokter') return 'Ketik nama dokter atau spesialisasi...';
    if (activeTab === 'rs') return 'Ketik nama rumah sakit atau lokasi...';
    return 'Ketik nama layanan atau paket medical check up...';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative overflow-hidden transition-colors">
      
      {/* NAVBAR */}
      <header className="relative z-10 bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
           {/* Jika logoImg kamu error, ia akan otomatis fallback ke teks ini, tapi jika aman, biarkan saja pakai <img> */}
           <h2 className="text-2xl font-black text-emerald-600 tracking-tighter hidden md:block">RS<span className="text-slate-800">GOTONG</span>ROYONG</h2>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <span className="text-sm font-bold text-emerald-600 hidden md:flex items-center gap-2">
            <Phone size={16} /> Hubungi Kami: 1-500-911
          </span>
          
          {/* TOMBOL TEMA YANG SUDAH AKTIF */}
          <button 
            onClick={handleThemeToggle} 
            className="p-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
            title="Ganti Tema Terang/Gelap"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button 
            onClick={onLoginClick}
            className="bg-emerald-600 text-white px-5 py-2.5 md:px-6 rounded-full font-bold text-sm hover:bg-emerald-700 transition-all shadow-md flex items-center gap-2"
          >
            <User size={16} /> <span className="hidden md:inline">Masuk / Daftar</span>
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="relative z-10 flex-1 flex flex-col items-center pt-16 pb-20 px-4">
        <h1 className="text-4xl md:text-5xl font-black text-slate-800 text-center mb-4 tracking-tight">
          Selamat Datang di <span className="text-emerald-600">RS Gotong Royong</span>
        </h1>
        <p className="text-slate-500 text-center max-w-2xl mb-12 text-lg">
          Layanan kesehatan terpadu dan profesional. Temukan dokter spesialis, layanan unggulan, dan paket pemeriksaan kesehatan dengan mudah.
        </p>

        {/* WIDGET PENCARIAN CEPAT (KOTAK PENCARIAN DIPERBAIKI) */}
        <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100 bg-slate-50">
            <button onClick={() => setActiveTab('dokter')} className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'dokter' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}>Cari Dokter</button>
            <button onClick={() => setActiveTab('rs')} className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'rs' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}>Rumah Sakit</button>
            <button onClick={() => setActiveTab('layanan')} className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'layanan' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}>Layanan & MCU</button>
          </div>

          {/* Search Input Area */}
          <div className="p-6 md:p-8 bg-white">
            <div className="relative mb-8 flex items-center">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
              <input 
                type="text" 
                className="w-full pl-12 pr-24 py-4 bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-lg font-medium"
                placeholder={getPlaceholder()}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md">
                Cari
              </button>
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center gap-3 hover:border-emerald-200 hover:shadow-sm cursor-pointer transition-all">
                 <Stethoscope className="text-emerald-600" size={32} />
                 <span className="text-sm font-bold text-slate-700">Cari Dokter</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center gap-3 hover:border-emerald-200 hover:shadow-sm cursor-pointer transition-all">
                 <Activity className="text-emerald-600" size={32} />
                 <span className="text-sm font-bold text-slate-700">Layanan Unggulan</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center gap-3 hover:border-emerald-200 hover:shadow-sm cursor-pointer transition-all">
                 <HeartPulse className="text-emerald-600" size={32} />
                 <span className="text-sm font-bold text-slate-700">Medical Check Up</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center gap-3 hover:border-emerald-200 hover:shadow-sm cursor-pointer transition-all">
                 <Pill className="text-emerald-600" size={32} />
                 <span className="text-sm font-bold text-slate-700">Farmasi & Lab</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-800 text-slate-400 py-6 text-center text-sm relative z-10">
        &copy; {new Date().getFullYear()} RS Gotong Royong Hospital System. Hak Cipta Dilindungi.
      </footer>
    </div>
  );
}

function QuickActionCard({ icon: Icon, title }) {
  return (
    <button className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-100 bg-white hover:border-red-200 hover:shadow-md hover:-translate-y-1 transition-all group">
      <div className="w-12 h-12 bg-emerald-50 text-[#059669] rounded-full flex items-center justify-center mb-3 group-hover:bg-[#059669] group-hover:text-white transition-colors">
        <Icon size={24} />
      </div>
      <span className="text-sm font-bold text-slate-700 text-center">{title}</span>
    </button>
  );
}

// --- HALAMAN ANTRIAN (FULL FITUR: LIVE CLOCK, AKSI, & SUARA) ---
function QueuePage({ queues, patients, departments, doctors, role, refresh }) {
  const API_URL = 'http://localhost:3001/api';
  const [activeTab, setActiveTab] = useState('monitor'); // Default ke monitor
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Update Jam Real-time setiap detik
  useEffect(() => {
      const timer = setInterval(() => setCurrentTime(new Date()), 1000);
      return () => clearInterval(timer);
  }, []);

  const [formData, setFormData] = useState({
      patient_id: '', patient_name: '', poli_name: '', doctor_name: ''
  });

  // Otorisasi: Admin dan Dokter boleh mengelola
  const userRole = role?.toLowerCase();
  const canManage = userRole === 'admin' || userRole === 'dokter';

  // --- LOGIKA FORMULIR PENDAFTARAN ---
  const handlePatientSelect = (e) => {
      const selectedId = e.target.value;
      const selectedPatient = patients.find(p => p.id.toString() === selectedId);
      setFormData({ ...formData, patient_id: selectedId, patient_name: selectedPatient ? selectedPatient.nama_lengkap : '' });
  };

  const handlePoliSelect = (e) => {
      const selectedPoli = e.target.value;
      const availableDoctor = doctors.find(doc => doc.poli.toLowerCase().includes(selectedPoli.toLowerCase().replace('poli ', '')));
      setFormData({ ...formData, poli_name: selectedPoli, doctor_name: availableDoctor ? availableDoctor.name : 'Belum ada dokter jaga' });
  };

  const handleRegisterQueue = async (e) => {
      e.preventDefault();
      if (!formData.patient_id || !formData.poli_name) return alert("Pilih Pasien dan Poli terlebih dahulu.");
      
      try {
          const res = await fetch(`${API_URL}/queues`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
          });
          const result = await res.json();
          if (result.success) {
              alert(`Pendaftaran Berhasil! Nomor: ${result.queue_number}`);
              setFormData({ patient_id: '', patient_name: '', poli_name: '', doctor_name: '' });
              refresh();
              setActiveTab('monitor');
          } else alert("Gagal mendaftar: " + result.message);
      } catch (err) { alert("Error koneksi server."); }
  };

  // --- LOGIKA MANAJEMEN ANTRIAN & SUARA ---
  const playSound = (queueNumber, patientName, poliName) => {
      // Fitur Text-to-Speech bawaan browser
      if ('speechSynthesis' in window) {
          // Ganti format "U-001" menjadi "U kosong kosong satu" agar dibaca jelas
          const formattedNumber = queueNumber.replace('-', ' ').split('').join(' ');
          const textToSpeak = `Nomor antrian, ${formattedNumber}, atas nama, ${patientName}, silakan menuju ke, ${poliName}`;
          
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          utterance.lang = 'id-ID'; // Logat Bahasa Indonesia
          utterance.rate = 0.85; // Kecepatan bicara (sedikit lambat agar jelas)
          utterance.pitch = 1;
          window.speechSynthesis.speak(utterance);
      }
  };

  const handleAction = async (eventOrId, idOrType, actionTypeOrData, queueDataOptional) => {
    let e, id, actionType, queueData;

    if (eventOrId && eventOrId.preventDefault) {
        e = eventOrId; id = idOrType; actionType = actionTypeOrData; queueData = queueDataOptional;
        e.preventDefault();
    } else {
        id = eventOrId; actionType = idOrType; queueData = actionTypeOrData;
    }

    const LOCAL_API = 'http://localhost:3001/api'; 
    let url = '';
    let method = 'PUT';

    // PERBAIKAN: Pisahkan URL khusus untuk 'delete' agar tidak memuat kata '/delete/'
    if (actionType === 'delete') {
        if (!window.confirm("Yakin ingin menghapus antrian ini?")) return;
        url = `${LOCAL_API}/queues/${id}`; // URL yang benar: /api/queues/3
        method = 'DELETE';
    } else {
        url = `${LOCAL_API}/queues/${actionType}/${id}`; // URL untuk call/reset/complete
    }

    console.log(`🚀 Mengirim permintaan ke: ${url} dengan metode: ${method}`);

    try {
        const res = await fetch(url, { 
            method: method,
            headers: { 'Content-Type': 'application/json' }
        });

        if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`Server merespon dengan status ${res.status}: ${errorText}`);
        }

        const result = await res.json();
        if (result.success) {
            await refresh(); 
            if (actionType === 'call' && queueData) {
                playSound(queueData.queue_number, queueData.patient_name, queueData.poli_name);
            }
        } else {
            alert("Gagal: " + result.message);
        }
    } catch (err) {
        console.error("Detail Error Frontend:", err);
        alert(`Koneksi Gagal: ${err.message}`);
    }
};

  return (
      <div className="space-y-6">
          <div className="flex justify-between items-center mb-6 border-b border-slate-200 pb-4">
              <div>
                  <h3 className="text-xl font-bold text-slate-800 dashboard-title">Sistem Antrian & Pemanggilan</h3>
                  <p className="text-sm text-slate-500">Kelola kunjungan poli hari ini.</p>
              </div>
              {/* JAM LIVE */}
              <div className="bg-slate-800 text-emerald-400 px-6 py-2 rounded-xl shadow-inner text-center">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Waktu Server</p>
                  <p className="text-2xl font-mono font-bold tracking-wider">{currentTime.toLocaleTimeString('id-ID')}</p>
              </div>
          </div>

          {canManage && (
              <div className="flex border-b border-slate-200 mb-6">
                  <button onClick={() => setActiveTab('monitor')} className={`px-6 py-3 font-bold text-sm ${activeTab === 'monitor' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}>
                      Layar Monitor Antrian
                  </button>
                  <button onClick={() => setActiveTab('pendaftaran')} className={`px-6 py-3 font-bold text-sm ${activeTab === 'pendaftaran' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}>
                      Pendaftaran Poli Baru
                  </button>
              </div>
          )}

          {/* TAB 1: PENDAFTARAN POLI */}
          {(activeTab === 'pendaftaran' && canManage) && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 max-w-3xl mx-auto">
                  <h4 className="text-lg font-bold text-slate-800 border-b pb-4 mb-6">Daftarkan Pasien ke Antrian</h4>
                  <form onSubmit={handleRegisterQueue} className="space-y-5">
                      <div>
                          <label className="block text-sm font-bold text-slate-700 mb-1">Pilih Pasien Terdaftar</label>
                          {/* TAMBAHKAN text-slate-800 DI SINI */}
                          <select required className="w-full p-3 border rounded-xl bg-slate-50 text-slate-800" value={formData.patient_id} onChange={handlePatientSelect}>
                              <option value="" disabled className="text-slate-500">-- Pilih Pasien --</option>
                              {patients.map(p => <option key={p.id} value={p.id} className="text-slate-800">RM: {p.no_rm} - {p.nama_lengkap}</option>)}
                          </select>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                              <label className="block text-sm font-bold text-slate-700 mb-1">Poli Tujuan</label>
                              {/* TAMBAHKAN text-slate-800 DI SINI */}
                              <select required className="w-full p-3 border rounded-xl bg-slate-50 text-slate-800" value={formData.poli_name} onChange={handlePoliSelect}>
                                  <option value="" disabled className="text-slate-500">-- Pilih Poli --</option>
                                  {departments && departments.filter(d => d.type === 'poli').map(dept => <option key={dept.id} value={dept.title} className="text-slate-800">{dept.title}</option>)}
                              </select>
                          </div>
                          <div>
                              <label className="block text-sm font-bold text-slate-700 mb-1">Dokter Jaga</label>
                              {/* TAMBAHKAN text-slate-800 DI SINI */}
                              <input type="text" readOnly className="w-full p-3 border rounded-xl bg-slate-100 text-slate-800 font-medium" value={formData.doctor_name || '-'} />
                          </div>
                      </div>
                      <button type="submit" className="w-full mt-4 bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-emerald-700 active:scale-95 transition">
                          Cetak Nomor Antrian
                      </button>
                  </form>
              </div>
          )}

          {/* TAB 2: MONITOR & MANAJEMEN ANTRIAN */}
          {(activeTab === 'monitor') && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                 <div className="p-6 bg-slate-50 border-b border-slate-100">
                    <h4 className="text-lg font-bold text-slate-800">Daftar Antrian Hari Ini</h4>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                       <thead className="bg-white text-slate-500 border-b border-slate-200">
                          <tr>
                             <th className="p-4">Waktu Daftar</th>
                             <th className="p-4">No. Antrian</th>
                             <th className="p-4">Poli & Pasien</th>
                             <th className="p-4">Status</th>
                             {canManage && <th className="p-4 text-center">Aksi / Kontrol</th>}
                          </tr>
                       </thead>
                       <tbody>
                          {queues && queues.map((q) => (
                             <tr key={q.id} className={`border-b border-slate-50 hover:bg-slate-50 transition ${q.status === 'Dipanggil' ? 'bg-emerald-50/50' : ''}`}>
                                <td className="p-4 text-slate-500">{new Date(q.created_at).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}</td>
                                <td className="p-4 font-bold text-emerald-700 text-xl">{q.queue_number}</td>
                                <td className="p-4">
                                   <p className="font-bold text-slate-700">{q.poli_name}</p>
                                   <p className="text-xs text-slate-500 mt-1">{q.patient_name}</p>
                                </td>
                                <td className="p-4">
                                   <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                       q.status === 'Menunggu' ? 'bg-orange-50 text-orange-600 border-orange-200' : 
                                       q.status === 'Dipanggil' ? 'bg-blue-50 text-blue-600 border-blue-200 animate-pulse' : 
                                       'bg-green-50 text-green-600 border-green-200'
                                   }`}>
                                       {q.status}
                                   </span>
                                </td>
                                {canManage && (
                                   <td className="p-4">
                                   <div className="flex items-center justify-center gap-2">
                                      {/* Tombol Panggil */}
                                      <button onClick={(e) => handleAction(e, q.id, 'call', q)} className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 shadow flex items-center gap-1 text-xs font-bold">
                                         <Volume2 size={14}/> Panggil
                                      </button>
                                      
                                      {/* Tombol Reset (Kembalikan ke Menunggu) */}
                                      {q.status !== 'Menunggu' && (
                                         <button onClick={(e) => handleAction(e, q.id, 'reset')} className="bg-orange-100 text-orange-600 p-2 rounded hover:bg-orange-200" title="Kembalikan ke Menunggu">
                                             <RotateCcw size={14}/>
                                         </button>
                                      )}
                                 
                                      {/* Tombol Selesai */}
                                      {q.status !== 'Selesai' && (
                                         <button onClick={(e) => handleAction(e, q.id, 'complete')} className="bg-green-100 text-green-600 p-2 rounded hover:bg-green-200" title="Tandai Selesai">
                                             <CheckCircle size={14}/>
                                         </button>
                                      )}
                                 
                                      {/* Tombol Hapus */}
                                      <button onClick={(e) => handleAction(e, q.id, 'delete')} className="bg-red-100 text-red-600 p-2 rounded hover:bg-red-200" title="Hapus Antrian">
                                          <Trash2 size={14}/>
                                      </button>
                                   </div>
                                 </td>
                                )}
                             </tr>
                          ))}
                          {(!queues || queues.length === 0) && (
                             <tr><td colSpan={canManage ? "5" : "4"} className="p-8 text-center text-slate-400">Belum ada pasien mendaftar poli hari ini.</td></tr>
                          )}
                       </tbody>
                    </table>
                 </div>
              </div>
          )}
      </div>
  );
}