import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Youtube,
  Loader,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import api from "../../services/api";

export default function LearningRoadmap() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState({}); // track which topic summaries are open

  useEffect(() => {
    fetchRoadmap();
  }, [jobId]);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(`/student/job-roadmap/${jobId}`);
      setRoadmap(data.data);
      // Auto-expand first topic
      if (data.data.roadmap?.length > 0) {
        setExpanded({ 0: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (index) => {
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // ── Loading screen ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0e1117",
          color: "#fff",
          gap: 16,
        }}
      >
        <Loader
          size={48}
          style={{ color: "var(--gold)", animation: "spin 1s linear infinite" }}
        />
        <h2 style={{ fontSize: "1.3rem", fontWeight: 600 }}>
          Generating Your Learning Roadmap
        </h2>
        <p style={{ color: "#9ca3af", textAlign: "center", maxWidth: 400 }}>
          AI is analyzing the job description, finding the best YouTube videos,
          and preparing summaries for you. This may take up to 30 seconds...
        </p>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          {["Analyzing job...", "Finding videos...", "Summarizing..."].map(
            (step, i) => (
              <span
                key={i}
                style={{
                  background: "#1a1f2e",
                  padding: "6px 14px",
                  borderRadius: 20,
                  fontSize: "0.8rem",
                  color: "#9ca3af",
                }}
              >
                {step}
              </span>
            )
          )}
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Error screen ──────────────────────────────────────────────────────────
  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0e1117",
          color: "#fff",
          gap: 16,
        }}
      >
        <h2 style={{ color: "#b03a3a" }}>Failed to generate roadmap</h2>
        <p style={{ color: "#9ca3af" }}>{error}</p>
        <button className="btn btn-primary" onClick={fetchRoadmap}>
          Try Again
        </button>
        <button className="btn" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  // ── Main roadmap UI ───────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0e1117",
        color: "#fff",
        padding: "24px",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: "none",
              border: "none",
              color: "#9ca3af",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 20,
              fontSize: "0.9rem",
            }}
          >
            <ArrowLeft size={16} /> Back to Jobs
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 8,
            }}
          >
            <Sparkles size={28} style={{ color: "var(--gold)" }} />
            <h1 style={{ fontSize: "1.8rem", fontWeight: 700, margin: 0 }}>
              Learning Roadmap
            </h1>
          </div>
          <p style={{ color: "#9ca3af", margin: 0 }}>
            AI-generated preparation guide for{" "}
            <strong style={{ color: "var(--gold)" }}>
              {roadmap?.jobTitle}
            </strong>
            {roadmap?.company && <span> at {roadmap.company}</span>}
          </p>
          {roadmap?.cached && (
            <span
              style={{
                background: "#1a2e1a",
                color: "#4a7c59",
                padding: "4px 12px",
                borderRadius: 12,
                fontSize: "0.78rem",
                display: "inline-block",
                marginTop: 8,
              }}
            >
              ✓ Loaded from cache
            </span>
          )}
        </div>

        {/* Topics */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {roadmap?.roadmap?.map((item, index) => (
            <div
              key={index}
              style={{
                background: "#1a1f2e",
                borderRadius: 12,
                border: "1px solid #2d3748",
                overflow: "hidden",
              }}
            >
              {/* Topic Header */}
              <div
                style={{
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    background: "var(--gold)",
                    color: "#000",
                    borderRadius: "50%",
                    width: 32,
                    height: 32,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    flexShrink: 0,
                  }}
                >
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <h3
                    style={{ margin: 0, fontSize: "1.1rem", fontWeight: 600 }}
                  >
                    {item.topic}
                  </h3>
                </div>
                <BookOpen size={18} style={{ color: "#9ca3af" }} />
              </div>

              {/* Video Card */}
              {item.video ? (
                <div style={{ padding: "0 24px 20px" }}>
                  <a
                    href={item.video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: "none" }}
                  >
                    <div
                      style={{
                        background: "#0e1117",
                        borderRadius: 10,
                        overflow: "hidden",
                        border: "1px solid #2d3748",
                        display: "flex",
                        gap: 0,
                        cursor: "pointer",
                        transition: "border-color 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.borderColor = "var(--gold)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.borderColor = "#2d3748")
                      }
                    >
                      {/* Thumbnail */}
                      <div style={{ position: "relative", flexShrink: 0 }}>
                        <img
                          src={item.video.thumbnail}
                          alt={item.video.title}
                          style={{
                            width: 200,
                            height: 112,
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "rgba(0,0,0,0.4)",
                          }}
                        >
                          <Youtube size={36} style={{ color: "#ff0000" }} />
                        </div>
                      </div>
                      {/* Info */}
                      <div style={{ padding: "12px 16px", flex: 1 }}>
                        <p
                          style={{
                            margin: "0 0 6px",
                            fontWeight: 600,
                            fontSize: "0.95rem",
                            color: "#fff",
                            lineHeight: 1.4,
                          }}
                        >
                          {item.video.title}
                        </p>
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.82rem",
                            color: "#9ca3af",
                          }}
                        >
                          {item.video.channel}
                        </p>
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: 8,
                            background: "#ff000020",
                            color: "#ff6b6b",
                            padding: "2px 10px",
                            borderRadius: 12,
                            fontSize: "0.75rem",
                          }}
                        >
                          Watch on YouTube ↗
                        </span>
                      </div>
                    </div>
                  </a>

                  {/* Summary Toggle */}
                  {item.summary && (
                    <div style={{ marginTop: 12 }}>
                      <button
                        onClick={() => toggleExpand(index)}
                        style={{
                          background: "#0e1117",
                          border: "1px solid #2d3748",
                          borderRadius: 8,
                          padding: "10px 16px",
                          color: "#fff",
                          cursor: "pointer",
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: "0.9rem",
                        }}
                      >
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <Sparkles
                            size={14}
                            style={{ color: "var(--gold)" }}
                          />
                          AI Summary & Interview Tips
                        </span>
                        {expanded[index] ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>

                      {expanded[index] && (
                        <div
                          style={{
                            background: "#0e1117",
                            border: "1px solid #2d3748",
                            borderTop: "none",
                            borderRadius: "0 0 8px 8px",
                            padding: "16px",
                            fontSize: "0.88rem",
                            lineHeight: 1.7,
                            color: "#d1d5db",
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {item.summary}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  style={{
                    padding: "0 24px 20px",
                    color: "#9ca3af",
                    fontSize: "0.88rem",
                  }}
                >
                  No video found for this topic.
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer tip */}
        <div
          style={{
            marginTop: 32,
            padding: 20,
            background: "#1a1f2e",
            borderRadius: 12,
            border: "1px solid #2d3748",
            textAlign: "center",
          }}
        >
          <p style={{ margin: 0, color: "#9ca3af", fontSize: "0.88rem" }}>
            💡 <strong style={{ color: "#fff" }}>Tip:</strong> Watch each video
            and read the AI summary before your interview. Focus on the
            interview tips section for each topic.
          </p>
        </div>
      </div>
    </div>
  );
}
