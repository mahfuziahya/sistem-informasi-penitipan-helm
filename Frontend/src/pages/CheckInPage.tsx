import { useEffect, useState } from "react";
import { CheckCircle, Copy, ExternalLink, Car, Ticket, Layers, Grid2X2, ScanLine, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import QrCodeDisplay from "../components/qr/QrCodeDisplay";
import api from "../services/api";

type RackData = {
  id?: number;
  code?: string;
  status?: string;
};

type CheckInResult = {
  id?: number;
  ticketCode?: string;
  qrToken?: string;
  qrImage?: string;
  ticketUrl?: string;
  plateNumber?: string;
  customerName?: string;
  rackId?: number;
  status?: string;
  checkInAt?: string;
  checkOutAt?: string | null;
  rack?: RackData;
};

const isValidPlate = (plate: string) => {
  const plateRegex = /^[A-Z]{1,2}\s?[0-9]{1,4}(\s?[A-Z]{1,3})?$/;

  return plateRegex.test(plate.trim().toUpperCase());
};

function CheckInPage() {
  const navigate = useNavigate();

  const [plateNumber, setPlateNumber] = useState("");
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [racks, setRacks] = useState<
    {
      id: number;
      code: string;
      status: "AVAILABLE" | "OCCUPIED";
    }[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRacks = async () => {
      try {
        const response = await api.get("/racks");

        console.log("RACK DATA:", response.data);

        setRacks(response.data.data || []);
      } catch (error) {
        console.error("Gagal mengambil data rak:", error);
      }
    };

    loadRacks();
  }, []);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedPlate = plateNumber.trim().toUpperCase();

    if (!normalizedPlate) {
      setError("Nomor plat wajib diisi");
      return;
    }

    if (!isValidPlate(normalizedPlate)) {
      setError("Format nomor plat tidak valid. Contoh: B 1234 atau B 1234 REP");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("/transactions/check-in", {
        plateNumber: normalizedPlate,
        customerName: null,
      });

      console.log("FULL CHECK-IN RESPONSE:", response.data);

      const data = response.data?.data;

      if (!data) {
        throw new Error("Response Check-In tidak memiliki data");
      }

      const transaction = data.transaction;
      const qr = data.qr;

      if (!transaction) {
        throw new Error("Data transaksi tidak ditemukan");
      }

      if (!qr) {
        throw new Error("Data QR tidak ditemukan");
      }

      const ticketUrl = qr.ticketUrl ?? "";

      let qrToken = "";

      if (ticketUrl) {
        qrToken = ticketUrl.split("/ticket/")[1] ?? "";
      }

      const rack = transaction.rack ?? transaction.Rack ?? undefined;
      const rackId = transaction.rackId ?? rack?.id;

      const normalizedData: CheckInResult = {
        id: transaction.id,

        ticketCode: transaction.ticketCode ?? transaction.ticket?.ticketCode ?? transaction.code ?? "",

        qrToken,

        qrImage: qr.qrImage ?? "",

        ticketUrl,

        plateNumber: transaction.plateNumber ?? transaction.plate ?? "",

        customerName: transaction.customerName ?? "",

        rackId,

        status: transaction.status ?? "ACTIVE",

        checkInAt: transaction.checkInAt ?? transaction.createdAt ?? new Date().toISOString(),

        checkOutAt: transaction.checkOutAt ?? null,

        rack: rack
          ? {
              id: rack.id,
              code: rack.code,
              status: rack.status,
            }
          : undefined,
      };

      setResult(normalizedData);

      // Refresh data rak setelah check-in
      const rackResponse = await api.get("/racks");
      setRacks(rackResponse.data.data || []);

      // Bersihkan input
      setPlateNumber("");
    } catch (error: any) {
      console.error("CHECK-IN ERROR:", error);

      setError(error?.response?.data?.message || error?.message || "Check-in gagal");
    } finally {
      setLoading(false);
    }
  };

  /*
   * URL tiket.
   *
   * Kita pakai langsung ticketUrl dari backend.
   */
  const ticketUrl = result?.ticketUrl ?? "";

  /*
   * Copy link.
   */
  const copyTicketLink = async () => {
    if (!ticketUrl) return;

    try {
      await navigator.clipboard.writeText(ticketUrl);

      alert("Link tiket berhasil disalin");
    } catch (error) {
      console.error("Gagal menyalin link:", error);
    }
  };

  /*
   * Nama rak.
   */
  const rackName = result?.rack?.code ? `Rak ${result.rack.code}` : result?.rackId ? `Rak #${result.rackId}` : "Rak belum tersedia";

  const occupiedRacks = racks.filter((rack) => rack.status === "OCCUPIED").length;

  const availableRacks = racks.filter((rack) => rack.status === "AVAILABLE").length;

  const totalRacks = racks.length;
  return (
    <div className="min-h-screen bg-[#edf5ff] px-5 py-8 lg:px-10">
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
        {/* =========================
          PAGE HEADER
      ========================== */}
        <div className="relative mb-8 overflow-hidden">
          {/* Decorative blue shape */}
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-100/50 blur-3xl" />

          <div className="relative">
            <p className="mb-2 text-sm font-bold tracking-[0.32em] text-[#1688ed]">LAYAR PETUGAS</p>

            <h1 className="font-serif text-4xl font-bold tracking-tight text-[#102f6b]">Check-In Penitipan</h1>

            <p className="mt-2 max-w-3xl text-[15px] leading-6 text-[#42658f]">Masukkan nomor plat kendaraan. Sistem akan memilih rak kosong secara otomatis dan membuat tiket QR Code digital.</p>

            <div className="mt-5 h-1.5 w-20 rounded-full bg-[#1688ed]" />
          </div>
        </div>

        {/* =========================
          MAIN CONTENT
      ========================== */}
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          {/* =========================
            LEFT - DATA KENDARAAN
        ========================== */}
          <div className="rounded-3xl border border-blue-200/80 bg-white p-7 shadow-[0_12px_35px_rgba(31,90,160,0.10)] lg:p-8">
            <form onSubmit={handleCheckIn}>
              {/* Section title */}
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0e62c7] to-[#168ff2] text-white shadow-md shadow-blue-200">
                  <Car size={28} strokeWidth={2.2} />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-[#102f6b]">Data Kendaraan</h2>

                  <p className="mt-1 text-sm text-[#55749a]">Masukkan nomor plat kendaraan yang menitipkan helm.</p>
                </div>
              </div>

              {/* Plate input */}
              <label className="mb-3 block text-sm font-bold text-[#173477]">Nomor Plat Kendaraan</label>

              <div className="relative">
                <Car size={22} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#58749a]" />

                <input
                  type="text"
                  value={plateNumber}
                  onChange={(e) => {
                    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, "");

                    setPlateNumber(value);
                    setError("");
                  }}
                  placeholder="Contoh: B 1234 CD"
                  maxLength={11}
                  disabled={loading}
                  autoComplete="off"
                  className="
                  w-full
                  rounded-2xl
                  border-2
                  border-blue-200
                  bg-[#f5f9ff]
                  py-5
                  pl-14
                  pr-5
                  text-lg
                  font-semibold
                  tracking-wide
                  text-[#102f6b]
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

              {/* Error */}
              {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</div>}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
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
                <ScanLine size={21} />

                {loading ? "Memproses Check-In..." : "Proses Check-In & Buat QR"}

                {!loading && <ArrowRight size={21} className="transition-transform group-hover:translate-x-1" />}
              </button>
            </form>

            {/* =========================
              RACK SUMMARY
          ========================== */}
            <div className="mt-7 grid grid-cols-3 gap-3">
              {/* Occupied */}
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#0757b8] to-[#168ff2] p-4 text-white shadow-md shadow-blue-100">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                  <Layers size={19} />
                </div>

                <p className="font-serif text-3xl font-bold">{occupiedRacks}</p>

                <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-blue-100">Rak Terpakai</p>
              </div>

              {/* Available */}
              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50 p-4 shadow-sm">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                  <Layers size={19} />
                </div>

                <p className="font-serif text-3xl font-bold text-[#102f6b]">{availableRacks}</p>

                <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[#527092]">Rak Tersedia</p>
              </div>

              {/* Total */}
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-4 shadow-sm">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Grid2X2 size={19} />
                </div>

                <p className="font-serif text-3xl font-bold text-[#102f6b]">{totalRacks}</p>

                <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[#527092]">Total Rak</p>
              </div>
            </div>
          </div>

          {/* =========================
            RIGHT - TICKET
        ========================== */}
          <div className="relative overflow-hidden rounded-3xl border border-blue-200/80 bg-white p-7 shadow-[0_12px_35px_rgba(31,90,160,0.10)] lg:p-8">
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-blue-100/60 blur-2xl" />

            {/* Ticket header */}
            <div className="relative mb-6 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0866ca] to-[#168ff2] text-white shadow-md shadow-blue-200">
                <Ticket size={27} />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-[#102f6b]">Tiket Digital</h2>

                <p className="mt-1 text-sm text-[#55749a]">QR Code hasil check-in akan tampil di sini.</p>
              </div>
            </div>

            {!result ? (
              /* =========================
               EMPTY STATE
            ========================== */
              <div className="flex min-h-[405px] items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-gradient-to-br from-[#f7fbff] to-[#edf6ff] px-6 text-center">
                <div>
                  <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-100 text-[#0878df]">
                    <ScanLine size={48} strokeWidth={1.8} />
                  </div>

                  <h3 className="font-serif text-2xl font-bold text-[#102f6b]">Siap Membuat Tiket</h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#55749a]">Setelah proses check-in berhasil, QR Code tiket digital akan ditampilkan pada area ini.</p>
                </div>
              </div>
            ) : (
              /* =========================
               SUCCESS STATE
            ========================== */
              <div>
                {/* Success */}
                <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle size={25} />
                  </div>

                  <div>
                    <p className="font-bold text-emerald-800">Check-In Berhasil</p>

                    <p className="text-xs text-emerald-600">Tiket digital berhasil dibuat.</p>
                  </div>
                </div>

                {/* Ticket information */}
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#edf6ff] to-white p-5">
                  <div className="text-center">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#55749a]">Nomor Tiket</p>

                    <p className="mt-2 break-all font-mono text-xl font-bold text-[#102f6b]">{result.ticketCode || "-"}</p>
                  </div>

                  <div className="my-5 h-px bg-blue-200" />

                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#55749a]">Plat</p>

                      <p className="mt-1 text-lg font-bold text-[#102f6b]">{result.plateNumber || "-"}</p>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#55749a]">Rak</p>

                      <p className="mt-1 text-lg font-bold text-[#102f6b]">{rackName}</p>
                    </div>
                  </div>
                </div>

                {/* QR */}
                <div className="mt-5 rounded-2xl border border-blue-200 bg-white p-5 text-center">
                  <p className="text-sm font-bold text-[#102f6b]">QR Code Tiket</p>

                  <p className="mt-1 text-xs text-[#55749a]">Tunjukkan QR Code ini kepada customer.</p>

                  <div className="mt-5 flex justify-center">
                    {result.qrImage ? (
                      <img
                        src={result.qrImage}
                        alt="QR Code Tiket"
                        className="
                        h-[220px]
                        w-[220px]
                        rounded-2xl
                        border
                        border-blue-200
                        bg-white
                        p-3
                        object-contain
                        shadow-sm
                      "
                      />
                    ) : (
                      <QrCodeDisplay value={ticketUrl} size={220} />
                    )}
                  </div>

                  <p className="mt-4 text-xs text-[#55749a]">Scan QR untuk membuka tiket digital.</p>

                  {/* URL */}
                  <div className="mt-4 rounded-xl bg-[#f1f7ff] px-4 py-3">
                    <p className="break-all text-xs text-[#55749a]">{ticketUrl}</p>
                  </div>

                  {/* Buttons */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={copyTicketLink}
                      className="
                      flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      border
                      border-blue-300
                      bg-white
                      px-4
                      py-3
                      text-sm
                      font-bold
                      text-[#173477]
                      transition
                      hover:border-blue-400
                      hover:bg-blue-50
                    "
                    >
                      <Copy size={17} />
                      Salin Link
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (result.ticketUrl) {
                          window.location.href = result.ticketUrl;
                        }
                      }}
                      className="
                      flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-gradient-to-r
                      from-[#0757b8]
                      to-[#168ff2]
                      px-4
                      py-3
                      text-sm
                      font-bold
                      text-white
                      shadow-md
                      shadow-blue-200
                      transition
                      hover:-translate-y-0.5
                      hover:shadow-lg
                    "
                    >
                      <ExternalLink size={17} />
                      Buka Tiket
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckInPage;
