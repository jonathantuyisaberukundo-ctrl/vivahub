
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Video = {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url?: string | null;
  status?: string;
  created_at: string;
};

const BUCKET = "vivahub-videos";
const MAX_FILE_SIZE = 500 * 1024 * 1024;

export default function VideosPage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [userId, setUserId] = useState("");
  const [videos, setVideos] = useState<Video[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const panel: CSSProperties = {
    background: "#151515",
    border: "1px solid #393024",
    borderRadius: 16,
    padding: 20,
  };

  const field: CSSProperties = {
    width: "100%",
    padding: 13,
    borderRadius: 9,
    border: "1px solid #51432c",
    background: "#090909",
    color: "#ffffff",
    marginTop: 8,
    outline: "none",
    boxSizing: "border-box",
  };

  async function loadVideos() {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("LOAD VIDEOS ERROR:", error);
      setMessage(`Unable to load videos: ${error.message}`);
      return;
    }

    setVideos((data || []) as Video[]);
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/auth");
        return;
      }

      setUserId(data.user.id);

      const { data: videoData, error: videoError } = await supabase
        .from("videos")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30);

      if (!active) return;

      if (videoError) {
        console.error("LOAD VIDEOS ERROR:", videoError);
        setMessage(`Unable to load videos: ${videoError.message}`);
      } else {
        setVideos((videoData || []) as Video[]);
      }

      setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;

    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setMessage("Please select a valid video file.");
      event.target.value = "";
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setMessage("This file exceeds the current 500 MB upload limit.");
      event.target.value = "";
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setMessage("");
  }

  async function refreshVideos() {
    await loadVideos();
  }

  async function uploadVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!userId || !selectedFile || !title.trim()) {
      setMessage("Please provide a title and select a video.");
      return;
    }

    setUploading(true);
    setProgress(0);
    setMessage("");

    let uploadedPath: string | null = null;

    try {
      const extension =
        selectedFile.name.split(".").pop()?.toLowerCase() || "mp4";

      const filePath = `${userId}/${crypto.randomUUID()}.${extension}`;

      const { data: uploaded, error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, selectedFile, {
          cacheControl: "3600",
          contentType: selectedFile.type,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      uploadedPath = uploaded.path;
      setProgress(100);

      const { data: publicData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(uploaded.path);

      if (!publicData.publicUrl) {
        throw new Error("Could not generate the public video URL.");
      }

      const { error: databaseError } = await supabase
        .from("videos")
        .insert({
          creator_id: userId,
          title: title.trim(),
          description: description.trim() || null,
          video_url: publicData.publicUrl,
        });

      if (databaseError) {
        throw databaseError;
      }

      uploadedPath = null;

      setTitle("");
      setDescription("");
      setSelectedFile(null);

      if (fileInput.current) {
        fileInput.current.value = "";
      }

      setMessage("Video uploaded successfully.");
      await refreshVideos();
    } catch (error: unknown) {
      console.error("VIVAHUB VIDEO UPLOAD ERROR:", error);

      const details = error as {
        message?: string;
        error?: string;
        details?: string;
        hint?: string;
        code?: string;
        statusCode?: string;
      };

      const errorMessage =
        details?.message ||
        details?.error ||
        details?.details ||
        (error instanceof Error ? error.message : "") ||
        "Unknown upload error";

      const errorCode = details?.code
        ? ` | Code: ${details.code}`
        : "";

      const statusCode = details?.statusCode
        ? ` | Status: ${details.statusCode}`
        : "";

      setMessage(
        `Upload failed: ${errorMessage}${errorCode}${statusCode}`
      );

      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("VIDEO CLEANUP ERROR:", cleanupError);
        }
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        paddingBottom: 50,
      }}
    >
      <header
        style={{
          padding: "18px 5%",
          borderBottom: "1px solid #33291b",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Link
          href="/"
          style={{
            color: "#D6AD55",
            fontSize: 23,
            fontWeight: 900,
            textDecoration: "none",
          }}
        >
          VIVAHUB
        </Link>

        <Link
          href="/"
          style={{ color: "#D6AD55", textDecoration: "none" }}
        >
          Back to Home
        </Link>
      </header>

      <section
        style={{
          maxWidth: 950,
          margin: "auto",
          padding: "35px 16px",
        }}
      >
        <div style={{ marginBottom: 30 }}>
          <p
            style={{
              color: "#D6AD55",
              letterSpacing: 3,
              fontSize: 12,
            }}
          >
            WATCH · SHARE · DISCOVER
          </p>

          <h1 style={{ fontSize: 36, margin: "10px 0" }}>
            Videos &amp; Entertainment
          </h1>

          <p style={{ color: "#aaa", lineHeight: 1.7 }}>
            Discover videos, share your creativity and connect with the
            VIVAHUB community.
          </p>
        </div>

        <section style={{ ...panel, marginBottom: 30 }}>
          <h2 style={{ color: "#D6AD55", marginTop: 0 }}>
            Upload a Video
          </h2>

          <form onSubmit={uploadVideo}>
            <label>
              Video Title
              <input
                style={field}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Enter video title"
                maxLength={150}
                required
              />
            </label>

            <label style={{ display: "block", marginTop: 18 }}>
              Description
              <textarea
                style={{
                  ...field,
                  minHeight: 90,
                  resize: "vertical",
                }}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your video"
                maxLength={2000}
              />
            </label>

            <label style={{ display: "block", marginTop: 18 }}>
              Select Video
              <input
                ref={fileInput}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={chooseFile}
                style={{ ...field, padding: 10 }}
              />
            </label>

            {selectedFile && (
              <p style={{ color: "#D6AD55", fontSize: 13 }}>
                Selected: {selectedFile.name} (
                {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)
              </p>
            )}

            <p style={{ color: "#888", fontSize: 12 }}>
              Current upload limit: 500 MB per video. Larger-file
              resumable uploads will be added in the next stage.
            </p>

            {uploading && (
              <div style={{ marginTop: 18 }}>
                <div
                  style={{
                    height: 8,
                    background: "#333",
                    borderRadius: 20,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${progress}%`,
                      height: "100%",
                      background: "#D6AD55",
                      transition: "width 0.3s",
                    }}
                  />
                </div>

                <p style={{ color: "#D6AD55", fontSize: 13 }}>
                  Uploading...
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading}
              style={{
                marginTop: 20,
                width: "100%",
                padding: 15,
                background: uploading ? "#6d5b36" : "#D6AD55",
                color: "#080808",
                border: 0,
                borderRadius: 9,
                fontWeight: 800,
                cursor: uploading ? "not-allowed" : "pointer",
              }}
            >
              {uploading ? "Uploading..." : "Upload Video"}
            </button>
          </form>

          {message && (
            <p
              style={{
                color: message.includes("successfully")
                  ? "#8bd49b"
                  : "#ff8585",
                lineHeight: 1.6,
                overflowWrap: "anywhere",
              }}
            >
              {message}
            </p>
          )}
        </section>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <h2 style={{ color: "#D6AD55" }}>Explore Videos</h2>

          <button
            type="button"
            onClick={refreshVideos}
            style={{
              background: "transparent",
              color: "#D6AD55",
              border: "1px solid #D6AD55",
              borderRadius: 8,
              padding: "9px 14px",
              cursor: "pointer",
            }}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ color: "#aaa" }}>Loading videos...</p>
        ) : videos.length === 0 ? (
          <div
            style={{
              ...panel,
              textAlign: "center",
              padding: 35,
            }}
          >
            <h3>No videos yet</h3>
            <p style={{ color: "#999" }}>
              Be the first creator to share a video.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 25 }}>
            {videos.map((video) => (
              <article key={video.id} style={panel}>
                <video
                  controls
                  playsInline
                  preload="metadata"
                  src={video.video_url}
                  style={{
                    width: "100%",
                    maxHeight: 520,
                    background: "#000",
                    borderRadius: 10,
                  }}
                />

                <h3
                  style={{
                    color: "#D6AD55",
                    marginBottom: 8,
                  }}
                >
                  {video.title}
                </h3>

                {video.description && (
                  <p style={{ color: "#bbb", lineHeight: 1.6 }}>
                    {video.description}
                  </p>
                )}

                <p style={{ color: "#777", fontSize: 12 }}>
                  {new Date(video.created_at).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
  
