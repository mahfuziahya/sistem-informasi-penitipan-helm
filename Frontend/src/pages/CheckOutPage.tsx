import { useState } from "react";
import { Camera, CheckCircle, Search, XCircle, ScanLine, Car, MapPin, Ticket, Clock3, ArrowRight } from "lucide-react";
import QrScanner from "../components/qr/QrScanner";

import api from "../services/api";

type Transaction = {
  id: number;
  ticketCode: string;
  qrToken: string;
  plateNumber: string | null;
  customerName: string | null;
  status: string;
  checkInAt: string;
  checkOutAt: string | null;
  rack: {
    id: number;
    code: string;
    status: string;
  };
};

const isValidPlate = (plate: string) => {
  const plateRegex = /^[A-Z]{1,2}\s?[0-9]{1,4}(\s?[A-Z]{1,3})?$/;

  return plateRegex.test(plate.trim().toUpperCase());
};

function CheckOutPage() {
  const [plateNumber, setPlateNumber] = useState("");

  const [transaction, setTransaction] = useState<Transaction | null>(null);

  const [cameraActive, setCameraActive] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // CARI TRANSAKSI BERDASARKAN PLAT
  // ==========================================

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();

    const normalizedPlate = plateNumber.trim().toUpperCase();

    if (!normalizedPlate) {
      setError("Nomor plat wajib diisi");
      setSuccess("");
      return;
    }

    if (!isValidPlate(normalizedPlate)) {
      setError("Format nomor plat tidak valid. Contoh: B 1234 atau B 1234 REP");
      setSuccess("");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setTransaction(null);

    try {
      const query = `plate=${encodeURIComponent(normalizedPlate)}`;

      const response = await api.get(`/transactions/search?${query}`);

      console.log("SEARCH RESPONSE:", response.data);

      const raw = response.data?.data;
      const data = raw?.transaction ?? raw;

      if (!data) {
        throw new Error("Data transaksi tidak ditemukan");
      }

      const normalizedTransaction: Transaction = {
        id: data.id,
        ticketCode: data.ticketCode,
        qrToken: data.qrToken,
        plateNumber: data.plateNumber ?? null,
        customerName: data.customerName ?? null,
        status: data.status,
        checkInAt: data.checkInAt,
        checkOutAt: data.checkOutAt ?? null,
        rack: {
          id: data.rack?.id ?? data.rackId,
          code: data.rack?.code ?? data.rackCode,
          status: data.rack?.status ?? "OCCUPIED",
        },
      };

      setTransaction(normalizedTransaction);
    } catch (error: any) {
      console.error("SEARCH ERROR:", error);

      setError(error.response?.data?.message || error.message || "Data penitipan tidak ditemukan");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // CARI TRANSAKSI BERDASARKAN QR
  // ==========================================

  const handleQrScan = async (value: string) => {
    console.log("QR TERBACA:", value);

    setCameraActive(false);

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      let qrToken = value.trim();

      // QR bisa berisi URL tiket
      try {
        const url = new URL(qrToken);

        const parts = url.pathname.split("/").filter(Boolean);

        qrToken = parts[parts.length - 1];
      } catch {
        // QR langsung berupa token
      }

      console.log("QR TOKEN:", qrToken);

      if (!qrToken) {
        throw new Error("QR Token tidak ditemukan");
      }

      const response = await api.get(`/transactions/ticket/${qrToken}`);

      console.log("QR TICKET RESPONSE:", response.data);

      const raw = response.data?.data;
      const data = raw?.transaction ?? raw;

      console.log("QR TRANSACTION:", data);

      if (!data) {
        throw new Error("Data transaksi tidak ditemukan");
      }

      if (data.status !== "ACTIVE") {
        throw new Error("Transaksi sudah selesai atau helm sudah diambil");
      }

      const normalizedTransaction: Transaction = {
        id: data.id,
        ticketCode: data.ticketCode,
        qrToken: data.qrToken ?? qrToken,
        plateNumber: data.plateNumber ?? null,
        status: data.status,
        checkInAt: data.checkInAt,
        checkOutAt: data.checkOutAt ?? null,
        customerName: data.customerName ?? null,
        rack: {
          id: data.rack?.id ?? data.rackId,
          code: data.rack?.code ?? data.rackCode,
          status: data.rack?.status ?? "OCCUPIED",
        },
      };

      console.log("NORMALIZED QR TRANSACTION:", normalizedTransaction);

      setTransaction(normalizedTransaction);
    } catch (error: any) {
      console.error("QR SEARCH ERROR:", error);

      setError(error.response?.data?.message || error.message || "QR Code tidak valid");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // CHECKOUT
  // ==========================================

  const handleCheckout = async () => {
    if (!transaction) {
      setError("Data transaksi tidak ditemukan");
      return;
    }

    setCheckoutLoading(true);
    setError("");
    setSuccess("");

    console.log("CHECKOUT TRANSACTION:", transaction);

    try {
      const response = await api.post(`/transactions/${transaction.id}/checkout`);

      console.log("CHECKOUT RESPONSE:", response.data);

      setSuccess("Helm berhasil diambil. Transaksi telah selesai.");

      setTransaction((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          status: "COMPLETED",
          checkOutAt: new Date().toISOString(),
          rack: {
            ...prev.rack,
            status: "AVAILABLE",
          },
        };
      });
    } catch (error: any) {
      console.error("CHECKOUT ERROR:", error);

      setError(error.response?.data?.message || error.message || "Gagal melakukan check-out");
    } finally {
      setCheckoutLoading(false);
    }
  };

  // ==========================================
  // FORMAT TANGGAL
  // ==========================================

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
    <div className="relative min-h-screen overflow-x-hidden bg-[#edf5ff] px-5 py-7 lg:px-10">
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

      <div className="relative mx-auto max-w-[1180px]">
        {/* ==========================================
            PAGE HEADER
        ========================================== */}

        <div className="mb-4">
          <p className="mb-2 text-sm font-bold tracking-[0.32em] text-[#1688ed]">LAYAR PETUGAS</p>

          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#102f6b]">Check-Out Penitipan</h1>

          <p className="mt-2 max-w-3xl text-sm leading-5 text-[#42658f]">Scan QR Code tiket atau cari berdasarkan nomor plat untuk menampilkan data penitipan dan mengambil helm.</p>

          <div className="mt-3 h-1.5 w-16 rounded-full bg-[#1688ed]" />
        </div>

        {/* ==========================================
            MAIN CONTENT
        ========================================== */}

        <div className="grid gap-4 items-start lg:grid-cols-[1.08fr_0.92fr]">
          {/* ==========================================
              LEFT
          ========================================== */}

          <div className="rounded-3xl border border-blue-200/80 bg-white p-7 shadow-[0_12px_35px_rgba(31,90,160,0.10)] lg:p-6">
            {/* SCANNER HEADER */}

            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0e62c7] to-[#168ff2] text-white shadow-md shadow-blue-200">
                <ScanLine size={23} strokeWidth={2.2} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#102f6b]">Scan QR Code</h2>

                <p className="mt-1 text-sm text-[#55749a]">Scan QR Code tiket untuk mencari data penitipan.</p>
              </div>
            </div>

            {/* CAMERA */}

            <div className="rounded-2xl bg-gradient-to-br from-[#0d3d91] to-[#173f95] p-5 shadow-inner">
              {!cameraActive ? (
                <div className="flex min-h-[220px] items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto flex h-[170px] w-[170px] flex-col items-center justify-center rounded-2xl border-2 border-blue-300/40 bg-blue-950/20">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-200">
                        <Camera size={34} />
                      </div>

                      <p className="text-base font-semibold text-blue-100">Kamera belum aktif</p>

                      <p className="mt-1 text-xs text-blue-200/70">Aktifkan kamera untuk memindai QR</p>

                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setSuccess("");
                          setCameraActive(true);
                        }}
                        className="mt-5 flex items-center gap-2 rounded-xl bg-[#168ff2] px-6 py-3 font-bold text-white shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-[#2998f4]"
                      >
                        <Camera size={18} />
                        Aktifkan Kamera
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="overflow-hidden rounded-2xl border-2 border-blue-300/50 bg-black">
                    <QrScanner
                      onScan={handleQrScan}
                      onError={(message) => {
                        console.error("QR SCANNER ERROR:", message);

                        setError(message);
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setCameraActive(false)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-300/50 bg-blue-950/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    <XCircle size={17} />
                    Matikan Kamera
                  </button>
                </div>
              )}
            </div>

            {/* DIVIDER */}

            <div className="my-4 flex items-center gap-4">
              <div className="h-px flex-1 bg-blue-200" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7a98ba]">atau</span>

              <div className="h-px flex-1 bg-blue-200" />
            </div>

            {/* MANUAL SEARCH */}

            <form onSubmit={handleSearch}>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-[#1688ed]">
                  <Car size={17} />
                </div>

                <div>
                  <h3 className="font-bold text-[#173477]">Cari Manual</h3>

                  <p className="text-xs text-[#6683a4]">Gunakan nomor plat kendaraan</p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-bold text-[#173477]">Nomor Plat Kendaraan</label>

              <div className="flex gap-3">
                <div className="relative min-w-0 flex-1">
                  <Car size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6685aa]" />

                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, "");

                      setPlateNumber(value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="Contoh: B 1234 REP"
                    maxLength={11}
                    disabled={loading}
                    autoComplete="off"
                    className="
                      w-full
                      rounded-xl
                      border-2
                      border-blue-200
                      bg-[#f5f9ff]
                      py-3
                      pl-12
                      pr-4
                      text-base
                      font-bold
                      tracking-wide
                      text-[#173477]
                      outline-none
                      transition
                      placeholder:text-[#8ba4c4]
                      focus:border-[#1688ed]
                      focus:bg-white
                      focus:ring-4
                      focus:ring-blue-100
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    flex
                    shrink-0
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-[#173f95]
                    px-5
                    py-3
                    font-bold
                    text-white
                    shadow-md
                    transition
                    hover:bg-[#1688ed]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  <Search size={19} />

                  {loading ? "Cari..." : "Cari"}
                </button>
              </div>
            </form>

            {/* ERROR */}

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                <XCircle size={20} className="mt-0.5 shrink-0" />

                <p>{error}</p>
              </div>
            )}

            {/* SUCCESS */}

            {success && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                <CheckCircle size={20} className="mt-0.5 shrink-0" />

                <p>{success}</p>
              </div>
            )}
          </div>

          {/* ==========================================
              RIGHT - DATA TITIPAN
          ========================================== */}

          <div className="relative overflow-hidden rounded-3xl border border-blue-200/80 bg-white shadow-[0_12px_35px_rgba(31,90,160,0.10)]">
            {/* DECORATION */}

            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl" />

            {/* HEADER */}

            <div className="relative bg-gradient-to-br from-[#173f95] to-[#204fa8] px-6 py-5">
              <p className="text-xs font-bold tracking-[0.32em] text-blue-200">HASIL PEMINDAIAN</p>

              <div className="mt-2 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-blue-100">
                  <Ticket size={24} />
                </div>

                <h2 className="font-serif text-3xl font-bold text-white">Data Titipan</h2>
              </div>

              <p className="mt-3 text-sm text-blue-100/80">Informasi penitipan akan tampil setelah QR berhasil dipindai atau plat ditemukan.</p>
            </div>

            {/* CONTENT */}

            <div className="p-6">
              {!transaction ? (
                /* EMPTY STATE */
                <div className="flex min-h-[345px] items-center justify-center text-center">
                  <div>
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-50 text-[#1688ed]">
                      <Search size={43} strokeWidth={1.8} />
                    </div>

                    <h3 className="mt-6 font-serif text-2xl font-bold text-[#102f6b]">Belum Ada Data</h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#55749a]">Scan QR Code atau masukkan nomor plat kendaraan untuk menampilkan data penitipan.</p>
                  </div>
                </div>
              ) : (
                /* RESULT */
                <div>
                  {/* STATUS */}

                  <div className={`mb-6 flex items-center gap-3 rounded-2xl border px-4 py-4 ${transaction.status === "ACTIVE" ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50"}`}>
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${transaction.status === "ACTIVE" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"}`}>
                      {transaction.status === "ACTIVE" ? <CheckCircle size={24} /> : <XCircle size={24} />}
                    </div>

                    <div>
                      <p className={`font-bold ${transaction.status === "ACTIVE" ? "text-emerald-800" : "text-gray-700"}`}>{transaction.status === "ACTIVE" ? "Data Ditemukan" : "Transaksi Selesai"}</p>

                      <p className={`text-xs ${transaction.status === "ACTIVE" ? "text-emerald-600" : "text-gray-500"}`}>{transaction.status === "ACTIVE" ? "Helm masih dalam penitipan." : "Helm sudah diambil sebelumnya."}</p>
                    </div>
                  </div>

                  {/* RACK */}

                  <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#edf6ff] to-white p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-[#1688ed]">
                        <MapPin size={22} />
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#6683a4]">Lokasi Rak</p>

                        <p className="mt-1 font-serif text-3xl font-bold text-[#102f6b]">{transaction.rack?.code ? `Rak ${transaction.rack.code}` : `Rak #${transaction.rack?.id ?? "-"}`}</p>
                      </div>
                    </div>
                  </div>

                  {/* DETAILS */}

                  <div className="mt-5 divide-y divide-blue-100 rounded-2xl border border-blue-100 bg-white">
                    {/* PLATE */}

                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Car size={19} className="text-[#1688ed]" />

                        <span className="text-sm font-semibold text-[#6683a4]">Nomor Plat</span>
                      </div>

                      <span className="text-right text-lg font-bold text-[#173477]">{transaction.plateNumber || "-"}</span>
                    </div>

                    {/* TIME */}

                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Clock3 size={19} className="text-[#1688ed]" />

                        <span className="text-sm font-semibold text-[#6683a4]">Waktu Masuk</span>
                      </div>

                      <span className="text-right text-sm font-semibold text-[#173477]">{formatDate(transaction.checkInAt)}</span>
                    </div>

                    {/* TICKET */}

                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Ticket size={19} className="text-[#1688ed]" />

                        <span className="text-sm font-semibold text-[#6683a4]">Nomor Tiket</span>
                      </div>

                      <span className="font-mono text-sm font-bold text-[#173477]">{transaction.ticketCode}</span>
                    </div>

                    {/* STATUS */}

                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <span className="text-sm font-semibold text-[#6683a4]">Status</span>

                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${transaction.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                        {transaction.status === "ACTIVE" ? "AKTIF" : "SELESAI"}
                      </span>
                    </div>
                  </div>

                  {/* CHECKOUT */}

                  {transaction.status === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={handleCheckout}
                      disabled={checkoutLoading}
                      className="
                        group
                        mt-6
                        flex
                        w-full
                        items-center
                        justify-center
                        gap-3
                        rounded-2xl
                        bg-gradient-to-r
                        from-[#0757b8]
                        to-[#168ff2]
                        py-4
                        text-base
                        font-bold
                        text-white
                        shadow-lg
                        shadow-blue-200
                        transition
                        duration-200
                        hover:-translate-y-0.5
                        hover:shadow-xl
                        hover:shadow-blue-300
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >
                      <CheckCircle size={21} />

                      {checkoutLoading ? "Memproses Check-Out..." : "Konfirmasi & Ambil Helm"}

                      {!checkoutLoading && <ArrowRight size={21} className="transition-transform group-hover:translate-x-1" />}
                    </button>
                  )}

                  {/* COMPLETED */}

                  {transaction.status === "COMPLETED" && (
                    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                        <CheckCircle size={30} />
                      </div>

                      <p className="mt-3 font-bold text-emerald-800">Helm Sudah Diambil</p>

                      {transaction.checkOutAt && <p className="mt-1 text-sm text-emerald-600">{formatDate(transaction.checkOutAt)}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckOutPage;
