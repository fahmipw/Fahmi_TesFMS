// ============================================================
// SOAL 3 (Backend) — "Bikin Rekap Laporan Absensi"
// ============================================================
//
// 🎯 GAMBARAN:
// HR butuh laporan rekap absensi bulanan. Kamu harus ngolah
// data absensi mentah jadi laporan yang rapi.
//
// Contoh: "Januari 2024 — Andi hadir 2 hari, telat 0, absen 0"
//
// ============================================================

import { employees, attendances, leaves, departments } from "../shared/store";
import type { Employee, Attendance, AttendanceSummary, Leave } from "../shared/types";

// ═══════════════════════════════════════════════════════════
// TUGAS KAMU:
// ═══════════════════════════════════════════════════════════
//
// 1. getAttendanceSummary(month, year) → array laporan
//
//    a. Filter attendance berdasarkan bulan & tahun
//    b. Kelompokkan per karyawan
//    c. Hitung untuk tiap karyawan:
//       - totalPresent  → jumlah status "present"
//       - totalLate     → jumlah status "late"
//       - totalAbsent   → jumlah status "absent"
//       - totalLeave    → jumlah status "leave"
//       - totalDays     = jumlah semua
//    d. Gabung dengan data karyawan (nama + departemen)
//    e. Urutkan dari yang paling sering absen
//    f. Return array AttendanceSummary
//
//    CONTOH OUTPUT:
//      [
//        { employeeId: 106, employeeName: "Fitri Handayani", department: "Marketing",
//          totalPresent: 0, totalLate: 0, totalAbsent: 1, totalLeave: 1, totalDays: 2 },
//        { employeeId: 101, employeeName: "Sari Dewi", department: "HR",
//          totalPresent: 2, totalLate: 0, totalAbsent: 0, totalLeave: 0, totalDays: 2 },
//      ]
//
// 2. printMonthlyReport(summaries) — CETAK KE TERMINAL
//
//    a. Cetak header "📊 REKAP ABSENSI — January 2024"
//    b. Buat tabel dengan kolom:
//       No | Nama | Departemen | Hadir | Telat | Absen | Cuti | %
//    c. % Kehadiran = (hadir + telat) / total × 100
//       Kalau total = 0, tulis "-"
//    d. Gunakan padding atau formatting biar rapi
//
//    CONTOH:
//      📊 REKAP ABSENSI — January 2024
//      No  Nama              Dept          Hadir  Telat  Absen  Cuti     %
//      1   Fitri Handayani   Marketing         0      0      1      1   0.0%
//      2   Sari Dewi         HR                2      0      0      0 100.0%
//
// 3. getPendingLeaves() → array cuti yang pending
//
//    a. Filter leaves yang statusnya "pending"
//    b. Urutkan dari yang paling lama diajukan
//    c. Return array
// ═══════════════════════════════════════════════════════════

function getAttendanceSummary(month: string, year: number): AttendanceSummary[] {
  const monthNames: Record<string, number> = {
    january: 1,
    february: 2,
    march: 3,
    april: 4,
    may: 5,
    june: 6,
    july: 7,
    august: 8,
    september: 9,
    october: 10,
    november: 11,
    december: 12,
  };
  const targetMonth = monthNames[month.toLowerCase()];
  if (!targetMonth) return [];

  const summaryMap = new Map<number, AttendanceSummary>();
  const filtered = attendances.filter((att) => {
    const [yearStr, monthStr] = att.date.split("-");
    return Number(yearStr) === year && Number(monthStr) === targetMonth;
  });

  for (const att of filtered) {
    const employee = employees.find((e) => e.id === att.employeeId);
    if (!employee) continue;
    const department = departments.find((d) => d.id === employee.departmentId)?.name || "Unknown";
    const existing = summaryMap.get(att.employeeId);
    if (!existing) {
      summaryMap.set(att.employeeId, {
        employeeId: employee.id,
        employeeName: employee.name,
        department,
        totalPresent: 0,
        totalLate: 0,
        totalAbsent: 0,
        totalLeave: 0,
        totalDays: 0,
      });
    }
    const record = summaryMap.get(att.employeeId);
    if (!record) continue;
    if (att.status === "present") record.totalPresent += 1;
    if (att.status === "late") record.totalLate += 1;
    if (att.status === "absent") record.totalAbsent += 1;
    if (att.status === "leave") record.totalLeave += 1;
    record.totalDays += 1;
  }

  return Array.from(summaryMap.values()).sort((a, b) => b.totalAbsent - a.totalAbsent || a.employeeName.localeCompare(b.employeeName));
}

