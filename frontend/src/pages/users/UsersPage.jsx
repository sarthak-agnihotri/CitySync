import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Search,
  Building2,
  Shield,
  UserCheck
} from "lucide-react";
import { UsersAPI, DepartmentsAPI } from "../../api";
import { useToast } from "../../context/ToastContext";
import { Modal } from "../../components/common/Modal";
import { StatusPill } from "../../components/common/StatusPill";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { EmptyState } from "../../components/common/EmptyState";

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const { showToast } = useToast();

  // Assignment Modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedDeptId, setSelectedDeptId] = useState("");
  // Edit User Modal
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: ""
  });
  const [assigning, setAssigning] = useState(false);
  // Create Department Head Modal
  const [createHeadOpen, setCreateHeadOpen] = useState(false);
  const [creatingHead, setCreatingHead] = useState(false);

  const [headForm, setHeadForm] = useState({
    name: "",
    email: "",
    password: "",
    department: ""
  });

  const [createOfficerOpen, setCreateOfficerOpen] = useState(false);
  const [creatingOfficer, setCreatingOfficer] = useState(false);

  const [officerForm, setOfficerForm] = useState({
    name: "",
    email: "",
    password: "",
    department: ""
  });

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent && !hasLoadedOnce) {
      setLoading(true);
    }
    try {
      const [userData, deptData] = await Promise.all([
        UsersAPI.list(),
        DepartmentsAPI.list()
      ]);
      setUsers(userData.users || []);
      setDepartments(deptData.departments || []);
      setHasLoadedOnce(true);
    } catch (err) {
      showToast(err.message || "Failed to load users and departments", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast, hasLoadedOnce]);

  useEffect(() => {
    loadData(hasLoadedOnce);
    const handleRefresh = () => loadData(false);
    window.addEventListener("citysync:refresh-data", handleRefresh);
    return () => window.removeEventListener("citysync:refresh-data", handleRefresh);
  }, [loadData, hasLoadedOnce]);

  const openEditModal = (user) => {
    setEditingUser(user);
    setEditForm({
      name: user.name || "",
      email: user.email || ""
    });
    setEditUserOpen(true);
  };
  const handleEditUserSubmit = async (e) => {
    e.preventDefault();

    if (!editForm.name.trim() || !editForm.email.trim()) {
      showToast("Name and email are required", "error");
      return;
    }

   setSavingEdit(true);

    try {
      await UsersAPI.updateUser(editingUser._id, {
        name: editForm.name.trim(),
        email: editForm.email.trim()
      });

      showToast("User updated successfully", "success");
      setEditUserOpen(false);
      setEditingUser(null);
      setEditForm({ name: "", email: "" });

      await loadData();
    } catch (err) {
      showToast(err.message || "Failed to update user", "error");
    } finally {
      setSavingEdit(false);
    }
  };
  const openAssignModal = (user) => {
    setSelectedUser(user);
    const currDeptId =
      user.department && typeof user.department === "object"
        ? user.department._id
        : user.department || "";
    setSelectedDeptId(currDeptId);
    setAssignOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    setAssigning(true);
    try {
      await UsersAPI.assignDepartment(selectedUser._id, selectedDeptId||null);
      showToast(
        `Department updated for officer ${selectedUser.name}`,
        "success"
      );
      setAssignOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message || "Department assignment failed", "error");
    } finally {
      setAssigning(false);
    }
  };

  const handleCreateHeadSubmit = async (e) => {
    e.preventDefault();

    if (
      !headForm.name.trim() ||
      !headForm.email.trim() ||
      !headForm.password ||
      !headForm.department
    ) {
      showToast("Please fill in all fields", "error");
      return;
    }

    if (headForm.password.length < 8) {
      showToast("Password must be at least 8 characters", "error");
      return;
    }

    setCreatingHead(true);

    try {
      await UsersAPI.createDepartmentHead({
        name: headForm.name.trim(),
        email: headForm.email.trim(),
        password: headForm.password,
        department: headForm.department
      });

      showToast("Department Head created successfully", "success");

      setCreateHeadOpen(false);
      setHeadForm({
        name: "",
        email: "",
        password: "",
        department: ""
      });

      await loadData();
    } catch (err) {
      showToast(err.message || "Failed to create Department Head", "error");
    } finally {
      setCreatingHead(false);
    }
  };


  const handleCreateOfficerSubmit = async (e) => {
    e.preventDefault();

    if (
      !officerForm.name.trim() ||
      !officerForm.email.trim() ||
      !officerForm.password ||
      !officerForm.department
    ) {
      showToast("Please fill in all fields", "error");
      return;
    }

    if (officerForm.password.length < 8) {
      showToast("Password must be at least 8 characters", "error");
      return;
    }

    setCreatingOfficer(true);

    try {
      await UsersAPI.createOfficer({
        name: officerForm.name.trim(),
        email: officerForm.email.trim(),
        password: officerForm.password,
        departmentId: officerForm.department
      });

      showToast("Officer created successfully", "success");

      setCreateOfficerOpen(false);
      setOfficerForm({
        name: "",
        email: "",
        password: "",
        department: ""
      });

      await loadData();
    } catch (err) {
      showToast(err.message || "Failed to create Officer", "error");
    } finally {
      setCreatingOfficer(false);
    }
  };


  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    const matchesSearch =
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.department?.name && u.department.name.toLowerCase().includes(q));

    const matchesRole = roleFilter ? u.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="page users-page">
      <div className="page-header-row">
        <div>
          <h3 className="section-title">City Officers & User Directory</h3>
          <p className="section-hint">
            Manage authenticated municipal officers and department affiliations
          </p>
        </div>


        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            className="btn btn-primary"
            onClick={() => setCreateHeadOpen(true)}
          >
            <UserCheck size={15} />
            Create Department Head
          </button>

          <button
            className="btn btn-primary"
            onClick={() => setCreateOfficerOpen(true)}
          >
            <Users size={15} />
            Create Officer
          </button>
        </div>

      </div>

      <div className="page-actions">
        <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
          <Search
            size={16}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
              pointerEvents: "none"
            }}
          />
          <input
            type="text"
            className="search-input"
            style={{ paddingLeft: 36, width: "100%" }}
            placeholder="Search by name, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select-input"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Municipal Roles</option>
          <option value="city_admin">City Admin</option>
          <option value="department_head">Department Head</option>
          <option value="officer">Field Officer</option>
        </select>

        <span className="results-count">
          Showing <strong>{filteredUsers.length}</strong> of {users.length} officers
        </span>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading user records and departments..." />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match your criteria"
          message="Try adjusting your search query or role filter."
        />
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Officer</th>
                <th>Role</th>
                <th>Assigned Department</th>
                <th>Registered On</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const deptName =
                  u.department && typeof u.department === "object"
                    ? u.department.name
                    : u.department
                      ? "Assigned"
                      : "Unassigned";

                const deptCode =
                  u.department && typeof u.department === "object" ? u.department.code : null;

                return (
                  <tr key={u._id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar-cell">
                          {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                        </div>
                        <div className="user-cell-meta">
                          <span className="user-cell-name">{u.name}</span>
                          <span className="user-cell-email">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <StatusPill status={u.role} type="role" />
                    </td>
                    <td>
                      {deptCode ? (
                        <div className="dept-tag-cell">
                          <span className="tag-code">{deptCode}</span>
                          <span className="tag-name">{deptName}</span>
                        </div>
                      ) : (
                        <span className="unassigned-text">Unassigned</span>
                      )}
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="text-right">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openEditModal(u)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openAssignModal(u)}
                      >
                        <Building2 size={13} />
                        <span>Assign Dept</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Assign Department Modal */}
      <Modal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={`Manage Department — ${selectedUser?.name}`}
        size="sm"
      >
        <form onSubmit={handleAssignSubmit} className="modal-body">
          <div className="form-group">
            <label>Select Municipal Department</label>
            <select
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
            >
              <option value="">Choose department...</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <p className="confirm-hint">
            Assign a department to this user or remove their current
            department assignment.
          </p>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setAssignOpen(false)}
            >
              Cancel
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              disabled={assigning || !selectedUser?.department}
              onClick={async () => {
                setSelectedDeptId("");
                setAssigning(true);

                try {
                  await UsersAPI.assignDepartment(selectedUser._id, null);

                  showToast(
                    `Department removed for ${selectedUser.name}`,
                    "success"
                  );

                  setAssignOpen(false);
                  await loadData();
                } catch (err) {
                  showToast(
                    err.message || "Failed to remove department",
                    "error"
                  );
                } finally {
                  setAssigning(false);
                }
              }}
            >
              Remove Department
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={assigning || !selectedDeptId}
            >
              {assigning ? "Updating..." : "Update Department"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Department Head Modal */}
      <Modal
        isOpen={createHeadOpen}
        onClose={() => setCreateHeadOpen(false)}
        title="Create Department Head"
        size="md"
      >
        <form onSubmit={handleCreateHeadSubmit} className="modal-body">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              required
              value={headForm.name}
              onChange={(e) =>
                setHeadForm({ ...headForm, name: e.target.value })
              }
              placeholder="Enter full name"
            />
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              required
              value={headForm.email}
              onChange={(e) =>
                setHeadForm({ ...headForm, email: e.target.value })
              }
              placeholder="Enter email address"
            />
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={headForm.password}
              onChange={(e) =>
                setHeadForm({ ...headForm, password: e.target.value })
              }
              placeholder="Minimum 8 characters"
            />
          </div>

          <div className="form-group">
            <label>Assigned Department *</label>
            <select
              required
              value={headForm.department}
              onChange={(e) =>
                setHeadForm({ ...headForm, department: e.target.value })
              }
            >
              <option value="">Choose department...</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <p className="confirm-hint">
            This account will have Department Head permissions for the selected department.
          </p>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setCreateHeadOpen(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={creatingHead}
            >
              {creatingHead ? "Creating..." : "Create Department Head"}
            </button>
          </div>
        </form>
      </Modal>


      {/* Create Officer Modal */}
      <Modal
        isOpen={createOfficerOpen}
        onClose={() => setCreateOfficerOpen(false)}
        title="Create Field Officer"
        size="md"
      >
        <form onSubmit={handleCreateOfficerSubmit} className="modal-body">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              required
              value={officerForm.name}
              onChange={(e) =>
                setOfficerForm({ ...officerForm, name: e.target.value })
              }
              placeholder="Enter full name"
            />
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              required
              value={officerForm.email}
              onChange={(e) =>
                setOfficerForm({ ...officerForm, email: e.target.value })
              }
              placeholder="Enter email address"
            />
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={officerForm.password}
              onChange={(e) =>
                setOfficerForm({ ...officerForm, password: e.target.value })
              }
              placeholder="Minimum 8 characters"
            />
          </div>

          <div className="form-group">
            <label>Assigned Department *</label>
            <select
              required
              value={officerForm.department}
              onChange={(e) =>
                setOfficerForm({ ...officerForm, department: e.target.value })
              }
            >
              <option value="">Choose department...</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <p className="confirm-hint">
            This account will have Field Officer permissions for the selected department.
          </p>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setCreateOfficerOpen(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={creatingOfficer}
            >
              {creatingOfficer ? "Creating..." : "Create Officer"}
            </button>
          </div>
        </form>
      </Modal>
      {/* Edit User Modal */}
      <Modal
        isOpen={editUserOpen}
        onClose={() => setEditUserOpen(false)}
        title="Edit User Details"
        size="md"
      >
        <form onSubmit={handleEditUserSubmit} className="modal-body">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm({ ...editForm, name: e.target.value })
              }
              placeholder="Enter full name"
            />
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              required
              value={editForm.email}
              onChange={(e) =>
                setEditForm({ ...editForm, email: e.target.value })
              }
              placeholder="Enter email address"
            />
          </div>

          <p className="confirm-hint">
            Only the user's name and email will be updated. Their role and department will remain unchanged.
          </p>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setEditUserOpen(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingEdit}
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
