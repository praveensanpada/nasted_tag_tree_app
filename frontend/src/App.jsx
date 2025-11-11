import React, { useEffect, useState } from "react";
import { TagView } from "./components/TagView.jsx";
import { fetchTrees, createTree, updateTree } from "./api.js";

// ✅ Default: only ONE root node, no children.
// You can add multi-level hierarchy from the UI using "Add Child".
const SAMPLE_TREE = {
  name: "root",
  data: "Root data", // you can change or clear this in the UI
};

// Recursively clean node: keep only name, non-empty data, and children
function cleanNode(node) {
  const result = { name: node.name };
  if (node.data !== undefined && node.data !== null && node.data.trim() !== "") {
    result.data = node.data;
  }
  if (Array.isArray(node.children) && node.children.length > 0) {
    result.children = node.children.map((child) => cleanNode(child));
  }
  return result;
}

// ✅ Validate tree before saving
// Rule: every LEAF (no children) must have non-empty data.
function validateTree(node) {
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;

  if (!hasChildren) {
    // Leaf node → data must be non-empty string
    if (!node.data || node.data.trim() === "") {
      return {
        valid: false,
        message: `Leaf node "${node.name}" must have non-empty Data.`,
      };
    }
  }

  if (hasChildren) {
    for (const child of node.children) {
      const res = validateTree(child);
      if (!res.valid) return res;
    }
  }

  return { valid: true, message: "" };
}

export default function App() {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [exportText, setExportText] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchTrees();
        if (Array.isArray(data) && data.length > 0) {
          setTrees(
            data.map((t) => ({
              id: t.id,
              name: t.name,
              tree: t.tree,
            }))
          );
        } else {
          // DB empty → start with ONLY root node
          setTrees([
            {
              id: null,
              name: "Root Tree",
              tree: SAMPLE_TREE,
            },
          ]);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load trees from backend. Using local sample tree.");
        // Fallback: also use ONLY root node
        setTrees([
          {
            id: null,
            name: "Root Tree (offline)",
            tree: SAMPLE_TREE,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleTreeChange = (index, newTree) => {
    setTrees((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], tree: newTree };
      return next;
    });
  };

  const handleTreeNameChange = (index, newName) => {
    setTrees((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], name: newName };
      return next;
    });
  };

  const handleExport = async (index) => {
    const current = trees[index];

    // reset messages
    setError("");
    setSuccess("");

    // 1️⃣ Validate tree first → no empty data for leaf nodes
    const validation = validateTree(current.tree);
    if (!validation.valid) {
      setError(validation.message || "Data cannot be empty for leaf nodes.");
      return;
    }

    // 2️⃣ Prepare cleaned payload
    const cleanedTree = cleanNode(current.tree);
    const payload = {
      name: current.name || "Tree",
      tree: cleanedTree,
    };

    // show JSON in UI
    setExportText(JSON.stringify(payload, null, 2));

    try {
      let saved;
      if (current.id == null) {
        saved = await createTree(payload);
      } else {
        saved = await updateTree(current.id, payload);
      }

      setTrees((prev) => {
        const next = [...prev];
        next[index] = {
          id: saved.id,
          name: saved.name,
          tree: saved.tree,
        };
        return next;
      });

      // ✅ show success alert
      setSuccess("Tree saved successfully!");
      // optional browser popup:
      // window.alert("Tree saved successfully!");
    } catch (err) {
      console.error(err);
      setError("Failed to save tree to backend.");
      setSuccess("");
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h2 style={{ margin: 0 }}>Nested Tag Tree</h2>
          <div className="muted">
            React + FastAPI + MySQL • Auto table creation
          </div>
        </div>
        <div className="badge">
          <span>DB:</span>
          <strong>MySQL</strong>
        </div>
      </header>

      {loading && <div className="muted">Loading trees…</div>}

      {error && (
        <div
          style={{
            padding: "0.5rem 0.6rem",
            background: "#fee2e2",
            color: "#b91c1c",
            borderRadius: "0.375rem",
            fontSize: "0.8rem",
            marginBottom: "0.5rem",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            padding: "0.5rem 0.6rem",
            background: "#dcfce7",
            color: "#166534",
            borderRadius: "0.375rem",
            fontSize: "0.8rem",
            marginBottom: "0.75rem",
            border: "1px solid #16a34a",
          }}
        >
          {success}
        </div>
      )}

      {trees.map((t, idx) => (
        <div key={idx} className="tree-container">
          <div className="tree-header-row">
            <input
              className="tree-name-input"
              value={t.name}
              onChange={(e) => handleTreeNameChange(idx, e.target.value)}
              placeholder="Tree name"
            />
            <button
              type="button"
              className="btn btn-export"
              onClick={() => handleExport(idx)}
            >
              Export &amp; Save
            </button>
          </div>
          <TagView
            node={t.tree}
            onChange={(newNode) => handleTreeChange(idx, newNode)}
          />
        </div>
      ))}

      {exportText && (
        <div>
          <div className="muted" style={{ marginBottom: "0.25rem" }}>
            Exported JSON (only name, children, data):
          </div>
          <div className="export-output">{exportText}</div>
        </div>
      )}
    </div>
  );
}
