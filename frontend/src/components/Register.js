import React, { useState } from "react";
import api from "../api/api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  const validate = (fieldValues = form) => {
    let temp = { ...errors };

    if ("name" in fieldValues)
      temp.name = fieldValues.name ? "" : "Name is required";

    if ("email" in fieldValues) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      temp.email = fieldValues.email
        ? emailRegex.test(fieldValues.email)
          ? ""
          : "Invalid email format"
        : "Email is required";
    }

    if ("password" in fieldValues) {
      const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
      temp.password = fieldValues.password
        ? passwordRegex.test(fieldValues.password)
          ? ""
          : "Password must be at least 8 characters, include 1 number & 1 special character"
        : "Password is required";
    }

    setErrors({ ...temp });

    // Return true if no errors
    return Object.values(temp).every((x) => x === "");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    validate({ [name]: value }); // validate as user types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      try {
        const res = await api.post("/auth/register", form);
        setMessage(res.data.message);
      } catch (err) {
        setMessage(err.response?.data?.message || "Error");
      }
    } else {
      setMessage("Please fix validation errors");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "auto" }}>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <p style={{ color: "red" }}>{errors.name}</p>}
        </div>

        <div>
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p style={{ color: "red" }}>{errors.email}</p>}
        </div>

        <div>
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && <p style={{ color: "red" }}>{errors.password}</p>}
        </div>

        <button type="submit">Register</button>
      </form>
      {message && <p style={{ color: message.includes("success") ? "green" : "red" }}>{message}</p>}
    </div>
  );
}
