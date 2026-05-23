import React, { useState, useCallback, useEffect } from "react";
import "../socialHub.css";
import { Badge, Form, InputGroup, Button, Image, Modal } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import {
  FaHeart,
  FaHeartCrack,
  FaRegHeart,
  FaRegComment,
  FaEye,
  FaCommentDots,
  FaPaperPlane,
  FaRegBookmark,
  FaEllipsisVertical,
  FaCheck,
} from "react-icons/fa6";
import Select from "react-select";

import BirthImage from "../../../assets/Images/img (2).png";
import Dummy from "../../../assets/Images/dummy.jpeg";
import { DummyIcon, DummyImage } from "../../../components/icons/Icons";
import { announceEmpListPath } from "../../../services/config";
import { ancemntGetDataThird } from "../../../redux/slices/announcementSlice";
import { useDispatch, useSelector } from "react-redux";

/* ── Single Instagram-style post card ── */
const PostCard = ({
  post,
  onToggleReaction,
  onAddComment,
  onShareClick,
  onOpenComments,
  interactionCounts,
  taggedEmpList
}) => {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [commentText, setCommentText] = useState("");

  const caption = post.announceTypeDesc || post.subject || "";
  const isLong = caption.length > 80;

  // Get counts from parent - use post.id or post.announceId as key
  const postId = post.id || post.announceId || post.announcement_id || post.announce_id;
  const counts = interactionCounts?.[postId] || { likes: 0, dislikes: 0, comments: 0, user_reaction: null };

  // Interaction permissions (saved with announcement) — normalize to string "1"/"0"
  const normalizeFlag = (v) => (v === undefined || v === null) ? "1" : String(v);
  const allowLike = normalizeFlag(post.reactionAllowId) === "1";
  const allowDislike = normalizeFlag(post.reactionDislikeId) === "1";
  const allowComments = normalizeFlag(post.commentId) === "1";
  const allowReplies = normalizeFlag(post.repliesId) === "1";

  // Sync local state with backend user_reaction
  useEffect(() => {
    if (counts.user_reaction === "like") {
      setLiked(true);
      setDisliked(false);
    } else if (counts.user_reaction === "dislike") {
      setDisliked(true);
      setLiked(false);
    } else {
      setLiked(false);
      setDisliked(false);
    }
  }, [counts.user_reaction]);

  const handleLikeClick = () => {
    if (!allowLike) return;
    onToggleReaction?.(postId, "like");
  };

  const handleDislikeClick = () => {
    if (!allowDislike) return;
    onToggleReaction?.(postId, "dislike");
  };

  const handleCommentSend = () => {
    if (!allowComments) return;
    if (commentText.trim()) {
      onAddComment?.(postId, commentText);
      setCommentText("");
    }
  };

  return (
    <div style={{
      background: "rgba(22,22,44,0.97)",
      border: "0.5px solid rgba(255,255,255,0.08)",
      borderRadius: "12px",
      overflow: "hidden",
      marginBottom: "24px",
      maxWidth: "480px",
      width: "100%",
      marginLeft: "auto",
      marginRight: "auto",
    }}>

      {/* ── Header ── */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 14px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Avatar with story ring */}
          <div style={{
            width: 42, height: 42, borderRadius: "50%",
            background: "linear-gradient(135deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)",
            padding: "2px", flexShrink: 0,
          }}>
            <div style={{
              width: "100%", height: "100%", borderRadius: "50%",
              border: "2px solid rgba(22,22,44,0.97)",
              overflow: "hidden",
            }}>
              {post.adPhoto
                ? <img src={post.adPhoto} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <DummyImage class_name={"font-35 border-radius-50"} />
              }
            </div>
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {post.announceTypeIcon && (
                <img src={post.announceTypeIcon} style={{ width: 16, height: 16, borderRadius: "4px" }} />
              )}
              <span style={{ color: "#fff", fontWeight: 600, fontSize: "13px" }}>{post.postedBy || "Jhon"}</span>
              <span style={{
                fontSize: "10px", padding: "1px 7px", borderRadius: "20px",
                background: "rgba(134,96,248,0.2)", color: "#c4b5fd", fontWeight: 500,
              }}>Developer</span>
            </div>
            <div style={{ color: "#6b7280", fontSize: "11px" }}>5 minutes ago</div>
          </div>
        </div>

        {/* Three dots */}
        <button style={{ background: "none", border: "none", color: "#9ca3af", cursor: "pointer", padding: "4px" }}>
          <FaEllipsisVertical style={{ fontSize: 16 }} />
        </button>
      </div>

      {/* ── Full-width image ── */}
      <div style={{ width: "100%", aspectRatio: "1 / 1", overflow: "hidden" }}>
        <img
          src={post.adPhoto || Dummy}
          alt="post"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>

      {/* ── Action icons row ── */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 14px 6px",
      }}>
        {/* Left icons */}
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          {/* Like */}
          <button
            onClick={handleLikeClick}
            title="Like this post"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 1 }}
          >
            <FaHeart style={{ fontSize: 24, color: liked ? "#f43f5e" : "#9ca3af", transition: "transform 0.2s, color 0.2s", transform: liked ? "scale(1.15)" : "scale(1)" }} />
          </button>

          {/* Dislike */}
          <button
            onClick={handleDislikeClick}
            title="Dislike this post"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 1 }}
          >
            <FaHeartCrack style={{ fontSize: 20, color: disliked ? "#f87171" : "#9ca3af", transition: "color 0.2s" }} />
          </button>

           {/* Comment */}
           <button onClick={() => allowComments && onOpenComments?.(postId, { allowComments, allowReplies })} style={{ background: "none", border: "none", cursor: allowComments ? "pointer" : "not-allowed", padding: 0, lineHeight: 1, opacity: allowComments ? 1 : 0.5 }}>
             <FaRegComment style={{ fontSize: 23, color: "#9ca3af" }} />
           </button>

          {/* Share / paper plane */}
          <button 
            onClick={() => onShareClick?.(post.id || post.announceId || post.announcement_id)}
            title="Share with employees"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 1 }}
          >
            <FaPaperPlane style={{ fontSize: 21, color: "#9ca3af" }} />
          </button>

          {/* Views */}
          <span style={{ color: "#6b7280", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}>
            <FaEye style={{ fontSize: 15 }} /> {post.views || 0}
          </span>
        </div>

        {/* Bookmark */}
        <button
          onClick={() => setBookmarked(p => !p)}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 1 }}
        >
          <FaRegBookmark style={{ fontSize: 22, color: bookmarked ? "#8660F8" : "#9ca3af", transition: "color 0.2s" }} />
        </button>
      </div>

      {/* ── Likes count ── */}
      <div style={{ padding: "0 14px 6px" }}>
        <span style={{ color: "#fff", fontSize: "13px", fontWeight: 600 }}>
          {counts.likes} likes
        </span>
      </div>

      {/* ── Caption ── */}
      <div style={{ padding: "0 14px 10px" }}>
        <span style={{ color: "#fff", fontWeight: 600, fontSize: "13px", marginRight: "6px" }}>
          {post.postedBy || "Jhon"}
        </span>
        <span style={{ color: "#d1d5db", fontSize: "13px" }}>
          🎂 {post.subject} — {expanded || !isLong ? caption : caption.slice(0, 80) + "…"}
        </span>
        {isLong && (
          <span
            onClick={() => setExpanded(p => !p)}
            style={{ color: "#6b7280", fontSize: "13px", cursor: "pointer", marginLeft: "4px" }}
          >
            {expanded ? " less" : " more"}
          </span>
        )}
        <div style={{ fontSize: "18px", marginTop: "4px" }}>✨</div>
      </div>

      {/* ── Reactions row (your existing stats) ── */}
      <div style={{
        display: "flex", gap: "14px", padding: "0 14px 10px",
        borderTop: "0.5px solid rgba(255,255,255,0.06)", paddingTop: "8px",
      }}>
        <span style={{ color: "#4ade80", display: "flex", alignItems: "center", gap: "4px", fontSize: "13px" }}>
          <FaHeart /> {counts.likes}
        </span>
        <span style={{ color: "#f87171", display: "flex", alignItems: "center", gap: "4px", fontSize: "13px" }}>
          <FaHeartCrack /> {counts.dislikes}
        </span>
        <span style={{ color: "#60a5fa", display: "flex", alignItems: "center", gap: "4px", fontSize: "13px" }}>
          <FaCommentDots /> {counts.comments}
        </span>
      </div>

      {/* ── Comment Input ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "8px 14px 12px",
        borderTop: "0.5px solid rgba(255,255,255,0.06)",
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: "50%", overflow: "hidden", flexShrink: 0,
          background: "rgba(255,255,255,0.08)",
        }}>
          <img src={BirthImage} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
          <InputGroup style={{ flex: 1 }}>
          <Form.Control
            placeholder={allowComments ? "Write a comment..." : "Comments disabled for this announcement"}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyPress={(e) => { if (e.key === "Enter") handleCommentSend(); }}
            className="comment-input universal-input"
            disabled={!allowComments}
            style={{ fontSize: "12px", background: "transparent", border: "none", color: "#9ca3af", padding: "0 4px", opacity: allowComments ? 1 : 0.6 }}
          />
          <Button 
            variant="link" 
            className="send-btn" 
            onClick={handleCommentSend}
            disabled={!allowComments}
            style={{ padding: 0, cursor: allowComments ? 'pointer' : 'not-allowed' }}
          >
            <FaPaperPlane style={{ color: "#8660F8", fontSize: 15 }} />
          </Button>
        </InputGroup>
      </div>

    </div>
  );
};

/* ── Share Modal Component ── */
const ShareModal = ({ show, onClose, postId, onShare, employeeList }) => {
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  const handleShare = () => {
    if (selectedEmployees.length === 0) {
      toast.warning("Please select at least one employee");
      return;
    }
    onShare?.(postId, selectedEmployees.map(e => e.value));
    setSelectedEmployees([]);
  };

  return (
    <Modal show={show} onHide={onClose} centered backdrop="static" size="md" dialogClassName="share-modal">
      <Modal.Header closeButton>
        <div>
          <Modal.Title className="modal-title">Share Announcement</Modal.Title>
          <div className="modal-subtitle">Quickly share this announcement with selected employees</div>
        </div>
      </Modal.Header>
      <Modal.Body>
        <label style={{ color: "#9ca3af", fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
          Select Employees to Share With
        </label>
        <Select
          isMulti
          options={employeeList || []}
          value={selectedEmployees}
          onChange={setSelectedEmployees}
          placeholder="🔍 Search and select employees..."
          styles={{
            control: (base) => ({
              ...base,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(134,96,248,0.12)",
              color: "#fff",
              minHeight: 44,
              boxShadow: 'none',
              borderRadius: 8,
            }),
            option: (base, state) => ({
              ...base,
              background: state.isFocused ? "rgba(134,96,248,0.3)" : "rgba(22,22,44,0.9)",
              color: "#fff",
            }),
            multiValue: (base) => ({
              ...base,
              background: "rgba(134,96,248,0.3)",
            }),
            multiValueLabel: (base) => ({
              ...base,
              color: "#c4b5fd",
            }),
          }}
          classNamePrefix="share-select"
          className="share-select-control"
        />
      </Modal.Body>
      <Modal.Footer>
        <div style={{ display: 'flex', gap: 10, width: '100%', justifyContent: 'flex-end' }}>
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-share" onClick={handleShare}><FaCheck /> Share</button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

/* ── Main export ── */
const MainContent = ({
  socialData,
  onToggleReaction,
  onAddComment,
  onReplyComment,
  onGetComments,
  onGetCounts,
  onShareAnnouncement,
  onOpenComments,
  interactionCounts
}) => {
  const dispatch = useDispatch();
  const announceStore = useSelector((state) => state.announce);
  const [showShareModal, setShowShareModal] = useState(false);
  const [sharePostId, setSharePostId] = useState(null);
  const [taggedEmpList, setTaggedEmpList] = useState([]);
  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  // Fetch employee list for sharing
  useEffect(() => {
    const getEmployeeList = () => {
      dispatch(ancemntGetDataThird({
        path: announceEmpListPath,
        data: { userId: user.user_id }
      }));
    };
    getEmployeeList();
  }, [dispatch, user.user_id]);

  // Fetch interaction counts for all posts when socialData loads
useEffect(() => {
  if (Array.isArray(socialData) && socialData.length > 0 && onGetCounts) {
    socialData.forEach(post => {
      const postId = post.id || post.announceId;
      if (postId) {
        onGetCounts(postId);
      }
    });
  }
}, [socialData]); // Remove onGetCounts from dependency or use useCallback in parent
  useEffect(() => {
    if (announceStore?.ancemntGetThirdSuccess && announceStore.ancemntGetThirdData) {
      const empList = announceStore.ancemntGetThirdData.map((item) => ({
        value: item.staffId,
        label: item.fullName || item.name,
      }));
      setTaggedEmpList(empList);
    }
  }, [announceStore]);

  const handleShareClick = (postId) => {
    setSharePostId(postId);
    setShowShareModal(true);
  };

  const handleShareSubmit = (postId, employeeIds) => {
    onShareAnnouncement?.(postId, employeeIds);
    setShowShareModal(false);
    setSharePostId(null);
  };

  return (
    <>
       <div className="main-content-hub" style={{ padding: "16px 8px" }}>
         {Array.isArray(socialData) && socialData.map((post) => (
           <PostCard 
             key={post.id || post.announceId} 
             post={post} 
             onToggleReaction={onToggleReaction}
             onAddComment={onAddComment}
             onShareClick={handleShareClick}
             onOpenComments={onOpenComments}
             interactionCounts={interactionCounts}
             taggedEmpList={taggedEmpList}
           />
         ))}
       </div>

      {/* Share Modal */}
      <ShareModal 
        show={showShareModal}
        onClose={() => setShowShareModal(false)}
        postId={sharePostId}
        onShare={handleShareSubmit}
        employeeList={taggedEmpList}
      />
    </>
  );
};

export default MainContent;