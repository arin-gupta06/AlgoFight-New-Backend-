import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGraduationCap,
  faBuildingColumns,
  faLaptop,
  faMagnifyingGlass,
  faRotate,
  faCalendarDays,
  faClock
} from "@fortawesome/free-solid-svg-icons";

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatRelativeTime(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  const remMin = diffMin % 60;
  if (diffHr < 24) return remMin > 0 ? `${diffHr}h ${remMin}m ago` : `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears}y ago`;
}

export default function UsersTab({
  metrics,
  users = [],
  usersTotal = 0,
  search = "",
  setSearch,
  userFilter = { dateField: "createdAt", range: "all", startDate: "", endDate: "" },
  setUserFilter,
  handleSearch,
  fetchUsers,
}) {
  const handleDateFieldChange = (field) => {
    const next = { ...userFilter, dateField: field };
    setUserFilter?.(next);
    if (next.range !== "custom" || next.startDate || next.endDate) {
      fetchUsers?.(search, next);
    }
  };

  const handleRangeChange = (range) => {
    const next = { ...userFilter, range };
    setUserFilter?.(next);
    if (range !== "custom") {
      fetchUsers?.(search, next);
    }
  };

  const handleCustomDateChange = (key, val) => {
    setUserFilter?.({ ...userFilter, [key]: val });
  };

  const applyCustomRange = () => {
    fetchUsers?.(search, userFilter);
  };
  return (
    <div className="page-view-stack">
      {/* 1. User Identity & Ratio Breakdown */}
      <div className="admin-section">
        <div className="telemetry-card glass-panel">
          <div className="card-header">
            <div>
              <h3>Combatant Identity & Community Distribution</h3>
              <span className="telemetry-subtext">
                Registered profiles categorized by institution, faculty clearance, and independent coders
              </span>
            </div>
            <span className="telemetry-tag tag-cyan">
              TOTAL: {metrics?.users?.total || users.length || 0} COMBATANTS
            </span>
          </div>
          <div className="user-ratio-grid">
            <div className="ratio-box glass-panel">
              <span className="role-icon icon-cyan">
                <FontAwesomeIcon icon={faGraduationCap} />
              </span>
              <span className="role-count">{metrics?.users?.students || 0}</span>
              <span className="role-label">College Students</span>
            </div>
            <div className="ratio-box glass-panel">
              <span className="role-icon icon-purple">
                <FontAwesomeIcon icon={faBuildingColumns} />
              </span>
              <span className="role-count">{metrics?.users?.faculty || 0}</span>
              <span className="role-label">Faculty / Instructors</span>
            </div>
            <div className="ratio-box glass-panel">
              <span className="role-icon icon-green">
                <FontAwesomeIcon icon={faLaptop} />
              </span>
              <span className="role-count">{metrics?.users?.independent || 0}</span>
              <span className="role-label">Independent Coders</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Student Sub-Batches & Institutions */}
      <div className="admin-section">
        <div className="section-head-bar">
          <div>
            <h3 className="section-title">
              <FontAwesomeIcon icon={faBuildingColumns} className="section-icon" />
              Top Registered Institutions & Sub-Batches
            </h3>
            <p className="section-subtitle">
              Cohort breakdown and student enrollment statistics per verified academic organization.
            </p>
          </div>
        </div>
        <div className="institutions-grid">
          {metrics?.subBatches?.length > 0 ? (
            metrics.subBatches.map((inst, i) => (
              <div key={i} className="institution-card glass-panel">
                <div className="inst-badge">BATCH GROUP #{i + 1}</div>
                <div className="inst-name">{inst.institution || "Independent Affiliation"}</div>
                <div className="inst-count">
                  <span>{inst.count}</span> Enrolled Students
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-notice glass-panel">
              <FontAwesomeIcon icon={faBuildingColumns} className="no-data-icon" />
              <span>No institution batches registered yet.</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. User Registry Directory & Table */}
      <div className="admin-section">
        <div className="registry-header-bar">
          <div>
            <h3 className="section-title">Combatant Directory & Authentication Registry</h3>
            <p className="section-subtitle">
              Inspect user metadata, security roles, primary emails, and battle Elo rating records.
            </p>
          </div>
          <div className="registry-actions">
            <form onSubmit={handleSearch} className="registry-search-form">
              <div className="search-input-wrap">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search username, code, or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="registry-search-input"
                />
              </div>
              <button type="submit" className="search-submit-btn">
                Search
              </button>
            </form>
            <button
              type="button"
              className="refresh-btn"
              onClick={() => fetchUsers(search, userFilter)}
              title="Refresh users list"
            >
              <FontAwesomeIcon icon={faRotate} />
            </button>
          </div>
        </div>

        {/* Date & Activity Filter Bar */}
        <div className="rewards-timeframe-bar user-activity-filter-bar">
          <div className="user-filter-left">
            <span className="timeframe-group-title">
              <FontAwesomeIcon icon={faCalendarDays} />
              Filter By
            </span>
            <select
              className="user-date-field-select"
              value={userFilter.dateField}
              onChange={(e) => handleDateFieldChange(e.target.value)}
            >
              <option value="createdAt">Registered Date</option>
              <option value="lastLoginAt">Last Login</option>
              <option value="lastSeenAt">Last Seen</option>
            </select>
            <div className="timeframe-pills-row">
              {[
                { id: "all", label: "All Time" },
                { id: "24h", label: "Last 24 Hours" },
                { id: "7d", label: "Last 7 Days" },
                { id: "30d", label: "Last Month" },
                { id: "custom", label: "Custom Date" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`timeframe-pill-btn ${userFilter.range === opt.id ? "is-active" : ""}`}
                  onClick={() => handleRangeChange(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="user-filter-right">
            {userFilter.range === "custom" && (
              <div className="custom-range-inputs">
                <input
                  type="date"
                  className="user-date-input"
                  value={userFilter.startDate}
                  onChange={(e) => handleCustomDateChange("startDate", e.target.value)}
                  aria-label="Start date"
                />
                <span className="date-range-sep">to</span>
                <input
                  type="date"
                  className="user-date-input"
                  value={userFilter.endDate}
                  onChange={(e) => handleCustomDateChange("endDate", e.target.value)}
                  aria-label="End date"
                />
                <button
                  type="button"
                  className="search-submit-btn"
                  onClick={applyCustomRange}
                >
                  Apply
                </button>
              </div>
            )}
            <span className="telemetry-tag tag-cyan">
              SHOWING {users.length} OF {usersTotal || users.length}
            </span>
          </div>
        </div>

        <div className="registry-table-wrapper glass-panel">
          <table className="registry-table">
            <thead>
              <tr>
                <th>Platform Code</th>
                <th>Username</th>
                <th>Role</th>
                <th>Institution</th>
                <th>Primary Email</th>
                <th>Elo Rating</th>
                <th>Record (W/L)</th>
                <th>Registered</th>
                <th>Last Login</th>
                <th>Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={10} className="no-data-cell">
                    No users found matching query.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <span className="code-chip">
                        {u.platformCode
                          ? (u.userType === "FACULTY" && u.platformCode.startsWith("AF-USR")
                              ? u.platformCode.replace(/^AF-USR/, "AF-FAC")
                              : u.platformCode)
                          : (u.userType === "FACULTY"
                              ? `AF-FAC-${String(u.id).slice(0, 5)}`
                              : u.userType === "STUDENT"
                              ? `AF-STU-${String(u.id).slice(0, 5)}`
                              : `AF-USR-${String(u.id).slice(0, 5)}`)}
                      </span>
                    </td>
                    <td className="user-cell">
                      <strong>{u.username}</strong>
                    </td>
                    <td>
                      <span className={`role-badge ${String(u.userType || "individual").toLowerCase()}`}>
                        {u.userType || "INDIVIDUAL"}
                      </span>
                    </td>
                    <td>{u.institutionName || "—"}</td>
                    <td className="email-cell">{u.primaryEmail || u.email}</td>
                    <td className="rating-cell">{u.rating ?? 1200}</td>
                    <td className="record-cell">
                      <span className="win-count">{u.wins ?? 0}W</span> -{" "}
                      <span className="loss-count">{u.losses ?? 0}L</span>
                    </td>
                    <td className="timestamp-cell">
                      <div className="ts-primary">{formatDateTime(u.createdAt)}</div>
                      {formatRelativeTime(u.createdAt) && (
                        <div className="ts-relative">{formatRelativeTime(u.createdAt)}</div>
                      )}
                    </td>
                    <td className="timestamp-cell">
                      <div className="ts-primary">{formatDateTime(u.lastLoginAt)}</div>
                      {formatRelativeTime(u.lastLoginAt) && (
                        <div className="ts-relative">{formatRelativeTime(u.lastLoginAt)}</div>
                      )}
                    </td>
                    <td className="timestamp-cell">
                      {u.isOnline ? (
                        <span className="online-status-pill">
                          <span className="online-dot" />
                          Online now
                        </span>
                      ) : u.lastSeenAt ? (
                        <>
                          <div className="ts-primary ts-seen-rel">
                            <FontAwesomeIcon icon={faClock} className="ts-clock-icon" />
                            {formatRelativeTime(u.lastSeenAt)}
                          </div>
                          <div className="ts-relative">{formatDateTime(u.lastSeenAt)}</div>
                        </>
                      ) : (
                        <span className="ts-primary">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
