import { useState } from "react";
import axios from "axios";
import { Link } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import "./AuthPages.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/auth`;


const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});
const RegisterPage = () => {
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const handleValidSubmit = (formData) => {
    setServerError("");
    setSuccessMessage("");

    return axios
      .post(`${API_URL}/register`, formData)
      .then(({ data }) => {
        setSuccessMessage(data.message ?? "Account created. You can now log in.");
      })
      .catch((requestError) => {
        setServerError(
          requestError.response?.data?.message ?? "Unable to create account."
        );
      });
  };

  const handleInvalidSubmit = () => {
    setServerError("");
    setSuccessMessage("");
  };

  return (
    <section
      className="auth-card auth-card--register"
      aria-labelledby="register-title"
    >
      <h1 className="auth-title" id="register-title">
        Create your workspace
      </h1>

      <form
        className="auth-form"
        noValidate
        onSubmit={handleSubmit(handleValidSubmit, handleInvalidSubmit)}
      >
        <label className="auth-label" htmlFor="register-name">
          Name
        </label>
        <input
          autoComplete="name"
          className="auth-input"
          id="register-name"
          aria-describedby={errors.name ? "register-name-error" : undefined}
          aria-invalid={Boolean(errors.name)}
          placeholder="Your name"
          type="text"
          {...register("name")}
        />
        {errors.name && (
          <span className="auth-field-error" id="register-name-error" role="alert">
            {errors.name.message}
          </span>
        )}

        <label className="auth-label" htmlFor="register-email">
          Email
        </label>
        <input
          autoComplete="email"
          className="auth-input"
          id="register-email"
          aria-describedby={errors.email ? "register-email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
          placeholder="name@college.edu"
          type="email"
          {...register("email")}
        />
        {errors.email && (
          <span className="auth-field-error" id="register-email-error" role="alert">
            {errors.email.message}
          </span>
        )}

        <label className="auth-label" htmlFor="register-password">
          Password
        </label>
        <input
          autoComplete="new-password"
          className="auth-input"
          id="register-password"
          aria-describedby={
            errors.password ? "register-password-error" : undefined
          }
          aria-invalid={Boolean(errors.password)}
          placeholder="At least 8 characters"
          type="password"
          {...register("password")}
        />
        {errors.password && (
          <span
            className="auth-field-error"
            id="register-password-error"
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

        {successMessage && (
          <p className="auth-success" role="status">
            {successMessage}
          </p>
        )}

        <button
          className="auth-submit"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Creating account..." : "Create workspace"}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
};

export default RegisterPage;
