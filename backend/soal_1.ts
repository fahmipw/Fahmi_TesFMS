// ============================================================
// SOAL 1 (Backend) — "Bikin Struktur Data Absensi"
// ============================================================
//
// 🎯 GAMBARAN:
// Perusahaan punya data absensi campur aduk dalam 1 array
// (RAW_DATA di bawah). Tugas kamu: pisahin data itu jadi
// tabel-tabel terpisah (normalisasi).
//
// ============================================================

// ═══════════════════════════════════════════════════════════
// DATA MENTAH — file Excel/CSV yang belum diolah
// ═══════════════════════════════════════════════════════════

interface FlatAttendanceRow {
  employeeName: string;
  email: string;
  department: string;
  position: string;
  joinDate: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  status: string;
  leaveType: string | null;
  leaveReason: string | null;
  leaveStatus: string | null;
}

const RAW_DATA: FlatAttendanceRow[] = [
  { employeeName: "Sari Dewi", email: "sari@company.com", department: "HR", position: "HR Manager", joinDate: "2020-03-15", date: "2024-01-15", clockIn: "08:00", clockOut: "17:00", status: "present", leaveType: null, leaveReason: null, leaveStatus: null },
  { employeeName: "Budi Santoso", email: "budi@company.com", department: "HR", position: "HR Staff", joinDate: "2021-06-01", date: "2024-01-15", clockIn: "08:45", clockOut: "17:00", status: "late", leaveType: null, leaveReason: null, leaveStatus: null },
  { employeeName: "Andi Pratama", email: "andi@company.com", department: "Engineering", position: "Tech Lead", joinDate: "2019-11-20", date: "2024-01-15", clockIn: "07:55", clockOut: "17:00", status: "present", leaveType: null, leaveReason: null, leaveStatus: null },
  { employeeName: "Fitri Handayani", email: "fitri@company.com", department: "Marketing", position: "Content Writer", joinDate: "2022-03-22", date: "2024-01-15", clockIn: "", clockOut: null, status: "absent", leaveType: null, leaveReason: null, leaveStatus: null },
  { employeeName: "Fitri Handayani", email: "fitri@company.com", department: "Marketing", position: "Content Writer", joinDate: "2022-03-22", date: "2024-01-15", clockIn: "", clockOut: null, status: "leave", leaveType: "sick", leaveReason: "Demam tinggi", leaveStatus: "approved" },
  { employeeName: "Dewi Lestari", email: "dewi@company.com", department: "Finance", position: "Accountant", joinDate: "2021-10-01", date: "2024-01-15", clockIn: "", clockOut: null, status: "leave", leaveType: "annual", leaveReason: "Liburan keluarga", leaveStatus: "approved" },
  { employeeName: "Rina Wijaya", email: "rina@company.com", department: "Engineering", position: "Frontend Developer", joinDate: "2022-01-10", date: "2024-01-15", clockIn: "09:15", clockOut: "17:30", status: "late", leaveType: null, leaveReason: null, leaveStatus: null },
  { employeeName: "Andi Pratama", email: "andi@company.com", department: "Engineering", position: "Tech Lead", joinDate: "2019-11-20", date: "2024-01-16", clockIn: "07:50", clockOut: "17:00", status: "present", leaveType: null, leaveReason: null, leaveStatus: null },
];

// ═══════════════════════════════════════════════════════════
// TUGAS KAMU:
// ═══════════════════════════════════════════════════════════
//
// Di file shared/types.ts, udah ada interface:
//   - Department (id, name, headId)
//   - Employee   (id, name, email, departmentId, position, joinDate, isActive)
//   - Attendance (id, employeeId, date, clockIn, clockOut, status, note)
//   - Leave      (id, employeeId, startDate, endDate, type, status, reason, ...)
//
// Tugas kamu di function normalizeData() di bawah:
//
// 1. Ambil data departemen dari RAW_DATA
//    Setiap baris punya field "department"
//    Buat array Department, kasih id urut (1, 2, 3, ...)
//    Nama departemen tidak boleh duplikat
//
// 2. Ambil data karyawan dari RAW_DATA
//    Setiap baris punya employeeName, email, department, position, joinDate
//    Hati-hati: nama yang sama cuma boleh masuk SEKALI
//    Beri employeeId mulai dari 101
//
// 3. Ambil data absensi dari RAW_DATA
//    Setiap baris = 1 data absensi
//    Kolom: employeeId (cocokin dari nama), date, clockIn, clockOut, status
//
// 4. Ambil data cuti dari RAW_DATA
//    Hanya baris yang punya field leaveType (tidak null)
//
// 5. Cetak hasilnya ke console dengan format seperti contoh
//
// CONTOH OUTPUT:
//
//   📋 DEPARTEMEN:
//     1. HR
//     2. Engineering
//     ...
//
//   👥 KARYAWAN (8 orang):
//     101. Sari Dewi — HR — HR Manager
//     102. Budi Santoso — HR — HR Staff
//     ...
//
//   📅 ABSENSI (8 record):
//     1. Sari Dewi — 15/01/2024 — 08:00 - 17:00 — present
//     2. Budi Santoso — 15/01/2024 — 08:45 - 17:00 — late
//     ...
// ═══════════════════════════════════════════════════════════

