"./style.css"
import React from 'react'
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link } from "react-router-dom";

const CardLink = ({
    icon,
    heading,
    subHeading,
    routPath,
    switchBtn,
    onClick,
  }) => {
    return (
      <div
        className="SettingCard"
        id="card-link"
        onClick={onClick}
        style={{ cursor: heading == "Logout" ? "pointer" : "", width: "100%" }}
      >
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

export default CardLink