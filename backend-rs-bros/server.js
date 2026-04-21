const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001; 

app.use(cors()); 
app.use(bodyParser.json());

// --- MIDDLEWARE LOGGING (DIPERBAIKI) ---
app.use((req, res, next) => {
    console.log(`\n📡 [REQ] ${req.method} ${req.url}`);
    
    // PERBAIKAN: Cek dulu apakah req.body ada sebelum dicek isinya
    if (req.body && Object.keys(req.body).length > 0) {
        console.log(`📦 [BODY]:`, JSON.stringify(req.body, null, 2));
    }
    
    next();
});

// --- KONEKSI DATABASE ---
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',       
  password: '',       
  database: 'rs_gotong_royong' 
});

db.connect((err) => {
  if (err) {
    console.error('❌ [DB ERROR] Gagal Koneksi:', err.sqlMessage);
    return;
  }
  console.log('✅ [DB] Database Terhubung (rs_bros)');
});

// --- API ROUTES ---

// 1. REGISTER
app.post('/api/register', (req, res) => {
    const { name, email, password, role } = req.body;
    const sql = "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
    
    console.log(`🗄️ [SQL] Executing Register User: ${email}`);
    
    db.query(sql, [name, email, password, role], (err) => {
        if (err) {
            console.error("❌ [DB ERROR]:", err.sqlMessage);
            return res.status(500).json({ success: false, message: err.sqlMessage });
        }
        console.log("✅ [DB] Register Success");
        res.json({ success: true });
    });
});

// 2. LOGIN
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE (email = ? OR name = ?) AND password = ?";
    
    console.log(`🗄️ [SQL] Checking Login: ${username}`);

    db.query(sql, [username, username, password], (err, data) => {
        if (err) return res.status(500).json({ success: false });
        if (data.length > 0) {
            console.log(`✅ [AUTH] User Found: ${data[0].name}`);
            res.json({ success: true, user: data[0] });
        } else {
            console.warn(`⚠️ [AUTH] Login Failed: Invalid Credentials`);
            res.json({ success: false, message: 'Login Gagal' });
        }
    });
});

// 3. API PASIEN (RS TIPE A)

// GET: Ambil Semua Pasien
app.get('/api/patients', (req, res) => {
    const sql = "SELECT * FROM patients ORDER BY created_at DESC"; 
    console.log(`🗄️ [SQL] Fetching All Patients...`);
    
    db.query(sql, (err, data) => {
        if (err) {
            console.error("❌ [DB ERROR] Fetch Patients:", err);
            return res.status(500).json([]);
        }
        console.log(`✅ [DB] Retrieved ${data.length} patients`);
        res.json(data);
    });
});

