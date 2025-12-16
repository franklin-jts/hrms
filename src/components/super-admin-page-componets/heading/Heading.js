import "./Heading.css";

const Heading = ({ heading, buttonName, onClick }) => {
  return (
    <div>
      <div className="heading">
        <p>{heading}</p>
        <button onClick={() => onClick(true)}>{buttonName}</button>
      </div>
    </div>
  );
};

export default Heading;
