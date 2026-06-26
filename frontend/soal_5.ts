// ============================================================
// SOAL 5 (Frontend) — "Tampilan Daftar Karyawan"
// ============================================================
//
// 🎯 GAMBARAN:
// Bikin halaman daftar karyawan yang nampilin data dari
// store.ts. Setiap karyawan harus ada status kehadiran
// HARI INI. Karena data cuma sampai Jan 2024, kita pake
// tanggal demo: 2024-01-15.
//
// ============================================================

import { employees, attendances, departments } from "../shared/store";
import type { Employee } from "../shared/types";

const TODAY = "2024-01-15";

// ═══════════════════════════════════════════════════════════
// TUGAS KAMU:
// ═══════════════════════════════════════════════════════════
//
// 1. getTodayStatus(employeeId) → string
//
//    Cari attendance untuk karyawan tersebut pada tanggal TODAY.
//    Map status ke Bahasa Indonesia:
//      "present" → "Hadir"
//      "late"    → "Telat"
//      "absent"  → "Absen"
//      "leave"   → "Cuti"
//    Kalau tidak ketemu → "-"
//
// 2. renderEmployeeTable(employees) → string HTML
//
//    Bikin tabel HTML dengan kolom:
//    No | Nama | Departemen | Jabatan | Status Hari Ini
//
//    - No = nomor urut (1, 2, 3...), BUKAN employee ID
//    - Nama departemen dicari dari array departments
//    - Status = panggil getTodayStatus()
//    - Karyawan non-aktif (isActive: false) → class "inactive" di <tr>
//    - Kalau array kosong → pesan "Tidak ada karyawan"
//
// 3. renderApp() → string HTML halaman lengkap
//
//    Judul "👥 Daftar Karyawan", info tanggal, dan tabel.
//    Panggil renderEmployeeTable() di dalamnya.
//
// CONTOH:
//   ┌─────────────────────────────────────────────┐
//   │ 👥 Daftar Karyawan                          │
//   │ Status kehadiran: 15 Januari 2024           │
//   │                                             │
//   │ No │ Nama      │ Dept   │ Status            │
//   │ 1  │ Sari Dewi │ HR     │ Hadir             │
//   │ 2  │ Budi      │ HR     │ Telat             │
//   └─────────────────────────────────────────────┘
// ═══════════════════════════════════════════════════════════

export function getTodayStatus(employeeId: number): string {
  const attendance = attendances.find((record) => record.employeeId === employeeId && record.date === TODAY);
  if (!attendance) return "-";

  const statusMap: Record<string, string> = {
    present: "Hadir",
    late: "Telat",
    absent: "Absen",
    leave: "Cuti",
  };

  return statusMap[attendance.status] ?? "-";
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const monthIndex = Number(month) - 1;
  return `${Number(day)} ${monthNames[monthIndex] ?? month} ${year}`;
}

export function renderEmployeeTable(employeeList: Employee[]): string {
  if (employeeList.length === 0) return "<p>Tidak ada karyawan</p>";

  const rows = employeeList
    .map((employee, index) => {
      const departmentName = departments.find((dept) => dept.id === employee.departmentId)?.name ?? "-";
      const rowClass = employee.isActive ? "" : ' class="inactive"';
      return `<tr${rowClass}><td>${index + 1}</td><td>${employee.name}</td><td>${departmentName}</td><td>${employee.position}</td><td>${getTodayStatus(employee.id)}</td></tr>`;
    })
    .join("");

  return `<table>
    <thead>
      <tr><th>No</th><th>Nama</th><th>Departemen</th><th>Jabatan</th><th>Status Hari Ini</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

export function renderApp(): string {
  return `<!DOCTYPE html>
<html>
<head><title>Daftar Karyawan</title></head>
<body>
  <h1>👥 Daftar Karyawan</h1>
  <p>Status kehadiran: ${formatDate(TODAY)}</p>
  <div id="employee-list">
    ${renderEmployeeTable(employees)}
  </div>
</body>
</html>`;
}

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: Data di store bisa inconsistent — misalnya attendance
//     punya employeeId yang tidak ada di tabel employees. Waktu
//     render tabel, apa yang terjadi? Gimana cara handle-nya?
//     Dan gimana cara NYEGAH biar data tetap konsisten?
//
// Q2: Sekarang TODAY di-hardcode "2024-01-15". Di production
//     harus real-time. TAPI store cuma punya data Jan 2024.
//     Gimana desainnya biar kode tetap jalan di production?
//
// Q3: Karyawan non-aktif (isActive: false) — lebih baik
//     ditampilkan atau disembunyikan? Argumen masing-masing?
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// Jika store inconsistent (attendance.employeeId tidak ada di employees),
// render akan mengabaikan record tersebut atau menampilkan "-" untuk nama.
// Penanganan: saat render, cek existence employee; jika tidak ada, skip atau
// tampilkan "Unknown" dan log warning. Untuk mencegah: pakai foreign key
// di DB, validasi saat menulis, dan buat job konsistensi/monitoring.

// JAWABAN Q2:
// Gunakan tanggal runtime (`new Date()`), tapi buat fallback ketika data
// tidak tersedia (mis. gunakan latest date yang ada di store). Pada production
// panggil API dan jika tidak ada data untuk hari ini gunakan opsi demo date.

// JAWABAN Q3:
// Tampilkan karyawan non-aktif: PRO: histori & audit; KONTRA: mengacaukan
// daftar aktif. Rekomendasi: default sembunyikan, sediakan toggle "Tampilkan
// non-aktif" agar HR bisa melihat bila perlu.
