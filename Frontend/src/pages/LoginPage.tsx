import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, UserRound, Eye, EyeOff, ShieldCheck } from "lucide-react";
import api from "../services/api";

function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const fillDemoAccount = (role: "admin" | "officer") => {
    if (role === "admin") {
      setUsername("admin");
      setPassword("admin123");
    } else {
      setUsername("officer");
      setPassword("officer123");
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        username,
        password,
      });

      const { token, user } = response.data.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/check-in");
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Username atau password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-background relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-3">
      <style>
        {`
    @keyframes float {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-10px);
      }
    }

    @keyframes blob {
      0%, 100% {
        transform: translate(0, 0) scale(1);
      }
      50% {
        transform: translate(20px, -15px) scale(1.08);
      }
    }

    @keyframes fadeUp {
      from {
        opacity: 0;
        transform: translateY(18px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes pulseSoft {
      0%, 100% {
        opacity: 1;
        transform: scale(1);
      }
      50% {
        opacity: 0.45;
        transform: scale(0.75);
      }
    }

    @keyframes shine {
      0% {
        transform: translateX(-120%);
      }
      100% {
        transform: translateX(120%);
      }
    }

    .login-float {
      animation: float 4s ease-in-out infinite;
    }

    .login-blob {
      animation: blob 8s ease-in-out infinite;
    }

    .login-card {
      animation: fadeUp 0.7s ease-out both;
    }

    .login-dot {
      animation: pulseSoft 2s ease-in-out infinite;
    }

    .login-shine {
      animation: shine 3s ease-in-out infinite;
    }
      @keyframes rotateBorder {
  to {
    transform: rotate(360deg);
  }
}

.animated-border {
  position: relative;
}

.animated-border::before {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: 24px;
  padding: 1.5px;
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    transparent 250deg,
    #2485e8 290deg,
    #55aaff 320deg,
    transparent 360deg
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: rotateBorder 4s linear infinite;
  pointer-events: none;
}
  `}
        {`
    /* =========================
       LOGIN BACKGROUND
    ========================= */

    .login-background {
      background:
        radial-gradient(
          circle at 15% 20%,
          rgba(36, 133, 232, 0.14),
          transparent 28%
        ),
        radial-gradient(
          circle at 85% 80%,
          rgba(23, 52, 119, 0.12),
          transparent 30%
        ),
        #eef7ff;
    }

    /* TECH GRID */

    .login-background::before {
      content: "";
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(
          rgba(36, 133, 232, 0.055) 1px,
          transparent 1px
        ),
        linear-gradient(
          90deg,
          rgba(36, 133, 232, 0.055) 1px,
          transparent 1px
        );
      background-size: 45px 45px;
      mask-image: linear-gradient(
        to bottom,
        transparent,
        black 20%,
        black 80%,
        transparent
      );
      pointer-events: none;
    }

    /* QR / DIGITAL PATTERN */

    .login-background::after {
      content: "";
      position: absolute;
      width: 280px;
      height: 280px;
      right: -70px;
      top: 8%;
      opacity: 0.07;
      background:
        linear-gradient(90deg, #173477 10px, transparent 10px) 0 0 / 30px 30px,
        linear-gradient(#173477 10px, transparent 10px) 0 0 / 30px 30px;
      transform: rotate(12deg);
      border-radius: 30px;
      pointer-events: none;
    }

    /* FLOATING GLOW */

    .background-glow-one {
      position: absolute;
      width: 260px;
      height: 260px;
      left: -100px;
      bottom: -80px;
      border-radius: 9999px;
      background: rgba(36, 133, 232, 0.12);
      filter: blur(70px);
      animation: glowMove 8s ease-in-out infinite;
      pointer-events: none;
    }

    .background-glow-two {
      position: absolute;
      width: 220px;
      height: 220px;
      right: -80px;
      bottom: -60px;
      border-radius: 9999px;
      background: rgba(23, 52, 119, 0.1);
      filter: blur(65px);
      animation: glowMove 10s ease-in-out infinite reverse;
      pointer-events: none;
    }

    @keyframes glowMove {
      0%,
      100% {
        transform: translate(0, 0) scale(1);
      }

      50% {
        transform: translate(20px, -20px) scale(1.08);
      }
    }

    /* SMALL DIGITAL DOTS */

    .digital-dot {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 9999px;
      background: #2485e8;
      opacity: 0.35;
      animation: dotPulse 3s ease-in-out infinite;
      pointer-events: none;
    }

    @keyframes dotPulse {
      0%,
      100% {
        opacity: 0.2;
        transform: scale(1);
      }

      50% {
        opacity: 0.7;
        transform: scale(1.5);
      }
    }
  `}
      </style>
      {/* BACKGROUND DECORATION */}
      <div className="background-glow-one" />
      <div className="background-glow-two" />

      <span className="digital-dot left-[12%] top-[25%]" style={{ animationDelay: "0s" }} />

      <span className="digital-dot right-[15%] top-[30%]" style={{ animationDelay: "1s" }} />

      <span className="digital-dot bottom-[25%] left-[20%]" style={{ animationDelay: "2s" }} />

      <span className="digital-dot bottom-[20%] right-[25%]" style={{ animationDelay: "1.5s" }} />

      {/* LOGIN CARD */}
      <div className="relative flex w-full max-w-[430px] flex-col justify-center">
        {/* LOGO */}
        <div className="mb-3 text-center">
          <div className="login-float mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#173477] to-[#2485e8] shadow-md shadow-blue-200">
            <span className="text-lg font-black text-white">S</span>
          </div>

          <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#173477]">SIMPAN</h1>

          <p className="text-[11px] text-[#7890ae]">Sistem Informasi Penitipan Helm</p>
        </div>
        {/* CARD */}
        <div className="login-card animated-border relative overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_rgba(23,52,119,0.12)]">
          {/* TOP ACCENT */}
          <div className="h-1.5 bg-gradient-to-r from-[#173477] via-[#2485e8] to-[#55aaff]" />

          <div className="p-5 sm:p-6">
            {/* TITLE */}
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2485e8]">Akses Sistem</p>

              <h2 className="mt-1 text-xl font-bold text-[#173477]">Selamat Datang</h2>

              <p className="mt-1 text-sm text-[#7890ae]">Masuk untuk mengelola penitipan helm.</p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />

                <p className="text-sm font-medium text-red-600">{error}</p>
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* USERNAME */}
              <div>
                <label className="mb-2 block text-sm font-bold text-[#173477]">Username</label>

                <div className="relative">
                  <UserRound size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7890ae]" />

                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="w-full rounded-xl border border-blue-100 bg-[#f8fbff] py-3 pl-12 pr-4 text-sm font-medium text-[#173477] outline-none transition placeholder:text-[#9bb0c9] focus:border-[#2485e8] focus:bg-white focus:ring-4 focus:ring-blue-50"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="block text-sm font-bold text-[#173477]">Password</label>
                </div>

                <div className="relative">
                  <LockKeyhole size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7890ae]" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full rounded-xl border border-blue-100 bg-[#f8fbff] py-3 pl-12 pr-4 text-sm font-medium text-[#173477] outline-none transition duration-200 placeholder:text-[#9bb0c9] focus:-translate-y-[1px] focus:border-[#2485e8] focus:bg-white focus:ring-4 focus:ring-blue-50"
                    required
                  />

                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7890ae] transition hover:text-[#2485e8]">
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#173f95] to-[#2485e8] py-3.5 text-sm font-bold text-white shadow-md shadow-blue-100 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="login-shine absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-white/20" />

                <span className="relative">{loading ? "Memproses..." : "Masuk ke Sistem"}</span>
              </button>
            </form>

            <div className="mt-6">
              {/* Divider */}
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-blue-100" />

                <span className="text-sm font-semibold text-blue-900">Demo Account</span>

                <div className="h-px flex-1 bg-blue-100" />
              </div>

              {/* Demo Buttons */}
              <div className="grid grid-cols-2 gap-3">
                {/* Admin */}
                <button
                  type="button"
                  onClick={() => fillDemoAccount("admin")}
                  className="
        group
        flex items-center justify-between
        rounded-xl
        border border-blue-200
        bg-white
        px-4 py-3
        text-left
        transition-all duration-200
        hover:border-blue-400
        hover:bg-blue-50
        hover:shadow-md
        active:scale-[0.98]
      "
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="
            flex h-10 w-10 items-center justify-center
            rounded-lg
            bg-blue-50
            text-blue-700
            transition-colors
            group-hover:bg-blue-100
          "
                    >
                      {/* Shield Icon */}
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z" />
                      </svg>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Login sebagai</p>

                      <p className="text-sm font-bold text-blue-950">Admin</p>
                    </div>
                  </div>

                  {/* Arrow */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="
          h-5 w-5
          text-blue-700
          transition-transform
          group-hover:translate-x-1
        "
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Officer */}
                <button
                  type="button"
                  onClick={() => fillDemoAccount("officer")}
                  className="
        group
        flex items-center justify-between
        rounded-xl
        border border-blue-200
        bg-white
        px-4 py-3
        text-left
        transition-all duration-200
        hover:border-blue-400
        hover:bg-blue-50
        hover:shadow-md
        active:scale-[0.98]
      "
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="
            flex h-10 w-10 items-center justify-center
            rounded-lg
            bg-blue-50
            text-blue-700
            transition-colors
            group-hover:bg-blue-100
          "
                    >
                      {/* Users Icon */}
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />

                        <circle cx="9" cy="7" r="4" />

                        <path strokeLinecap="round" strokeLinejoin="round" d="M22 21v-2a4 4 0 00-3-3.87" />

                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 3.13a4 4 0 010 7.75" />
                      </svg>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Login sebagai</p>

                      <p className="text-sm font-bold text-blue-950">Officer</p>
                    </div>
                  </div>

                  {/* Arrow */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="
          h-5 w-5
          text-blue-700
          transition-transform
          group-hover:translate-x-1
        "
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
            {/* SECURITY */}
            <div className="mt-4 flex items-center justify-center gap-2 border-t border-blue-50 pt-3">
              <ShieldCheck size={16} className="text-[#2485e8]" />

              <p className="text-xs text-[#7890ae]">Akses sistem dilindungi dengan autentikasi</p>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <p className="mt-3 text-center text-[11px] text-[#9bb0c9]">SIMPAN • Sistem Informasi Penitipan Helm</p>
      </div>
    </div>
  );
}

export default LoginPage;
