import { useEffect, useState } from "react";
import { FileText, ShieldCheck, PackageCheck, LayoutGrid, Activity, Clock3, ChevronRight } from "lucide-react";

import api from "../services/api";

type Rack = {
  id: number;
  code: string;
  status: "AVAILABLE" | "OCCUPIED";
  transactions?: Transaction[];
};

type Transaction = {
  id: number;
  ticketCode: string;
  qrToken: string;
  plateNumber: string;
  customerName: string | null;
  status: "ACTIVE" | "COMPLETED" | "EXPIRED";
  checkInAt: string;
  checkOutAt: string | null;
  rack: {
    code: string;
  };
};

function AdminDashboardPage() {
  const [racks, setRacks] = useState<Rack[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedRack, setSelectedRack] = useState<Rack | null>(null);

  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const roleName = user?.role === "ADMIN" ? "ADMINISTRATOR" : "OFFICER";

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      /*
       * Sesuaikan endpoint dengan endpoint
       * dashboard/rack yang sudah kita buat di backend.
       */

      const [rackResponse, transactionResponse] = await Promise.all([api.get("/racks"), api.get("/transactions")]);

      setRacks(rackResponse.data.data || []);

      setTransactions(transactionResponse.data.data || []);
    } catch (error) {
      console.error("Gagal mengambil data dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalRack = racks.length;

  const occupiedRack = racks.filter((rack) => rack.status === "OCCUPIED").length;

  const availableRack = racks.filter((rack) => rack.status === "AVAILABLE").length;

  const occupancy = totalRack > 0 ? Math.round((occupiedRack / totalRack) * 100) : 0;

  const today = new Date();

  const todayTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.checkInAt);

    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  });

  const activeTransactions = transactions.filter((transaction) => transaction.status === "ACTIVE").length;

  const completedTransactions = transactions.filter((transaction) => transaction.status === "COMPLETED").length;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#eef7ff] px-5 py-10 lg:px-10">
      {/* ==========================================
          BACKGROUND DECORATION
      ========================================== */}

      <div className="pointer-events-none absolute inset-0 opacity-[0.035]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(to right, #173b75 1px, transparent 1px), linear-gradient(to bottom, #173b75 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="pointer-events-none absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-blue-400/10 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 top-20 h-[420px] w-[420px] rounded-full bg-sky-400/10 blur-3xl" />
      <div className="mx-auto max-w-[1450px]">
        {/* ================================
            HEADER
        ================================= */}

        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#2485e8]" />

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2485e8]">Halo, {roleName}</p>
            </div>

            <h1 className="font-serif text-4xl font-bold tracking-tight text-[#173477]">Dashboard Operasional</h1>

            <p className="mt-2 text-sm text-[#6b83a5]">Pantau aktivitas penitipan helm dan kondisi rak secara real-time.</p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
            <Activity size={18} className="text-[#2485e8]" />

            <span className="text-sm font-semibold text-[#41648f]">Sistem Aktif</span>

            <span className="h-2 w-2 rounded-full bg-green-500" />
          </div>
        </div>

        {/* ================================
            STATISTIC CARDS
        ================================= */}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* TRANSAKSI */}
          <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#7890ae]">Transaksi Hari Ini</p>

                <p className="mt-3 text-3xl font-bold text-[#173477]">{loading ? "..." : todayTransactions.length}</p>

                <p className="mt-1 text-xs text-[#7890ae]">Total penitipan hari ini</p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                <FileText size={20} className="text-[#2485e8]" />
              </div>
            </div>
          </div>

          {/* AKTIF */}
          <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#7890ae]">Titipan Aktif</p>

                <p className="mt-3 text-3xl font-bold text-[#173477]">{loading ? "..." : activeTransactions}</p>

                <p className="mt-1 text-xs text-[#7890ae]">Helm masih dititipkan</p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                <PackageCheck size={20} className="text-[#2485e8]" />
              </div>
            </div>
          </div>

          {/* SELESAI */}
          <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#7890ae]">Sudah Diambil</p>

                <p className="mt-3 text-3xl font-bold text-[#173477]">{loading ? "..." : completedTransactions}</p>

                <p className="mt-1 text-xs text-[#7890ae]">Transaksi selesai</p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                <ShieldCheck size={20} className="text-green-600" />
              </div>
            </div>
          </div>

          {/* OKUPANSI */}
          <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#7890ae]">Okupansi Rak</p>

                <p className="mt-3 text-3xl font-bold text-[#173477]">{loading ? "..." : `${occupancy}%`}</p>

                <div className="mt-3 h-1.5 w-28 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-[#2485e8] transition-all" style={{ width: `${occupancy}%` }} />
                </div>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                <LayoutGrid size={20} className="text-[#2485e8]" />
              </div>
            </div>
          </div>
        </div>

        {/* ================================
            DAILY REPORT
        ================================= */}

        <div className="mt-7 flex flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#173477] to-[#2485e8] p-6 shadow-md md:flex-row md:items-center">
          <div>
            <p className="text-xl font-bold text-white">Laporan Harian</p>

            <p className="mt-1 text-sm text-blue-100">Lihat aktivitas penitipan dan pengambilan helm berdasarkan tanggal.</p>
          </div>

          <button onClick={() => (window.location.href = "/admin/report")} className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#173477] transition hover:bg-blue-50">
            Buka Laporan
            <ChevronRight size={17} />
          </button>
        </div>

        {/* ================================
            RACK MAP
        ================================= */}

        <div className="mt-6 overflow-hidden rounded-2xl border border-blue-100/80 bg-white shadow-[0_8px_30px_rgba(31,90,160,0.08)]">
          <div className="flex flex-col justify-between gap-3 border-b border-blue-50 px-5 py-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold text-[#173477]">Peta Rak Helm</h2>

              <p className="mt-1 text-sm text-[#7890ae]">Klik rak merah untuk melihat detail penitipan.</p>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-[#f7fbff] px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#008f4c]" />
                <span className="font-semibold text-[#41648f]">{availableRack} Available</span>
              </div>

              <div className="h-4 w-px bg-blue-100" />

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#df1627]" />
                <span className="font-semibold text-[#41648f]">{occupiedRack} Occupied</span>
              </div>
            </div>
          </div>

          {/* RACK GRID */}

          {loading ? (
            <div className="py-10 text-center text-[#41648f]">Memuat data rak...</div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 p-5 sm:grid-cols-5 lg:grid-cols-8 xl:grid-cols-10">
              {racks.map((rack) => {
                const occupied = rack.status === "OCCUPIED";

                return (
                  <button
                    type="button"
                    key={rack.id}
                    disabled={!occupied}
                    onClick={() => {
                      if (occupied) {
                        setSelectedRack(rack);
                      }
                    }}
                    className={`group relative overflow-hidden rounded-xl px-2.5 py-3.5 text-center text-white transition ${
                      occupied ? "cursor-pointer bg-[#df1627] shadow-sm hover:-translate-y-1 hover:shadow-lg" : "cursor-default bg-[#008f4c]"
                    }`}
                  >
                    <div className="relative z-10">
                      <p className="text-sm font-extrabold">{rack.code}</p>

                      <p className="mt-1 text-[9px] font-medium opacity-90">{occupied ? "Terisi • Lihat detail" : "Tersedia"}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ================================
            RECENT TRANSACTIONS
        ================================= */}

        <div className="mt-6 overflow-hidden rounded-2xl border border-blue-100/80 bg-white shadow-[0_8px_30px_rgba(31,90,160,0.08)]">
          <div className="flex items-center justify-between border-b border-blue-50 px-5 py-4">
            <div>
              <h2 className="text-lg font-bold text-[#173477]">Transaksi Terbaru</h2>

              <p className="mt-0.5 text-sm text-[#7890ae]">Aktivitas penitipan terbaru.</p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf6ff]">
              <Clock3 size={18} className="text-[#2485e8]" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border border-blue-300 bg-[#dcecff] text-left text-[11px] font-bold uppercase tracking-wider text-[#173477]">
                  <th className="rounded-l-xl px-6 py-3">Ticket ID</th>
                  <th className="px-5 py-2.5">Plat</th>
                  <th className="px-5 py-2.5">Rak</th>
                  <th className="px-5 py-2.5">Check-In</th>
                  <th className="rounded-r-xl px-6 py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {transactions.slice(0, 10).map((transaction, index) => (
                  <tr key={transaction.id} className={`border-b border-blue-50/80 transition-colors ${index % 2 === 0 ? "bg-white" : "bg-[#f4f9ff]"} hover:bg-[#eaf4ff]`}>
                    <td className="px-5 py-3">
                      <span className="font-bold text-[#173477]">{transaction.ticketCode}</span>
                    </td>

                    <td className="px-5 py-3 font-semibold text-[#41648f]">{transaction.plateNumber || "-"}</td>

                    <td className="px-5 py-3">
                      <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2485e8]">{transaction.rack.code}</span>
                    </td>

                    <td className="px-5 py-3 text-sm text-[#7890ae]">{formatDate(transaction.checkInAt)}</td>

                    <td className="px-5 py-3">
                      <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${transaction.status === "ACTIVE" ? "bg-blue-50 text-[#2485e8]" : "bg-green-50 text-green-600"}`}>
                        {transaction.status === "ACTIVE" ? "Active" : "Released"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedRack && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="relative w-full max-w-xs overflow-hidden rounded-2xl bg-white shadow-2xl">
                {(() => {
                  const transaction = selectedRack.transactions?.[0];

                  if (!transaction) {
                    return (
                      <div className="p-5">
                        <h2 className="text-lg font-bold text-[#173477]">Data Penitipan</h2>

                        <p className="mt-2 text-sm text-[#41648f]">Data transaksi tidak ditemukan.</p>

                        <button type="button" onClick={() => setSelectedRack(null)} className="mt-4 w-full rounded-lg bg-[#173f95] px-4 py-2.5 text-sm font-bold text-white">
                          Tutup
                        </button>
                      </div>
                    );
                  }

                  const qrUrl = `${window.location.origin}/ticket/${transaction.qrToken}`;

                  return (
                    <>
                      {/* HEADER */}
                      <div className="bg-gradient-to-r from-[#173477] to-[#2485e8] px-4 py-4 text-white">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-blue-100">Detail Penitipan</p>

                            <h2 className="text-lg font-bold">Rak {selectedRack.code}</h2>
                          </div>

                          <button type="button" onClick={() => setSelectedRack(null)} className="text-xl font-bold text-white/80 hover:text-white">
                            ×
                          </button>
                        </div>

                        <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
                          Penitipan Aktif
                        </div>
                      </div>

                      {/* CONTENT */}
                      <div className="p-4">
                        {/* TICKET */}
                        <div className="rounded-lg bg-[#eef7ff] px-3 py-2.5">
                          <p className="text-[9px] font-semibold uppercase text-[#7890ae]">Ticket ID</p>

                          <p className="mt-0.5 text-sm font-bold text-[#173477]">{transaction.ticketCode}</p>
                        </div>

                        {/* DATA */}
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <div className="rounded-lg bg-gray-50 px-3 py-2">
                            <p className="text-[9px] text-gray-400">{transaction.plateNumber ? "Nomor Plat" : "Nama Penitip"}</p>

                            <p className="mt-0.5 truncate text-xs font-bold text-[#173477]">{transaction.plateNumber || transaction.customerName || "-"}</p>
                          </div>

                          <div className="rounded-lg bg-gray-50 px-3 py-2">
                            <p className="text-[9px] text-gray-400">Rak</p>

                            <p className="mt-0.5 text-xs font-bold text-[#173477]">{selectedRack.code}</p>
                          </div>

                          <div className="col-span-2 rounded-lg bg-gray-50 px-3 py-2">
                            <p className="text-[9px] text-gray-400">Check-In</p>

                            <p className="mt-0.5 text-xs font-bold text-[#173477]">{formatDate(transaction.checkInAt)}</p>
                          </div>
                        </div>

                        {/* QR */}
                        <div className="mt-3 text-center">
                          <p className="text-xs font-bold text-[#173477]">QR Code</p>

                          <div className="mx-auto mt-2 w-fit rounded-lg border border-blue-100 bg-white p-1.5">
                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(qrUrl)}`} alt="QR Code Tiket" className="h-[130px] w-[130px]" />
                          </div>
                        </div>

                        {/* BUTTON */}
                        <button type="button" onClick={() => setSelectedRack(null)} className="mt-3 w-full rounded-lg bg-[#173f95] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#2485e8]">
                          Tutup
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
