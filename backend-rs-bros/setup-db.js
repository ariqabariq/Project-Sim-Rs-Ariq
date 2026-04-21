const mysql = require('mysql2');

// Konfigurasi Koneksi (Tanpa Nama Database di awal untuk membuat DB baru)
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: ''
});

const dbName = 'rs_gotong_royong';

connection.connect(err => {
    if (err) {
        console.error('❌ Gagal terhubung ke MySQL:', err);
        return;
    }
    console.log('🚀 Terhubung ke MySQL. Memulai migrasi...');

    // 1. Buat Database
    connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`, (err) => {
        if (err) throw err;
        console.log(`✅ Database ${dbName} siap.`);

        connection.changeUser({ database: dbName }, (err) => {
            if (err) throw err;

            // 2. Buat Tabel Departments
            const createDepartments = `
                CREATE TABLE IF NOT EXISTS departments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    title VARCHAR(100),
                    description TEXT,
                    open_time VARCHAR(50),
                    type VARCHAR(50)
                )`;
            
            // 3. Buat Tabel Doctors
            const createDoctors = `
                CREATE TABLE IF NOT EXISTS doctors (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    poli VARCHAR(50) NOT NULL,
                    schedule VARCHAR(100) NOT NULL,
                    is_duty TINYINT(1) DEFAULT 0,
                    sip VARCHAR(50),
                    phone VARCHAR(20),
                    status VARCHAR(50) DEFAULT 'Aktif'
                )`;

            // 4. Buat Tabel Patients
            const createPatients = `
                CREATE TABLE IF NOT EXISTS patients (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    no_rm VARCHAR(20) UNIQUE,
                    nik VARCHAR(16) UNIQUE NOT NULL,
                    nama_lengkap VARCHAR(100) NOT NULL,
                    tgl_lahir DATE NOT NULL,
                    jenis_kelamin ENUM('Laki-laki', 'Perempuan') NOT NULL,
                    alamat TEXT,
                    no_hp VARCHAR(15),
                    jenis_asuransi ENUM('Umum', 'BPJS', 'Asuransi Lain') DEFAULT 'Umum',
                    no_asuransi VARCHAR(50),
                    wali_nama VARCHAR(100),
                    wali_hp VARCHAR(15),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`;

            // 5. Buat Tabel Queues
            const createQueues = `
                CREATE TABLE IF NOT EXISTS queues (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    patient_id INT,
                    patient_name VARCHAR(100),
                    poli_name VARCHAR(100),
                    doctor_name VARCHAR(100),
                    queue_number VARCHAR(20),
                    status VARCHAR(50) DEFAULT 'Menunggu',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    called_at DATETIME
                )`;

            // 6. Buat Tabel Inpatients
            const createInpatients = `
                CREATE TABLE IF NOT EXISTS inpatients (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    room VARCHAR(100) NOT NULL,
                    doctor VARCHAR(255) NOT NULL,
                    status VARCHAR(50) DEFAULT 'Dirawat',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`;

            // 7. Buat Tabel Medicines
            const createMedicines = `
                CREATE TABLE IF NOT EXISTS medicines (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    stock INT NOT NULL DEFAULT 0,
                    price DECIMAL(10, 2) NOT NULL,
                    jenis VARCHAR(50) NOT NULL
                )`;

            // 8. Buat Tabel Users
            const createUsers = `
                CREATE TABLE IF NOT EXISTS users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    email VARCHAR(100) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    role ENUM('admin', 'dokter', 'pasien') DEFAULT 'pasien',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`;

            const tables = [
                { name: 'departments', query: createDepartments },
                { name: 'doctors', query: createDoctors },
                { name: 'patients', query: createPatients },
                { name: 'queues', query: createQueues },
                { name: 'inpatients', query: createInpatients },
                { name: 'medicines', query: createMedicines },
                { name: 'users', query: createUsers }
            ];

            // Eksekusi Pembuatan Tabel
            tables.forEach((table, index) => {
                connection.query(table.query, (err) => {
                    if (err) console.error(`❌ Gagal membuat tabel ${table.name}:`, err);
                    else console.log(`✅ Tabel ${table.name} siap.`);

                    if (index === tables.length - 1) insertDummyData();
                });
            });
        });
    });
});

function insertDummyData() {
    console.log('💉 Memasukkan data dummy...');

    const queries = [
        // Data Departments
        `INSERT IGNORE INTO departments (id, title, description, open_time, type) VALUES 
        (1, 'Poli Mata', 'Layanan kesehatan mata spesialis.', '08:00 - 16:00', 'poli'),
        (2, 'Poli Umum', 'Pemeriksaan kesehatan dasar.', '08:00 - 16:00', 'poli'),
        (3, 'Poli Jantung', 'Pemeriksaan spesialis kardiovaskular.', '08:00 - 16:00', 'poli')`,

        // Data Doctors
        `INSERT IGNORE INTO doctors (id, name, poli, schedule, is_duty, sip, phone, status) VALUES 
        (1, 'dr. Budi Santoso, Sp.PD', 'Poli Umum', 'Senin - Jumat, 08:00 - 12:00', 1, '123/SIP/2023', '08123456789', 'Aktif'),
        (2, 'dr. Siti Aminah, Sp.A', 'Poli Gigi', 'Senin - Rabu, 09:00 - 14:00', 0, '124/SIP/2023', '08123456780', 'Aktif'),
        (3, 'dr. Andi Wijaya, Sp.JP', 'Poli Jantung', 'Kamis - Sabtu, 13:00 - 16:00', 1, '125/SIP/2023', '08123456781', 'Aktif')`,

        // Data Patients
        `INSERT IGNORE INTO patients (id, no_rm, nik, nama_lengkap, tgl_lahir, jenis_kelamin, alamat, no_hp, jenis_asuransi) VALUES 
        (1, 'RM-20231001', '3578123456780001', 'Budi Santoso', '1985-05-20', 'Laki-laki', 'Jl. Merdeka No 45, Jakarta', '08123456789', 'BPJS'),
        (2, 'RM-20231002', '3578123456780002', 'Budiono siregar', '2000-10-19', 'Laki-laki', 'Jl. Ahmad Yani No 08, Surabaya', '08123456781', 'Asuransi Lain'),
        (3, 'RM-20231003', '3578123456780003', 'Bagas Fluida', '1993-09-08', 'Laki-laki', 'Jl. Cendana No 12, Bali', '08123863783', 'Umum')`,

        // Data Queues
        `INSERT IGNORE INTO queues (id, patient_id, patient_name, poli_name, doctor_name, queue_number, status) VALUES 
        (1, 1, 'Budi Santoso', 'Poli Mata', 'dr. andi susilo', 'M-001', 'Dipanggil'),
        (2, 2, 'Budiono siregar', 'Poli Jantung', 'dr. Andi Wijaya, Sp.JP', 'J-001', 'Menunggu'),
        (3, 3, 'Bagas Fluida', 'Poli Umum', 'dr. Budi Santoso, Sp.PD', 'U-001', 'Menunggu')`,

        // Data Inpatients
        `INSERT IGNORE INTO inpatients (id, name, room, doctor, status) VALUES 
        (1, 'Siti Aminah', 'Mawar 01 (Kelas 1)', 'dr. Budi Santoso, Sp.PD', 'Dirawat'),
        (2, 'Ahmad Fauzi', 'Melati 04 (Kelas 2)', 'dr. Andi Wijaya, Sp.JP', 'Persiapan Operasi'),
        (3, 'Dewi Lestari', 'ICU 02', 'dr. Sarah, Sp.JP', 'Kritis')`,

        // Data Medicines
        `INSERT IGNORE INTO medicines (id, name, stock, price, jenis) VALUES 
        (1, 'Paracetamol 500mg', 100, 5000.00, 'Strip'),
        (2, 'Amoxicillin 500mg', 45, 12000.00, 'Strip'),
        (3, 'Vitamin C 1000mg', 200, 2000.00, 'Tablet')`,

        // Data Users
        `INSERT IGNORE INTO users (id, name, email, password, role) VALUES 
        (1, 'Admin Utama', 'admin', '123456', 'admin'),
        (2, 'dr. Budi Santoso', 'dokter', '456', 'dokter'),
        (3, 'Ahmad Dahlan', 'pasien', '123', 'pasien')`
    ];

    let completed = 0;
    queries.forEach(query => {
        connection.query(query, (err) => {
            if (err) console.error('❌ Gagal menyisipkan data:', err);
            completed++;
            if (completed === queries.length) {
                console.log('✅ Semua data dummy berhasil dimasukkan.');
                console.log('🎉 Migrasi Selesai! Kamu bisa menutup terminal ini.');
                process.exit();
            }
        });
    });
}