function normalizeData(rows: FlatAttendanceRow[]): void {
  const departments: { id: number; name: string; headId: number | null }[] = [];
  const employees: { id: number; name: string; email: string; departmentId: number; position: string; joinDate: string; isActive: boolean }[] = [];
  const attendances: { id: number; employeeId: number; date: string; clockIn: string; clockOut: string | null; status: string; note: string }[] = [];
  const leaves: { id: number; employeeId: number; startDate: string; endDate: string; type: string; status: string; reason: string; approvedBy: number | null; createdAt: string }[] = [];

  const departmentMap = new Map<string, number>();
  const employeeMap = new Map<string, number>();
  let departmentId = 1;
  let employeeId = 101;
  let attendanceId = 1;
  let leaveId = 1;

  for (const row of rows) {
    if (!departmentMap.has(row.department)) {
      departmentMap.set(row.department, departmentId);
      departments.push({ id: departmentId, name: row.department, headId: null });
      departmentId++;
    }

    if (!employeeMap.has(row.employeeName)) {
      const deptId = departmentMap.get(row.department)!;
      employeeMap.set(row.employeeName, employeeId);
      employees.push({
        id: employeeId,
        name: row.employeeName,
        email: row.email,
        departmentId: deptId,
        position: row.position,
        joinDate: row.joinDate,
        isActive: true,
      });
      employeeId++;
    }

    const empId = employeeMap.get(row.employeeName)!;
    attendances.push({
      id: attendanceId,
      employeeId: empId,
      date: row.date,
      clockIn: row.clockIn,
      clockOut: row.clockOut,
      status: row.status,
      note: row.leaveReason ?? "",
    });
    attendanceId++;

    if (row.leaveType) {
      leaves.push({
        id: leaveId,
        employeeId: empId,
        startDate: row.date,
        endDate: row.date,
        type: row.leaveType,
        status: row.leaveStatus ?? "pending",
        reason: row.leaveReason ?? "",
        approvedBy: null,
        createdAt: `${row.date}T00:00:00Z`,
      });
      leaveId++;
    }
  }

  console.log("📋 DEPARTEMEN:");
  departments.forEach((dept) => {
    console.log(`  ${dept.id}. ${dept.name}`);
  });

  console.log(`\n👥 KARYAWAN (${employees.length} orang):`);
  employees.forEach((emp) => {
    const deptName = departments.find((d) => d.id === emp.departmentId)?.name || "Unknown";
    console.log(`  ${emp.id}. ${emp.name} — ${deptName} — ${emp.position}`);
  });

  console.log(`\n📅 ABSENSI (${attendances.length} record):`);
  attendances.forEach((att) => {
    const employeeName = employees.find((e) => e.id === att.employeeId)?.name || "Unknown";
    const clockOutText = att.clockOut ?? "-";
    console.log(`  ${att.id}. ${employeeName} — ${formatDate(att.date)} — ${att.clockIn || "-"} - ${clockOutText} — ${att.status}`);
  });

  if (leaves.length > 0) {
    console.log(`\n🗓️ CUTI (${leaves.length} record):`);
    leaves.forEach((leave) => {
      const employeeName = employees.find((e) => e.id === leave.employeeId)?.name || "Unknown";
      console.log(`  ${leave.id}. ${employeeName} — ${leave.startDate} — ${leave.type} — ${leave.status}`);
    });
  }
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

// ⬇️ JALANKAN FUNGSINYA:
normalizeData(RAW_DATA);

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: Fitri muncul 2x di RAW_DATA (absent + leave). Dari semua
//     masalah yang timbul akibat data campur aduk, mana yang PALING
//     KRITIS menurut kamu? Jelaskan kenapa.
//
// Q2: Hasil normalisasi kamu, apakah udah dalam bentuk 3NF?
//     Jelaskan.
//
// Q3: Kalau mau nambah fitur "Lembur" (overtimeHours, overtimeRate),
//     apa yang perlu diubah dari schema kamu?
//
// Q4: Perusahaan punya 500+ karyawan, data absensi 2 tahun.
//     Dari berbagai cara optimasi query rekap per bulan, mana yang
//     paling cocok untuk skenario ini? Sebutkan kekurangannya juga.
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// Paling kritis yaitu kehilangan atau salah identitas (duplikasi/mismatch)
// — mis. satu orang tercatat 2x dengan email/format nama berbeda.
// Kenapa? menyebabkan perhitungan gaji, cuti, dan rekap menjadi salah
// (double-counting atau hilang), dan sulit dilacak karena data
// ambiguous. Identitas unik (email/ID) harus dipastikan saat import

// JAWABAN Q2:
// Hasil normalisasi sudah mendekati 3NF: departemen, karyawan,
// absensi, dan cuti dipisah sehingga atribut non-key tergantung pada
// primary key masing-masing tabel. Pastikan tidak ada atribut yang
// transitif (mis. menyimpan nama departemen di table employee setelah
// ada departmentId). Dengan struktur saat ini, umumnya memenuhi 3NF

// JAWABAN Q3:
// Untuk fitur "Lembur": dua pendekatan
// - Simpel: tambahkan `overtimeHours` dan `overtimeRate` ke tabel
//   `Attendance` (jika satu record per hari cukupan).
// - Lebih fleksibel: buat tabel `Overtimes` terpisah (id, attendanceId,
//   hours, rate) jika bisa ada banyak entry atau aturan berbeda.
// Pilih terpisah bila bisnis kompleks

// JAWABAN Q4:
// Untuk 500+ karyawan dan 2 tahun data, solusi yang cocok: pre-aggregate
// / materialized view per bulan (atau summary table yang di-refresh
// nightly). Kelebihan: query rekap jadi cepat. Kekurangan: perlu proses
// refresh (konsistensi eventual) dan storage tambahan; implementasi
// butuh job batch atau trigger pada insert/update