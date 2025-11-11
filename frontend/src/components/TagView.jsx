import React, { useState } from "react";

function cloneNode(node) {
  return JSON.parse(JSON.stringify(node));
}

export function TagView({ node, onChange }) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(node.name);

  const toggleCollapse = () => setCollapsed((c) => !c);

  const handleDataChange = (e) => {
    const next = cloneNode(node);
    next.data = e.target.value;
    onChange(next);
  };

  const handleAddChild = () => {
    const next = cloneNode(node);
    if (!next.children) {
      // convert leaf -> internal node
      next.children = [];
      delete next.data;
    }
    next.children.push({
      name: "New Child",
      data: "Data",
    });
    onChange(next);
  };

  const handleChildChange = (index, childNode) => {
    const next = cloneNode(node);
    next.children[index] = childNode;
    onChange(next);
  };

  const startEditName = () => {
    setTempName(node.name);
    setEditingName(true);
  };

  const commitName = () => {
    const trimmed = tempName.trim();
    if (!trimmed) {
      setTempName(node.name);
      setEditingName(false);
      return;
    }
    const next = cloneNode(node);
    next.name = trimmed;
    onChange(next);
    setEditingName(false);
  };

  const handleNameKey = (e) => {
    if (e.key === "Enter") {
      commitName();
    } else if (e.key === "Escape") {
      setEditingName(false);
      setTempName(node.name);
    }
  };

  return (
    <div className="tag-card">
      <div className="tag-header">
        <button
          type="button"
          className="tag-toggle-btn"
          onClick={toggleCollapse}
        >
          {collapsed ? ">" : "v"}
        </button>
        {editingName ? (
          <input
            className="tag-input"
            style={{ maxWidth: "220px" }}
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onKeyDown={handleNameKey}
            onBlur={commitName}
            autoFocus
          />
        ) : (
          <span className="tag-name" onClick={startEditName}>
            {node.name}
          </span>
        )}
      </div>

      {!collapsed && (
        <div className="tag-body">
          {node.data !== undefined && (
            <div style={{ marginBottom: "0.4rem" }}>
              <div className="muted" style={{ marginBottom: "0.15rem" }}>
                Data
              </div>
              <input
                className="tag-input"
                value={node.data}
                onChange={handleDataChange}
              />
            </div>
          )}

          {Array.isArray(node.children) && node.children.length > 0 && (
            <div className="tag-children">
              {node.children.map((child, idx) => (
                <TagView
                  key={idx}
                  node={child}
                  onChange={(updated) => handleChildChange(idx, updated)}
                />
              ))}
            </div>
          )}

          <div style={{ marginTop: "0.4rem" }}>
            <button
              type="button"
              className="btn btn-small btn-add"
              onClick={handleAddChild}
            >
              + Add Child
            </button>
          </div>
        </div>
      )}
    </div>
  );
}