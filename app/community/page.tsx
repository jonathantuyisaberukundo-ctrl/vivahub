
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
};

type Comment = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
};

type Like = {
  post_id: string;
  user_id: string;
};

export default function CommunityPage() {
  const [userId, setUserId] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [likes, setLikes] = useState<Like[]>([]);

  const [draft, setDraft] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [likeError, setLikeError] = useState("");
  const [notice, setNotice] = useState("");

  const [activeLike, setActiveLike] = useState("");
  const [activeComment, setActiveComment] = useState("");

  const gold = "#D6AD55";

  const loadCommunity = useCallback(async () => {
    setLoading(true);
    setError("");
    setCommentError("");
    setLikeError("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const currentUserId = authData.user?.id || "";
      setUserId(currentUserId);

      const { data: postData, error: postError } = await supabase
        .from("community_posts")
        .select("id, user_id, content, created_at")
        .order("created_at", { ascending: false });

      if (postError) throw postError;

      const postList = (postData || []) as Post[];
      setPosts(postList);

      if (postList.length === 0) {
        setComments([]);
        setLikes([]);
        return;
      }

      const postIds = postList.map((post) => post.id);

      // Load comments and likes separately.
      // A comments permission error must not stop likes from loading.
      const [commentResult, likeResult] = await Promise.all([
        supabase
          .from("community_comment")
          .select("id, post_id, user_id, content, created_at")
          .in("post_id", postIds)
          .order("created_at", { ascending: true }),

        supabase
          .from("community_likes")
          .select("post_id, user_id")
          .in("post_id", postIds),
      ]);

      if (commentResult.error) {
        setComments([]);
        setCommentError(
          `Comments could not be loaded: ${commentResult.error.message}`
        );
      } else {
        setComments((commentResult.data || []) as Comment[]);
      }

      if (likeResult.error) {
        setLikes([]);
        setLikeError(
          `Likes could not be loaded: ${likeResult.error.message}`
        );
      } else {
        setLikes((likeResult.data || []) as Like[]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load community."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCommunity();
  }, [loadCommunity]);

  async function createPost() {
    const content = draft.trim();

    if (!content || !userId || posting) return;

    setPosting(true);
    setError("");
    setNotice("");

    try {
      const { error: insertError } = await supabase
        .from("community_posts")
        .insert({
          user_id: userId,
          content,
        });

      if (insertError) throw insertError;

      setDraft("");
      setNotice("Your post has been published.");
      await loadCommunity();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to publish your post."
      );
    } finally {
      setPosting(false);
    }
  }

  async function toggleLike(postId: string) {
    if (!userId || activeLike) return;

    setActiveLike(postId);
    setLikeError("");

    try {
      // Check the database directly instead of relying on possibly stale state.
      const { data: existingLikes, error: checkError } = await supabase
        .from("community_likes")
        .select("post_id, user_id")
        .eq("post_id", postId)
        .eq("user_id", userId)
        .limit(1);

      if (checkError) throw checkError;

      const alreadyLiked = (existingLikes || []).length > 0;

      if (alreadyLiked) {
        const { error: deleteError } = await supabase
          .from("community_likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", userId);

        if (deleteError) throw deleteError;

        setLikes((current) =>
          current.filter(
            (like) =>
              !(like.post_id === postId && like.user_id === userId)
          )
        );
      } else {
        const { error: insertError } = await supabase
          .from("community_likes")
          .insert({
            post_id: postId,
            user_id: userId,
          });

        if (insertError) throw insertError;

        setLikes((current) => {
          const alreadyInState = current.some(
            (like) =>
              like.post_id === postId && like.user_id === userId
          );

          if (alreadyInState) return current;

          return [...current, { post_id: postId, user_id: userId }];
        });
      }
    } catch (err) {
      setLikeError(
        err instanceof Error ? err.message : "Unable to update like."
      );
    } finally {
      setActiveLike("");
    }
  }

  async function addComment(postId: string) {
    const content = (commentDrafts[postId] || "").trim();

    if (!content || !userId || activeComment) return;

    setActiveComment(postId);
    setCommentError("");

    try {
      // Generate the comment ID because the database column has no default.
      const newComment: Comment = {
        id: crypto.randomUUID(),
        post_id: postId,
        user_id: userId,
        content,
        created_at: new Date().toISOString(),
      };

      const { error: insertError } = await supabase
        .from("community_comment")
        .insert({
          id: newComment.id,
          post_id: newComment.post_id,
          user_id: newComment.user_id,
          content: newComment.content,
        });

      if (insertError) throw insertError;

      // Show the comment immediately without depending on a follow-up SELECT.
      setComments((current) => [...current, newComment]);

      setCommentDrafts((current) => ({
        ...current,
        [postId]: "",
      }));
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : "Unable to publish comment."
      );
    } finally {
      setActiveComment("");
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString();
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#F5F1E8",
        padding: "24px 16px 60px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "760px", margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            borderBottom: "1px solid #302719",
            paddingBottom: "20px",
            marginBottom: "28px",
          }}
        >
          <div>
            <Link
              href="/"
              style={{
                color: gold,
                textDecoration: "none",
                fontSize: "24px",
                fontWeight: 800,
              }}
            >
              VIVAHUB
            </Link>
            <div style={{ color: "#AAA", fontSize: "12px" }}>Community</div>
          </div>

          <Link
            href="/"
            style={{
              color: gold,
              textDecoration: "none",
              border: "1px solid #80632F",
              borderRadius: "8px",
              padding: "9px 13px",
              fontSize: "13px",
            }}
          >
            Home
          </Link>
        </header>

        <section style={{ marginBottom: "25px" }}>
          <h1 style={{ color: gold, fontSize: "30px", marginBottom: "8px" }}>
            Community
          </h1>
          <p style={{ color: "#AAA", lineHeight: 1.6 }}>
            Connect, share your thoughts and join the conversation with the
            VIVAHUB community.
          </p>
        </section>

        {!userId && !loading && (
          <section
            style={{
              background: "#17130D",
              border: "1px solid #80632F",
              borderRadius: "12px",
              padding: "22px",
              marginBottom: "24px",
            }}
          >
            <h3 style={{ color: gold, marginTop: 0 }}>Join the Community</h3>
            <p style={{ color: "#CCC" }}>
              Sign in to publish posts, comment and like posts.
            </p>
            <Link
              href="/auth"
              style={{
                display: "inline-block",
                background: gold,
                color: "#080808",
                padding: "11px 18px",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Sign In
            </Link>
          </section>
        )}

        {userId && (
          <section
            style={{
              background: "#121212",
              border: "1px solid #44351D",
              borderRadius: "14px",
              padding: "18px",
              marginBottom: "25px",
            }}
          >
            <h3 style={{ color: gold, marginTop: 0 }}>Create a Post</h3>
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="What would you like to share?"
              maxLength={5000}
              rows={4}
              style={{
                width: "100%",
                boxSizing: "border-box",
                background: "#080808",
                color: "#FFF",
                border: "1px solid #514126",
                borderRadius: "9px",
                padding: "13px",
                resize: "vertical",
                fontSize: "15px",
                outline: "none",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "12px",
                gap: "10px",
              }}
            >
              <span style={{ color: "#888", fontSize: "12px" }}>
                {draft.length}/5000
              </span>
              <button
                onClick={createPost}
                disabled={posting || !draft.trim()}
                style={{
                  background: gold,
                  color: "#080808",
                  border: "none",
                  borderRadius: "8px",
                  padding: "11px 20px",
                  fontWeight: 700,
                  cursor: "pointer",
                  opacity: posting || !draft.trim() ? 0.5 : 1,
                }}
              >
                {posting ? "Publishing..." : "Publish Post"}
              </button>
            </div>
          </section>
        )}

        {notice && (
          <p
            style={{
              color: "#8BD49B",
              background: "#102016",
              padding: "12px",
              borderRadius: "8px",
            }}
          >
            {notice}
          </p>
        )}

        {error && (
          <p
            style={{
              color: "#FF7777",
              background: "#281313",
              padding: "12px",
              borderRadius: "8px",
              overflowWrap: "anywhere",
            }}
          >
            {error}
          </p>
        )}

        {likeError && (
          <p
            style={{
              color: "#FF7777",
              background: "#281313",
              padding: "12px",
              borderRadius: "8px",
              overflowWrap: "anywhere",
            }}
          >
            {likeError}
          </p>
        )}

        {commentError && (
          <p
            style={{
              color: "#FF7777",
              background: "#281313",
              padding: "12px",
              borderRadius: "8px",
              overflowWrap: "anywhere",
            }}
          >
            {commentError}
          </p>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ color: gold, fontSize: "20px" }}>Community Feed</h2>
          <button
            onClick={loadCommunity}
            disabled={loading}
            style={{
              background: "transparent",
              color: gold,
              border: "1px solid #80632F",
              borderRadius: "7px",
              padding: "8px 12px",
              cursor: "pointer",
            }}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading && <p style={{ color: "#AAA" }}>Loading community posts...</p>}

        {!loading && posts.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "35px 15px",
              background: "#121212",
              border: "1px solid #302719",
              borderRadius: "12px",
              color: "#AAA",
            }}
          >
            <h3 style={{ color: gold }}>No Posts Yet</h3>
            <p>Be the first to share something with the community.</p>
          </div>
        )}

        {!loading &&
          posts.map((post) => {
            const postComments = comments.filter(
              (comment) => comment.post_id === post.id
            );

            const postLikes = likes.filter((like) => like.post_id === post.id);

            const likedByMe = postLikes.some(
              (like) => like.user_id === userId
            );

            return (
              <article
                key={post.id}
                style={{
                  background: "#121212",
                  border: "1px solid #382D1D",
                  borderRadius: "13px",
                  padding: "18px",
                  marginBottom: "18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "10px",
                    marginBottom: "14px",
                    flexWrap: "wrap",
                  }}
                >
                  <strong style={{ color: gold }}>VIVAHUB Member</strong>
                  <span style={{ color: "#888", fontSize: "11px" }}>
                    {formatDate(post.created_at)}
                  </span>
                </div>

                <p
                  style={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    lineHeight: 1.7,
                    color: "#EEE",
                  }}
                >
                  {post.content}
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "18px",
                    flexWrap: "wrap",
                    borderTop: "1px solid #302719",
                    borderBottom: "1px solid #302719",
                    padding: "12px 0",
                    marginTop: "15px",
                  }}
                >
                  <button
                    onClick={() => toggleLike(post.id)}
                    disabled={!userId || activeLike === post.id}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: likedByMe ? gold : "#CCC",
                      cursor: userId ? "pointer" : "default",
                      fontWeight: 700,
                      opacity: activeLike === post.id ? 0.5 : 1,
                    }}
                  >
                    {activeLike === post.id
                      ? "Updating..."
                      : likedByMe
                        ? "♥ Liked"
                        : "♡ Like"}{" "}
                    ({postLikes.length})
                  </button>

                  <span style={{ color: "#AAA", fontSize: "13px" }}>
                    {postComments.length} Comments
                  </span>
                </div>

                <div style={{ marginTop: "15px" }}>
                  {postComments.map((comment) => (
                    <div
                      key={comment.id}
                      style={{
                        background: "#1B1B1B",
                        borderRadius: "8px",
                        padding: "11px",
                        marginBottom: "9px",
                      }}
                    >
                      <strong style={{ color: gold, fontSize: "12px" }}>
                        Community Member
                      </strong>
                      <p
                        style={{
                          margin: "6px 0 0",
                          color: "#DDD",
                          overflowWrap: "anywhere",
                          lineHeight: 1.6,
                        }}
                      >
                        {comment.content}
                      </p>
                      <span
                        style={{
                          display: "block",
                          color: "#777",
                          fontSize: "10px",
                          marginTop: "7px",
                        }}
                      >
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                  ))}

                  {userId && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        marginTop: "12px",
                      }}
                    >
                      <input
                        value={commentDrafts[post.id] || ""}
                        onChange={(event) =>
                          setCommentDrafts((current) => ({
                            ...current,
                            [post.id]: event.target.value,
                          }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            addComment(post.id);
                          }
                        }}
                        placeholder="Write a comment..."
                        maxLength={2000}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          background: "#080808",
                          color: "#FFF",
                          border: "1px solid #514126",
                          borderRadius: "8px",
                          padding: "11px",
                        }}
                      />

                      <button
                        onClick={() => addComment(post.id)}
                        disabled={
                          !(commentDrafts[post.id] || "").trim() ||
                          activeComment === post.id
                        }
                        style={{
                          background: gold,
                          color: "#080808",
                          border: "none",
                          borderRadius: "8px",
                          padding: "0 13px",
                          fontWeight: 700,
                          cursor: "pointer",
                          opacity: activeComment === post.id ? 0.5 : 1,
                        }}
                      >
                        {activeComment === post.id ? "..." : "Send"}
                      </button>
                    </div>
                  )}

                  {!userId && (
                    <p
                      style={{
                        color: "#888",
                        fontSize: "12px",
                        marginTop: "12px",
                      }}
                    >
                      Sign in to join the conversation.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
      </div>
    </main>
  );
}
