"use client";

import { useState } from "react";
import { CAREER_ROLES, CAREERS_OPENINGS } from "@/data/careers";

export default function RoleList({ onSelectRole }) {
  const [filter, setFilter] = useState("All");

  const items =
    filter === "All"
      ? CAREER_ROLES
      : CAREER_ROLES.filter((r) => r.type === filter);

  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter open roles">
        {CAREERS_OPENINGS.filters.map((btn) => (
          <button
            key={btn.value}
            type="button"
            className="filter-btn"
            data-filter={btn.value}
            aria-pressed={filter === btn.value ? "true" : "false"}
            onClick={() => setFilter(btn.value)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="role-list" id="role-list">
        {items.map((role) => (
          <article key={role.id} className="role-card" data-type={role.type}>
            <div className="role-head">
              <div>
                <div className="role-meta">
                  <span className="tag tag-hot">{role.type}</span>
                  <span className="tag">{role.department}</span>
                  <span className="tag">{role.location}</span>
                </div>
                <h3>{role.title}</h3>
              </div>
              <button
                type="button"
                className="btn apply-role-btn"
                data-role-title={role.title}
                onClick={() => {
                  if (onSelectRole) {
                    onSelectRole(role.title);
                  } else {
                    window.dispatchEvent(
                      new CustomEvent("vevuild:select-role", {
                        detail: role.title,
                      })
                    );
                  }
                }}
              >
                Apply for Role
              </button>
            </div>
            <p className="role-desc">{role.summary}</p>
            <div className="role-cols">
              <div>
                <h4>Responsibilities</h4>
                <ul>
                  {role.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Requirements</h4>
                <ul>
                  {role.requirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
