
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const User = require("./models/User");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        service: "User Profile API"
    });
});

app.get("/ready", (req, res) => {
    const ready = mongoose.connection.readyState === 1;

    res.status(ready ? 200 : 503).json({
        database: ready ? "connected" : "disconnected"
    });
});

// Get all users
app.get("/api/users", async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: "Unable to fetch users" });
    }
});

// Create user
app.post("/api/users", async (req, res) => {
    try {
        const { name, email, jobTitle, location } = req.body;

        const user = await User.create({
            name, email, jobTitle, location
        });

        res.status(201).json(user);
    } catch (error) {
        res.status(400).json({ error: "Unable to create user" });
    }
});

// Update user
app.put("/api/users/:id", async (req, res) => {
    try {
        const { name, email, jobTitle, location } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, jobTitle, location },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        res.json(user);
    } catch (error) {
        res.status(400).json({ error: "Unable to update user" });
    }
});

// Delete user
app.delete("/api/users/:id", async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(400).json({ error: "Unable to delete user" });
    }
});

module.exports = app;
