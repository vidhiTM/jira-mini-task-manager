"use client";

import { useState } from "react";
import api from "@/lib/api";
import { AxiosError } from "axios";

type AuthFormProps = {
  onLoginSuccess: () => void;
};

export default function AuthForm({ onLoginSuccess }: AuthFormProps) {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = authMode === "login" ? "/login" : "/register";

      const payload =
        authMode === "login"
          ? { email, password }
          : {
              name,
              email,
              password,
              password_confirmation: password,
            };

      const res = await api.post(url, payload);

      console.log("AUTH RESPONSE:", res.data);

      const token = res.data?.data?.token || res.data?.token;

      if (!token) {
        setError("Token not found in backend response");
        return;
      }

      localStorage.setItem("token", token);

      setName("");
      setEmail("");
      setPassword("");

      onLoginSuccess();
    } catch (err) {
      const error = err as AxiosError<any>;

      console.log("AUTH ERROR:", error.response?.data || error.message);

      setError(
        error.response?.data?.message ||
          error.response?.data?.errors?.email?.[0] ||
          "Login/Register failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded bg-white p-6 text-gray-900 shadow">
      <h2 className="mb-4 text-2xl font-semibold">
        {authMode === "login" ? "Login" : "Register"}
      </h2>

      {error && (
        <div className="mb-3 rounded bg-red-100 p-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleAuth} className="space-y-3">
        {authMode === "register" && (
          <input
            className="w-full rounded border border-gray-300 bg-white p-2 text-gray-900 placeholder:text-gray-500"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          className="w-full rounded border border-gray-300 bg-white p-2 text-gray-900 placeholder:text-gray-500"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="w-full rounded border border-gray-300 bg-white p-2 text-gray-900 placeholder:text-gray-500"
          placeholder="Password"
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:bg-gray-400"
        >
          {loading
            ? "Please wait..."
            : authMode === "login"
              ? "Login"
              : "Register"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setError("");
          setAuthMode(authMode === "login" ? "register" : "login");
        }}
        className="mt-4 text-sm text-blue-600"
      >
        {authMode === "login"
          ? "Need an account? Register"
          : "Already have an account? Login"}
      </button>
    </section>
  );
}