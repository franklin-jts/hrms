const getDayName = (val) => {
  let name = "";
  if (val == 1) {
    name = "mon";
  }
  if (val == 2) {
    name = "tue";
  }
  if (val == 3) {
    name = "wed";
  }
  if (val == 4) {
    name = "thi";
  }
  if (val == 5) {
    name = "fri";
  }
  if (val == 6) {
    name = "sat";
  }
  if (val == 7) {
    name = "sun";
  }
  return name;
};


export { getDayName }