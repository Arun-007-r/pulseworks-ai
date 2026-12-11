import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import "./AuthPages.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/auth`;

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const LoginPage = () => {
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const handleValidSubmit = (formData) => {
    setServerError("");

    return axios
      .post(`${API_URL}/login`, formData)
      .then(({ data }) => {
        if (!data.token || !data.user) {
          setServerError("The server returned incomplete login information.");
          return;
        }

        localStorage.setItem("authToken", data.token);
        localStorage.setItem("authUser", JSON.stringify(data.user));
        navigate("/tasks", { replace: true });
      })
      .catch((requestError) => {
        setServerError(
          requestError.response?.data?.message ?? "Unable to log in."
        );
      });
  };

  const handleInvalidSubmit = () => {
    setServerError("");
  };

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <h1 className="auth-title" id="login-title">
        PulseWorks AI
      </h1>

      <form
        className="auth-form"
        noValidate
        onSubmit={handleSubmit(handleValidSubmit, handleInvalidSubmit)}
      >
        <label className="auth-label" htmlFor="login-email">
          Email
        </label>
        <input
          autoComplete="email"
          className="auth-input"
          id="login-email"
          aria-describedby={errors.email ? "login-email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
          placeholder="name@college.edu"
          type="email"
          {...register("email")}
        />
        {errors.email && (
          <span className="auth-field-error" id="login-email-error" role="alert">
            {errors.email.message}
          </span>
        )}

        <label className="auth-label" htmlFor="login-password">
          Password
        </label>
        <input
          autoComplete="current-password"
          className="auth-input"
          id="login-password"
          aria-describedby={
            errors.password ? "login-password-error" : undefined
          }
          aria-invalid={Boolean(errors.password)}
          placeholder="••••••••"
          type="password"
          {...register("password")}
        />
        {errors.password && (
          <span
            className="auth-field-error"
            id="login-password-error"
            role="alert"
          >
            {errors.password.message}
          </span>
        )}

        {serverError && (
          <p className="auth-message" role="alert">
            {serverError}
          </p>
        )}

        <button className="auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="auth-footer">
        New here? <Link to="/register">Create a workspace</Link>
      </p>
    </section>
  );
};

export default LoginPage;