function printMonthlyReport(summaries: AttendanceSummary[]): void {
  console.log("📊 REKAP ABSENSI — Bulan");
  console.log("No  Nama                      Departemen      Hadir  Telat  Absen  Cuti   %");
  summaries.forEach((summary, index) => {
    const percentage = summary.totalDays === 0
      ? "-"
      : `${((summary.totalPresent + summary.totalLate) / summary.totalDays * 100).toFixed(1)}%`;
    console.log(
      `${String(index + 1).padEnd(3)} ${summary.employeeName.padEnd(25)} ${summary.department.padEnd(15)} ${String(summary.totalPresent).padStart(5)} ${String(summary.totalLate).padStart(6)} ${String(summary.totalAbsent).padStart(6)} ${String(summary.totalLeave).padStart(6)} ${String(percentage).padStart(6)}`
    );
  });
}

function getPendingLeaves(): Leave[] {
  return leaves
    .filter((leave) => leave.status === "pending")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

// ═══════════════════════════════════════════════════════════
// TES
// ═══════════════════════════════════════════════════════════

function test() {
  console.log("🧪 Testing Attendance Report...\n");
  let failed = false;

  const summary = getAttendanceSummary("January", 2024);
  if (summary.length === 0) { console.log("❌ getAttendanceSummary — kosong (Not implemented?)"); failed = true; }
  else console.log(`✅ getAttendanceSummary: ${summary.length} karyawan`);

  printMonthlyReport(summary);

  console.log("\n📋 Pending Leaves:");
  const pending = getPendingLeaves();
  if (pending.length === 0) { console.log("⚠️  getPendingLeaves — kosong (mungkin belum ada data pending)"); }
  else {
    pending.forEach((l) => {
      console.log(`  ${l.id}: Karyawan ${l.employeeId} — ${l.type} (${l.status})`);
    });
  }

  if (failed) process.exit(1);
  console.log("\n✅ Test selesai.");
}

const isMain = process.argv[1] && (
  process.argv[1] === __filename ||
  process.argv[1].replace(/\\/g, "/").endsWith("backend/soal_3.ts")
);
if (isMain) test();

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: Kamu pake Map/Object buat group by di JavaScript. Kalo
//     pake SQL, GROUP BY bisa lebih pendek. Tulis SQL query
//     untuk dapetin total kehadiran per karyawan 1 bulan.
//
// Q2: Waktu hitung % kehadiran, karyawan yang cuti apakah
//     dianggap "tidak hadir"? Atau tidak dihitung? Jelaskan.
//
// Q3: Ada karyawan dengan isActive: false. Apakah dia tetap
//     muncul di laporan? Jelaskan alasan kamu.
//
// Q4: printMonthlyReport sekarang cetak ke terminal. Kalau HR
//     mau export ke CSV juga, desain seperti apa yang
//     mendukung dua format output sekaligus?
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// Contoh SQL (Postgres/MySQL-like):
// SELECT e.id AS employeeId, e.name AS employeeName, d.name AS department,
//   SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS totalPresent,
//   SUM(CASE WHEN a.status='late' THEN 1 ELSE 0 END) AS totalLate,
//   SUM(CASE WHEN a.status='absent' THEN 1 ELSE 0 END) AS totalAbsent,
//   SUM(CASE WHEN a.status='leave' THEN 1 ELSE 0 END) AS totalLeave,
//   COUNT(*) AS totalDays
// FROM attendances a
// JOIN employees e ON a.employeeId = e.id
// JOIN departments d ON e.departmentId = d.id
// WHERE MONTH(a.date)=1 AND YEAR(a.date)=2024
// GROUP BY e.id, e.name, d.name
// ORDER BY totalAbsent DESC;

// JAWABAN Q2:
// Biasanya cuti yang disetujui ('approved') tidak dihitung sebagai absen
// karena karyawan sudah diberi izin. Untuk % kehadiran hitung
// (present+late)/(total - approvedLeaves) × 100. Kebijakan tergantung HR.

// JAWABAN Q3:
// Karyawan with isActive:false sebaiknya tidak muncul di laporan default
// (mengurangi noise). Namun kalau laporan historis diperlukan, sediakan
// opsi "include inactive". Keputusan tergantung kebutuhan bisnis.

// JAWABAN Q4:
// Pisahkan proses penghitungan data dari rendering: buat fungsi yang
// mengembalikan array objek (rows). Sediakan dua renderer: satu untuk
// terminal (table) dan satu untuk CSV (join dengan koma + header).
// Contoh: const rows = buildSummary(...); renderTable(rows); exportCSV(rows);
