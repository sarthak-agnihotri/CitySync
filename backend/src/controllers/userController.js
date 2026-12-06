
/**
 * User Controller
 *
 * Handles user administration and department staffing: assigning users to active
 * departments, listing all users, querying officers per department, and creating
 * officer or department head accounts (including the single central head).
 */
const User = require("../models/User");
const Department = require("../models/Department");
const bcrypt = require("bcryptjs");

// Assigns an active department to an existing user account.
const assignDepartment = async (req, res) => {
  try {
    const { departmentId } = req.body;
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Allow City Admin to remove a user's department assignment.
    if (departmentId === null || departmentId === "") {
      user.department = null;
      await user.save();

      return res.status(200).json({
        message: "Department assignment removed successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          department: null
        }
      });
    }

    if (!departmentId) {
      return res.status(400).json({
        message: "Department ID is required"
      });
    }

    const department = await Department.findOne({
      _id: departmentId,
      isActive: true
    });

    if (!department) {
      return res.status(404).json({
        message: "Active department not found"
      });
    }

    user.department = department._id;
    await user.save();

    res.status(200).json({
      message: "Department assigned successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        department: {
          id: department._id,
          name: department.name,
          code: department.code
        }
      }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid user ID or department ID"
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Lists all users (excluding sensitive fields like password) sorted newest first.
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role department createdAt")
      .populate("department", "name code")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message
    });
  }
};


// Returns all officers assigned to a specific department, enforcing department-head RBAC.
const getDepartmentOfficers = async (req, res) => {
  try {
    const { departmentId } = req.params;

    // RBAC: Assigned Department Heads can access only their own department.
    // Central Department Heads (department === null) and City Admins can view any department.
    if (
      req.user.role === "department_head" &&
      req.user.department &&
      req.user.department.toString() !== departmentId
    ) {
      return res.status(403).json({
        message: "You cannot view officers of another department"
      });
    }

    const officers = await User.find({
      role: "officer",
      department: departmentId
    })
      .select("name email role department")
      .populate("department", "name code")
      .sort({ name: 1 });

    return res.json({
      count: officers.length,
      officers
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid department ID"
      });
    }

    return res.status(500).json({
      message: "Failed to fetch department officers"
    });
  }
};


// Creates a new officer account bound to an active department.
const createOfficer = async (req, res) => {
  try {
    const { name, email, password, departmentId } = req.body;

    // Validate required fields
    if (!name || !email || !password || !departmentId) {
      return res.status(400).json({
        message: "Name, email, password and department are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Verify that department exists and is active
    const department = await Department.findOne({
      _id: departmentId,
      isActive: true
    });

    if (!department) {
      return res.status(404).json({
        message: "Active department not found"
      });
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create officer
    const officer = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "officer",
      department: department._id
    });

    res.status(201).json({
      message: "Officer account created successfully",
      officer: {
        id: officer._id,
        name: officer.name,
        email: officer.email,
        role: officer.role,
        department: {
          id: department._id,
          name: department.name,
          code: department.code
        }
      }
    });

  } catch (error) {
    // Handle race-condition duplicate key error on unique email index
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid department ID"
      });
    }

    console.error("Create officer error:", error.message);

    res.status(500).json({
      message: "Failed to create officer"
    });
  }
};

// Creates either a department-specific head or the single central department head (department: null).
const createDepartmentHead = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Validate department if provided; otherwise enforce singleton central head rule
    if (department) {
      const departmentExists = await Department.findById(department);

      if (!departmentExists) {
        return res.status(404).json({
          message: "Department not found"
        });
      }
    } else {
      // Only one central department head (department === null) is allowed city-wide
      const existingHead = await User.findOne({
        role: "department_head",
        department: null
      });

      if (existingHead) {
        return res.status(409).json({
          message: "A central department head already exists"
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const departmentHead = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "department_head",
      department: department || null
    });

    return res.status(201).json({
      message: department
        ? "Department head created successfully"
        : "Central department head created successfully",
      departmentHead: {
        id: departmentHead._id,
        name: departmentHead.name,
        email: departmentHead.email,
        role: departmentHead.role,
        department: departmentHead.department
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    console.error("Create department head error:", error.message);

    return res.status(500).json({
      message: "Failed to create department head"
    });
  }
};


// Updates an existing user's name and email.
const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email } = req.body;

    if (!name || !name.trim() || !email || !email.trim()) {
      return res.status(400).json({
        message: "Name and email are required"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Check whether another account already uses this email.
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered to another user"
      });
    }

    user.name = name.trim();
    user.email = normalizedEmail;

    await user.save();

    return res.status(200).json({
      message: "User updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    return res.status(500).json({
      message: "Failed to update user"
    });
  }
};

module.exports = {
  assignDepartment,
  getUsers,
  getDepartmentOfficers,
  createOfficer,
  createDepartmentHead,
  updateUser
};