// POST: Tambah Pasien Baru
app.post('/api/patients', (req, res) => {
    const { 
        nik, nama_lengkap, tgl_lahir, jenis_kelamin, 
        alamat, no_hp, jenis_asuransi, no_asuransi, 
        wali_nama, wali_hp 
    } = req.body;

    // Generate No. RM Otomatis
    const no_rm = 'RM-' + Date.now().toString().slice(-8);

    console.log(`📝 [PROCESS] Generating RM: ${no_rm} for ${nama_lengkap}`);

    const sql = `INSERT INTO patients 
    (no_rm, nik, nama_lengkap, tgl_lahir, jenis_kelamin, alamat, no_hp, jenis_asuransi, no_asuransi, wali_nama, wali_hp) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const values = [no_rm, nik, nama_lengkap, tgl_lahir, jenis_kelamin, alamat, no_hp, jenis_asuransi, no_asuransi, wali_nama, wali_hp];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("❌ [DB ERROR] Insert Patient:", err.sqlMessage);
            return res.status(500).json({ success: false, message: err.sqlMessage });
        }
        console.log("✅ [DB] Patient Inserted Successfully ID:", result.insertId);
        res.json({ success: true, message: 'Pasien Berhasil Terdaftar!', no_rm: no_rm });
    });
});

// --- TAMBAHKAN KODE INI DI server.js (DI BAWAH API PASIEN POST) ---

// 5. UPDATE PASIEN (Edit Data)
app.put('/api/patients/:id', (req, res) => {
    const { nik, nama_lengkap, tgl_lahir, jenis_kelamin, no_hp, alamat, jenis_asuransi } = req.body;
    const sql = `UPDATE patients SET 
                 nik=?, nama_lengkap=?, tgl_lahir=?, jenis_kelamin=?, 
                 no_hp=?, alamat=?, jenis_asuransi=? 
                 WHERE id=?`;
    
    // Perhatikan urutan variabel harus sama dengan tanda tanya (?)
    const values = [nik, nama_lengkap, tgl_lahir, jenis_kelamin, no_hp, alamat, jenis_asuransi, req.params.id];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("❌ [DB ERROR] Update Patient:", err.sqlMessage);
            return res.status(500).json({ success: false, message: err.sqlMessage });
        }
        res.json({ success: true, message: "Data berhasil diperbarui!" });
    });
});

// 6. DELETE PASIEN (Hapus Data)
app.delete('/api/patients/:id', (req, res) => {
    const sql = "DELETE FROM patients WHERE id = ?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            console.error("❌ [DB ERROR] Delete Patient:", err.sqlMessage);
            return res.status(500).json({ success: false });
        }
        res.json({ success: true, message: "Data berhasil dihapus!" });
    });
});

// 4. API OBAT
app.get('/api/medicines', (req, res) => {
    db.query("SELECT * FROM medicines", (err, data) => {
        console.log(`✅ [DB] Fetched ${data ? data.length : 0} medicines`);
        res.json(data || []);
    });
});

app.post('/api/medicines', (req, res) => {
    const { name, stock, jenis, price } = req.body; 
    console.log(`💊 [OBAT] Adding: ${name}, ${jenis}`);
    db.query("INSERT INTO medicines (name, stock, jenis, price) VALUES (?, ?, ?, ?)", [name, stock, jenis, price], (err) => {
        if(err) {
            console.error("❌ [DB ERROR] Add Medicine:", err.sqlMessage);
            return res.status(500).json({success:false, message: err.sqlMessage});
        }
        res.json({success:true});
    });
});

// Update & Delete Obat
app.put('/api/medicines/:id', (req, res) => {
    const { name, stock, jenis, price } = req.body;
    db.query("UPDATE medicines SET name=?, stock=?, jenis=?, price=? WHERE id=?", [name, stock, jenis, price, req.params.id], (err) => {
        if(err) return res.status(500).json({success:false});
        res.json({success:true});
    });
});
app.delete('/api/medicines/:id', (req, res) => {
    db.query("DELETE FROM medicines WHERE id=?", [req.params.id], (err) => {
        if(err) return res.status(500).json({success:false});
        res.json({success:true});
    });
});

// 7. API RAWAT INAP
// GET: Ambil Semua Data Rawat Inap
app.get('/api/inpatients', (req, res) => {
    const sql = "SELECT * FROM inpatients ORDER BY id DESC";
    db.query(sql, (err, data) => {
        if (err) {
            console.error("❌ [DB ERROR] Fetch Inpatients:", err.sqlMessage);
            return res.status(500).json([]);
        }
        res.json(data);
    });
});

// POST: Tambah Data Rawat Inap
app.post('/api/inpatients', (req, res) => {
    const { name, room, doctor, status } = req.body;
    const sql = "INSERT INTO inpatients (name, room, doctor, status) VALUES (?, ?, ?, ?)";
    
    db.query(sql, [name, room, doctor, status], (err, result) => {
        if (err) {
            console.error("❌ [DB ERROR] Add Inpatient:", err.sqlMessage);
            return res.status(500).json({ success: false, message: err.sqlMessage });
        }
        res.json({ success: true, message: 'Data Rawat Inap berhasil ditambahkan!' });
    });
});

// PUT: Edit Data Rawat Inap
app.put('/api/inpatients/:id', (req, res) => {
    const { name, room, doctor, status } = req.body;
    const sql = "UPDATE inpatients SET name=?, room=?, doctor=?, status=? WHERE id=?";
    
    db.query(sql, [name, room, doctor, status, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: "Data berhasil diperbarui!" });
    });
});

// DELETE: Hapus Data Rawat Inap
app.delete('/api/inpatients/:id', (req, res) => {
    const sql = "DELETE FROM inpatients WHERE id=?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true, message: "Data berhasil dihapus!" });
    });
});

// --- 8. API DOKTER (FULL CRUD) ---
// GET: Ambil Semua Dokter
app.get('/api/doctors', (req, res) => {
    db.query("SELECT * FROM doctors", (err, data) => {
        if (err) return res.status(500).json([]);
        res.json(data || []);
    });
});

// POST: Tambah dokter baru
app.post('/api/doctors', (req, res) => {
    // PASTIKAN SEMUA VARIABEL INI ADA
    const { name, poli, schedule, sip, phone, status } = req.body;
    const is_duty = status === 'Aktif' ? 1 : 0; 

    db.query("INSERT INTO doctors (name, poli, schedule, is_duty, sip, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?)", 
    [name, poli, schedule || '-', is_duty, sip || '-', phone || '-', status || 'Aktif'], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Data dokter berhasil ditambahkan!' });
    });
});

// PUT: Update data dokter
app.put('/api/doctors/:id', (req, res) => {
    const { name, poli, schedule, sip, phone, status } = req.body;
    const is_duty = status === 'Aktif' ? 1 : 0;

    db.query("UPDATE doctors SET name=?, poli=?, schedule=?, is_duty=?, sip=?, phone=?, status=? WHERE id=?", 
    [name, poli, schedule || '-', is_duty, sip || '-', phone || '-', status || 'Aktif', req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Data dokter berhasil diupdate!' });
    });
});

// DELETE: Hapus Dokter
app.delete('/api/doctors/:id', (req, res) => {
    db.query("DELETE FROM doctors WHERE id=?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true, message: 'Data dokter berhasil dihapus!' });
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`📋 Siap menerima request...`);
});

// --- 9. API DEPARTEMEN / POLI (CRUD) ---
// GET: Ambil data poli
app.get('/api/departments', (req, res) => {
    db.query("SELECT * FROM departments", (err, data) => {
        if (err) return res.status(500).json([]);
        res.json(data || []);
    });
});

// POST: Tambah poli baru
app.post('/api/departments', (req, res) => {
    const { title, description, open_time, type } = req.body;
    db.query("INSERT INTO departments (title, description, open_time, type) VALUES (?, ?, ?, ?)", 
    [title, description, open_time, type || 'poli'], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Poli / Layanan berhasil ditambahkan!' });
    });
});

// PUT: Edit data poli
app.put('/api/departments/:id', (req, res) => {
    const { title, description, open_time, type } = req.body;
    db.query("UPDATE departments SET title=?, description=?, open_time=?, type=? WHERE id=?", 
    [title, description, open_time, type, req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Data Poli berhasil diperbarui!' });
    });
});

// DELETE: Hapus poli
app.delete('/api/departments/:id', (req, res) => {
    db.query("DELETE FROM departments WHERE id=?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true, message: 'Poli berhasil dihapus!' });
    });
});

// ==========================================
// API ANTRIAN (QUEUES) - VERSI STABIL
// ==========================================

// 1. Rute RESET (Wajib di atas)
app.put('/api/queues/reset/:id', (req, res) => {
    console.log(`➡️ [DEBUG] Mencoba RESET ID: ${req.params.id}`);
    db.query("UPDATE queues SET status = 'Menunggu', called_at = NULL WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Status dikembalikan ke Menunggu' });
    });
});

// 2. Rute SELESAI (Wajib di atas)
app.put('/api/queues/complete/:id', (req, res) => {
    console.log(`➡️ [DEBUG] Mencoba SELESAI ID: ${req.params.id}`);
    db.query("UPDATE queues SET status = 'Selesai' WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Antrian diselesaikan' });
    });
});

// 3. Rute PANGGIL
app.put('/api/queues/call/:id', (req, res) => {
    console.log(`➡️ [DEBUG] Mencoba PANGGIL ID: ${req.params.id}`);
    db.query("UPDATE queues SET status = 'Dipanggil', called_at = NOW() WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        res.json({ success: true, message: 'Antrian dipanggil' });
    });
});

// 4. Rute GET & DELETE tetap di bawah
app.get('/api/queues', (req, res) => {
    db.query("SELECT * FROM queues WHERE DATE(created_at) = CURDATE() ORDER BY created_at ASC", (err, data) => {
        if (err) return res.status(500).json([]);
        res.json(data || []);
    });
});

app.delete('/api/queues/:id', (req, res) => {
    db.query("DELETE FROM queues WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true });
    });
});

// POST: Daftarkan pasien ke Poli (Generate Nomor Antrian Otomatis)
app.post('/api/queues', (req, res) => {
    const { patient_id, patient_name, poli_name, doctor_name } = req.body;
    
    // Logika: Cari nomor urut terakhir di poli tersebut pada hari ini
    const countQuery = `
        SELECT COUNT(*) as total FROM queues 
        WHERE poli_name = ? AND DATE(created_at) = CURDATE()
    `;
    
    db.query(countQuery, [poli_name], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.sqlMessage });
        
        // Pembuatan Kode Antrian (Contoh: Poli Umum -> "U", Poli Gigi -> "G")
        const poliCode = poli_name.charAt(poli_name.indexOf(" ") + 1).toUpperCase() || poli_name.charAt(0).toUpperCase();
        const nextNumber = result[0].total + 1;
        const queue_number = `${poliCode}-${nextNumber.toString().padStart(3, '0')}`; // Format A-001

        // Masukkan ke database
        db.query("INSERT INTO queues (patient_id, patient_name, poli_name, doctor_name, queue_number) VALUES (?, ?, ?, ?, ?)", 
        [patient_id, patient_name, poli_name, doctor_name, queue_number], (insertErr) => {
            if (insertErr) return res.status(500).json({ success: false, message: insertErr.sqlMessage });
            res.json({ success: true, message: 'Berhasil mendaftar poli!', queue_number: queue_number });
        });
    });
});

