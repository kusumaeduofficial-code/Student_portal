import React, { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [form, setForm] = useState({ email: "", password: "", role: "student" });
    const [message, setMessage] = useState("");
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const validate = (fieldValues = form) => {
        let temp = { ...errors };
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        temp.email = form.email
            ? emailRegex.test(form.email)
                ? ""
                : "Invalid email format"
            : "Email is required";

        temp.password = form.password ? "" : "Password is required";

        setErrors({ ...temp });
        return Object.values(temp).every((x) => x === "");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        validate({ [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post("/auth/login", form);
            const { access_token, role } = res.data;

            // Save token
            localStorage.setItem("token", access_token);
            api.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;

            // Redirect based on role
            if (role === "admin") navigate("/admin-dashboard");
            else navigate("/profile"); // student
        } catch (err) {
            setMessage(err.response?.data?.message || "Login failed");
        }
    };

    return (
        <div style={{ maxWidth: "400px", margin: "auto" }}>
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        name="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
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
                        required
                    />
                    {errors.password && <p style={{ color: "red" }}>{errors.password}</p>}
                </div>

                <div style={{ margin: "8px 0" }}>
                    <label>
                        <input
                            type="radio"
                            name="role"
                            value="student"
                            checked={form.role === "student"}
                            onChange={handleChange}
                        />
                        Student
                    </label>
                    <label style={{ marginLeft: "16px" }}>
                        <input
                            type="radio"
                            name="role"
                            value="admin"
                            checked={form.role === "admin"}
                            onChange={handleChange}
                        />
                        Admin
                    </label>
                </div>

                <button type="submit">Login</button>
            </form>

            {message && <p style={{ color: message.includes("failed") ? "red" : "green" }}>{message}</p>}
        </div>
    );
}
