// ============================================================
// SOAL 8 (Frontend) — "Profil Karyawan & Riwayat Absensi"
// ============================================================
//
// 🎯 GAMBARAN:
// Karyawan mau lihat profil diri sendiri dan riwayat absensi
// pribadi. Halaman ini gabungin data dari employees,
// attendances, dan leaves.
//
// ============================================================

import { employees, attendances, leaves, departments, users } from "../shared/store";
import type { Employee, Attendance, Leave } from "../shared/types";

// ═══════════════════════════════════════════════════════════
// TUGAS KAMU:
// ═══════════════════════════════════════════════════════════
//
// 1. getEmployeeProfile(employeeId) → object | null
//
//    Cari employee berdasarkan ID. Kalau ketemu, gabung
//    dengan nama departemen. Kalau tidak → return null.
//
// 2. getEmployeeAttendance(employeeId) → Attendance[]
//
//    Ambil semua absensi milik employee tersebut.
//    Urutkan dari tanggal terbaru. Return 5 terakhir.
//
// 3. getEmployeeLeaves(employeeId) → Leave[]
//
//    Ambil semua cuti employee tersebut.
//    Urutkan dari createdAt terbaru.
//
// 4. renderProfilePage(employeeId) → string HTML
//
//    Kalau karyawan tidak ditemukan → "Karyawan tidak ditemukan"
//
//    Kalau ditemukan, tampilkan:
//
//    a. Info karyawan: nama, email, jabatan, departemen
//    b. Statistik: total hadir, telat, absen, cuti
//       (hitung dari SEMUA attendance, bukan 5 terakhir)
//    c. Tabel riwayat absensi (5 terakhir)
//    d. Tabel daftar cuti
//
// 5. getAuthHeaders(token) → object
//
//    Return header untuk request ke backend
// ═══════════════════════════════════════════════════════════

interface EmployeeWithDept extends Employee {
  departmentName: string;
}

export function getEmployeeProfile(employeeId: number): EmployeeWithDept | null {
  const employee = employees.find((item) => item.id === employeeId);
  if (!employee) return null;

  const departmentName = departments.find((dept) => dept.id === employee.departmentId)?.name ?? "Unknown";
  return { ...employee, departmentName };
}

export function getEmployeeAttendance(employeeId: number): Attendance[] {
  return attendances
    .filter((record) => record.employeeId === employeeId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
}

export function getEmployeeLeaves(employeeId: number): Leave[] {
  return leaves
    .filter((item) => item.employeeId === employeeId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function renderProfilePage(employeeId: number): string {
  const profile = getEmployeeProfile(employeeId);
  if (!profile) {
    return `<div>
      <h2>Profil Karyawan</h2>
      <p>Karyawan tidak ditemukan</p>
    </div>`;
  }

  const linkedUser = users.find((user) => user.employeeId === employeeId);
  const attendanceRecords = getEmployeeAttendance(employeeId);
  const leaveRecords = getEmployeeLeaves(employeeId);
  const stats = attendanceRecords.reduce(
    (acc, item) => {
      if (item.status === "present") acc.present += 1;
      if (item.status === "late") acc.late += 1;
      if (item.status === "absent") acc.absent += 1;
      if (item.status === "leave") acc.leave += 1;
      return acc;
    },
    { present: 0, late: 0, absent: 0, leave: 0 }
  );

  const attendanceRows = attendanceRecords
    .map((record) => `<tr><td>${record.date}</td><td>${record.status}</td><td>${record.clockIn || "-"}</td><td>${record.clockOut || "-"}</td></tr>`)
    .join("");

  const leaveRows = leaveRecords
    .map((item) => `<tr><td>${item.startDate} s/d ${item.endDate}</td><td>${item.type}</td><td>${item.status}</td><td>${item.reason}</td></tr>`)
    .join("");

  return `<div>
    <h2>Profil Karyawan</h2>
    <p><strong>Nama:</strong> ${profile.name}</p>
    <p><strong>Email:</strong> ${linkedUser?.email ?? profile.email}</p>
    <p><strong>Jabatan:</strong> ${profile.position}</p>
    <p><strong>Departemen:</strong> ${profile.departmentName}</p>
    <h3>Statistik Kehadiran</h3>
    <ul>
      <li>Hadir: ${stats.present}</li>
      <li>Telat: ${stats.late}</li>
      <li>Absen: ${stats.absent}</li>
      <li>Cuti: ${stats.leave}</li>
    </ul>
    <h3>Riwayat Absensi</h3>
    <table>
      <thead><tr><th>Tanggal</th><th>Status</th><th>Jam Masuk</th><th>Jam Keluar</th></tr></thead>
      <tbody>${attendanceRows}</tbody>
    </table>
    <h3>Daftar Cuti</h3>
    <table>
      <thead><tr><th>Periode</th><th>Tipe</th><th>Status</th><th>Alasan</th></tr></thead>
      <tbody>${leaveRows}</tbody>
    </table>
  </div>`;
}

export function getAuthHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}`, "X-Auth-Token": token };
}

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: renderProfilePage manggil 3 fungsi sekaligus:
//     getEmployeeProfile, getEmployeeAttendance, getEmployeeLeaves.
//     Masing-masing looping data sendiri-sendiri. Untuk halaman
//     yang cuma butuh data 1 orang, apa pemborosan yang terjadi?
//     Desain ulang biar lebih efisien.
//
// Q2: Statistik kehadiran dihitung dengan looping SEMUA
//     attendance. Makin banyak data, makin lambat render.
//     Apa alternatif selain hitung ulang setiap kali render?
//     Mana yang lebih cocok untuk aplikasi web seperti ini?
//
// Q3: Tulis kode yang melakukan join antara employee dan
//     department di TypeScript untuk mencari nama departemen
//     dari departmentId. Usahakan efisien untuk banyak data.
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// JAWABAN Q1:
// Pemborosan: tiap fungsi melintasi seluruh dataset (O(n)) untuk satu
// employee. Desain ulang: sediakan index/map per employee (precompute)
// atau sediakan endpoint backend yang mengembalikan semua data teragregasi
// untuk satu employee (lebih efisien daripada loop full-scan di client).

// JAWABAN Q2:
// Alternatif: simpan statistik teragregasi (counter) di database atau
// gunakan materialized view / cache yang di-refresh berkala. Untuk aplikasi
// web, biasanya gunakan backend yang menyajikan precomputed summary.

// JAWABAN Q3:
// Contoh join efisien di TypeScript menggunakan Map untuk departments:
// const deptMap = new Map(departments.map(d => [d.id, d.name]));
// function getDeptName(id:number){ return deptMap.get(id) ?? 'Unknown'; }
// Lalu lookup dengan O(1) per employee: const name = getDeptName(emp.departmentId);
