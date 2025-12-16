import React, { useEffect, useState } from "react";
import {
  Card,
  Badge,
  Form,
  InputGroup,
  Button,
  Image,
  Container,
} from "react-bootstrap";
import {
  FaCakeCandles,
  FaHeart,
  FaHeartCrack,
  FaEye,
  FaCommentDots,
  FaPaperPlane,
  FaEllipsis,
} from "react-icons/fa6";

import BirthImage from "../../../assets/Images/img (2).png"
import Dummy from "../../../assets/Images/dummy.jpeg"
import { DummyIcon, DummyImage } from "../../../components/icons/Icons";



const MainContent = ({ socialData }) => {



  return (
    <div className="main-content-hub">
      {/* <Container className="post-container"> */}
      {Array.isArray(socialData) && socialData?.map((post) => (
        <div key={post.id} className="post-card shadow-sm">
          {/* Header */}
          <Card.Header className="d-flex align-items-center justify-content-between post-header p-3">
            <div className="d-flex align-items-center">
              {
                post.adPhoto != "" ? <Image
                  src={post.adPhoto}
                  roundedCircle
                  width={40}
                  height={40}
                  className="me-2"
                /> : <DummyImage class_name={"font-35 border-radius-50 "} />
              }

              <div>
                <div className="fw-bold text-light d-flex align-items-center gap-1">
                  {/* <FaCakeCandles className="text-purple" />  */}
                  {
                    post.announceTypeIcon ? <img src={post.announceTypeIcon} style={{ position: "relative", left: "-20px", top: "-5px", width: "20px", height: "20px", borderRadius: "8px" }} /> : <DummyIcon />
                  }

                  <span className="color-white" style={{ position: "relative", left: "-11px" }}>Jhon</span>
                  <Badge bg="secondary" className="ms-2" style={{ position: "relative", left: "-11px" }}>
                    Developer
                  </Badge>
                </div>
                <small className="color-gray" style={{ position: "relative", left: "10px" }}>5 minutes ago</small>
              </div>
            </div>
            <FaEllipsis className="text-muted" />
          </Card.Header>

          {/* Body */}
          <Card.Body className="p-3">
            <div className="text-center post-body p-3">
              <div className="post-image-wrapper mb-3"  >
                <img
                  src={post.adPhoto || Dummy}
                  alt="post"
                  className="post-image rounded"
                />
              </div>
              <h5 className="color-white">🎂 {post.subject} 🎂</h5>
              <p className="text-secondary mb-1">{post.announceTypeDesc}</p>
              <div className="sparkle">✨</div>
            </div>
          </Card.Body>

          {/* Stats */}
          <div className="post-stats d-flex align-items-center justify-content-between px-3 py-2">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center gap-1 text-success">
                <FaHeart /> {0}
              </div>
              <div className="d-flex align-items-center gap-1 text-danger">
                <FaHeartCrack /> {0}
              </div>
              <div className="d-flex align-items-center gap-1 text-info">
                <FaCommentDots /> {0}
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              {/* <Badge bg="warning" text="dark">
                  {post.pendingComments} comments pending approval
                </Badge> */}
              <div className="small d-flex align-items-center gap-1 color-gray">
                <FaEye /> {0} views
              </div>
            </div>
          </div>

          {/* Comment Input */}
          <div className="comment-input-box px-3 py-2">
            <InputGroup>
              <Form.Control
                placeholder="Write a birthday wish..."
                className="comment-input universal-input"
              />
              <Button variant="link" className="send-btn">
                <FaPaperPlane />
              </Button>
            </InputGroup>
          </div>

          {/* Comments */}
          <div className="px-3 pb-3">
            {/* {post.userComments.map((c, i) => ( */}
            <div key={0} className="d-flex mt-2 comment-item">
              <Image
                src={BirthImage}
                roundedCircle
                width={35}
                height={35}
                className="me-2"
              />
              <div>
                <div className="text-light fw-semibold small">
                  <span className="color-white">{"Arvind"} </span> <span className="color-gray">&nbsp; 5 minutes ago</span>
                </div>
                <div className="text-secondary small">No message</div>
                <div className="color-gray comment-actions small mt-1">
                  Like · Reply
                </div>
              </div>
            </div>
            {/* ))} */}
          </div>
        </div>
      ))}
      {/* </Container> */}
    </div>
  );
};

export default MainContent;
