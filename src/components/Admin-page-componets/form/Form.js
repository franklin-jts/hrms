import './form.css'


const inputs = [
  {
    name: "name",
    label: "Name",
    width: "50%",
    required: true,
  },
  { name: "jobTitle", label: "Job Title", width: "50%" },
  {
    name: "branch",
    label: "Branch",
    width: "50%",
    required: true,
  },
  { name: "department", label: "Department", width: "50%" },
  {
    name: "child",
    label: "mobile Number",
    required: true,
    child: [
      {
        name: "contry",
        label: "mobile Number",
        width: "20%",
        type: 2,
        value: ["+19", "+19"],
      },
      {
        name: "number",
        label: "mobile Number",
        width: "90%",
      },
    ],
  },
  {
    name: "loginOtp",
    label: "Login Otp",
    width: "100%",
    required: true,
  },
  {
    name: "gender",
    label: "Gender",
    width: "100%",
    type: 2,
    value: ["", "male", "female"],
  },
  { name: "officeEmailId", label: "Office Email ID", width: "100%" },

  {
    name: "dateOfJoining",
    label: "Date Of Joining",
    width: "100%",
    type: "date",
  },
  { name: "address", label: "Address", width: "100%", height: 100, type: 3 },
];

const Form = ({ inputs, width, getValue, values }) => {
  const handelChange = (e) => {
    const { name, value } = e.target;
    getValue((pv) => ({ ...pv, [name]: value }));
  };
  return (
    <div className="form">
      {inputs?.map((item, i) => (
        <div key={i} className="input" style={{ width: width }}>
          <label key={i}>
            <spam key={i} style={{ color: "red" }}>
              {item.required ? "*" : ""}
            </spam>
            {item.label}
          </label>
          {item.name === "child" ? (
            <div id="chi-input">
              {item?.child?.map((chi, i) => (
                <>
                  {chi?.type === 2 ? (
                    <>
                      <select
                        id="dropdown"
                        style={{ width: chi.width || null }}
                        name={chi.name}
                        onChange={handelChange}
                      >
                        {chi.value?.map((dv, i) => (
                          <option key={i} value={dv}>
                            {dv}
                          </option>
                        ))}
                      </select>
                    </>
                  ) : (
                    <>
                      <input
                        type={item.type || "text"}
                        style={{ width: chi.width || null }}
                        name={chi.name}
                        value={values[chi.name]}
                        onChange={handelChange}
                      />
                    </>
                  )}
                </>
              ))}
            </div>
          ) : (
            <>
              {item.type === 2 ? (
                <>
                  <select
                    id="dropdown"
                    style={{ width: item.width || null }}
                    name={item.name}
                    onChange={handelChange}
                  >
                    {item.value?.map((dv, i) => (
                      <option key={i} value={dv}>
                        {dv}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  {item.type === 3 ? (
                    <>
                      <textarea
                        name={item.name}
                        style={{
                          width: item.width || null,
                          height: item.height || null,
                        }}
                        value={values[item.name]}
                        onChange={handelChange}
                      />
                    </>
                  ) : (
                    <>
                      <input
                        type={item.type || "text"}
                        style={{ width: item.width || "" }}
                        name={item.name}
                        value={values[item.name]}
                        onChange={handelChange}
                      />
                    </>
                  )}
                </>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default Form