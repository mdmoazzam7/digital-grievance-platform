import { useState } from "react";
import { loginUser, registerUser } from "./api";

export default function Auth({ onAuthenticated }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let user;

      if (isRegister) {
        user = await registerUser(form);
      } else {
        user = await loginUser(form.email, form.password);
      }

      onAuthenticated(user);
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#2B405E] bg-[#0D192B] px-4 py-3 text-sm text-white outline-none placeholder:text-[#71849F] focus:border-[#568BFF]";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F1D] px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-[#2B405E] bg-[#111F34] p-7 shadow-2xl sm:p-9">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#244575] text-2xl font-bold text-[#43C6DB]">
            C
          </div>

          <h1 className="text-2xl font-bold">CivicFlow</h1>

          <p className="mt-2 text-sm text-[#91A3BC]">
            Digital Grievance Resolution Platform
          </p>
        </div>

        <h2 className="text-xl font-semibold">
          {isRegister ? "Create Citizen Account" : "Welcome Back"}
        </h2>

        <p className="mt-2 text-sm text-[#91A3BC]">
          {isRegister
            ? "Register to submit and track your grievances."
            : "Sign in to access your citizen dashboard."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full name"
                className={inputClass}
                minLength={2}
                maxLength={80}
                required
              />

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone number (optional)"
                className={inputClass}
                maxLength={20}
              />

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Address (optional)"
                className={inputClass}
                maxLength={300}
                rows={2}
              />
            </>
          )}

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email address"
            className={inputClass}
            required
          />

          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className={inputClass}
            minLength={isRegister ? 8 : undefined}
            required
          />

          {isRegister && (
            <p className="text-xs text-[#91A3BC]">
              Use at least 8 characters, including one letter and one number.
            </p>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#568BFF] px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#2B405E] pt-5 text-center text-sm text-[#91A3BC]">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="ml-2 font-semibold text-[#568BFF] hover:text-white"
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
