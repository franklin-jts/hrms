import "./style.css";
import React from "react";
import { Link } from "react-router-dom";
// icon
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const card = ({ icon, heading, subHeading, routPath, switchBtn, onClick }) => {
  return (
    <div className="SettingCard" onClick={onClick}>
      <div className="SettingCard-item">
        <div className="SettingCard-icon">{icon}</div>
        <div className="SettingCard-body">
          <p>{heading}</p>
          <label>{subHeading}</label>
        </div>
        <div>{switchBtn || ""}</div>
      </div>
      {!switchBtn && switchBtn !== null && (
        <div className="SettingCard-Button">
          {switchBtn || onClick ? (
            <></>
          ) : (
            <Link to={routPath}>
              <ArrowForwardIcon className="btn-arrow" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default card;
