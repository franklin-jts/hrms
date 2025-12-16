import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFDownloadLink,
  Image,
  Font,
} from "@react-pdf/renderer";

// import Logo from "../../assets/Images/jts_logo.jpg";
import FileLogo from "../../assets/Images/salary-slip.png";

import { totalAmountOfAllowance } from "../../services/commonServices";

const SalarySlipDocument = ({
  mainData,
  userDetails,
  month,
  companyDetails,
  earnedSalary,
  logo,
  companyName
}) => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {}
  const totalEarning = totalAmountOfAllowance(earnedSalary.staffDetails[0].allowanceList)
  const totalDeduction = totalAmountOfAllowance(earnedSalary.staffDetails[0].newAllowanceList)

  // https://static.vecteezy.com/system/resources/previews/047/656/219/non_2x/abstract-logo-design-for-any-corporate-brand-business-company-vector.jpg

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.pageWrapper}>
          <View style={styles.headerMain}>
            <View style={styles.headerLogo}>
              <Image style={styles.logo} src={logo} />
              <Text style={styles.title} >{companyName}</Text>
            </View>

            <Text style={styles.address}>
              {user.company_address}
            </Text>
          </View>

          <View style={styles.table}>
            {[
              [
                "Employee ID",
                userDetails[0]?.personalDetails?.empId,
                "Month",
                month,
              ],
              [
                "Employee Name",
                userDetails[0]?.full_name,
                "UAN",
                userDetails[0]?.personalDetails?.uanNumber,
              ],
              [
                "Date of Joining",
                userDetails[0]?.date_of_join,
                "PAN Number",
                userDetails[0]?.personalDetails?.panNumber,
              ],
              [
                "Designation",
                userDetails[0]?.job_title,
                "Total No. of Days",
                earnedSalary.staffDetails[0].salaryCountDays.totalDaysInMonth,
              ],
              [
                "Department",
                "-",
                "No. of Days Worked",
                earnedSalary.staffDetails[0].salaryCountDays.totalWorkingDays,
              ],
              ["Deputed At", "-", "LOP", "-"],
              [
                "Location",
                userDetails[0]?.addressDetails?.addressText
                  ? userDetails[0]?.addressDetails?.addressText
                  : "-",
                "Bank Account No",
                userDetails[0]?.bankDetails?.bankAccountNumber
                  ? userDetails[0]?.bankDetails?.bankAccountNumber
                  : "-",
              ],
            ].map((row, i) => (
              <View key={i} style={styles.row}>
                {row.map((cell, j) => (
                  <Text key={j} style={styles.cell}>
                    {cell}
                  </Text>
                ))}
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Earnings & Deductions</Text>
          <View style={styles.table}>
            <View style={styles.row}>
              <Text style={styles.cell}>Earnings</Text>
              <Text style={styles.cell}>Deductions</Text>
            </View>
            {[
              [
                "Basic",
                mainData?.basicPay,
                "Provident Fund",
                mainData?.employeePf,
              ],
              ["DRA", "-", "ESI", mainData?.employeePf],
              [
                "HRA",
                mainData?.hraPay,
                "Professional Tax",
                mainData?.professionalTax,
              ],
              ["Conveyance", "-", "Deduction (if any)", "-"],
              ["Medical Allowance", "-", "Insurance", "-"],
              ["Special Allowance", "-", "", ""],
              [
                "Incentives",
                earnedSalary.staffDetails[0].salaryCountDays.incentiveAmount
                  ? earnedSalary.staffDetails[0].salaryCountDays.incentiveAmount
                  : "-",
                "",
                "",
              ],
              ["Arrears", "-", "", ""],
              ["Allowance", "-", "", ""],
              ["Statutory Bonus", "-", "", ""],
              ["Variable Pay", "-", "", ""],
              ["Attendance Bonus", "-", "", ""],
              ["Earned Leave", "-", "", ""],
            ].map((row, i) => (
              <View key={i} style={styles.row}>
                <Text style={styles.cell}>{row[0]}</Text>
                <Text style={styles.cell}>{row[1]}</Text>
                <Text style={styles.cell}>{row[2]}</Text>
                <Text style={styles.cell}>{row[3]}</Text>
              </View>
            ))}
            <View style={styles.row}>
              <Text style={styles.cell}>Total Earnings</Text>
              <Text style={styles.cell}>{totalEarning ? totalEarning : "-"} </Text>
              <Text style={styles.cell}>Total Deduction</Text>
              <Text style={styles.cell}>{totalDeduction ? totalDeduction : "-"}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.cell}></Text>
              <Text style={styles.cell}></Text>
              <View style={styles.cell}>
                <Text>Net Pay:</Text>
              </View>
              <View style={styles.cell}>
                <Text>{mainData?.netSalary}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={[styles.cell, styles.center, styles.bold]}>
                This is a System generated payslip hence, it does not require a
                signature
              </Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

const styles = StyleSheet.create({
  page: {
    padding: 15,
    fontSize: 10,
  },

  pageWrapper: {
    padding: "15px 0",
    fontSize: 10,
    borderWidth: 1,
    borderColor: "black",
    minHeight: "100%",
  },

  headerMain: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  headerLogo: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,  // half of width/height → circle ban jayega
    marginRight: 10,   // Text se thoda gap
  },


  address: {
    fontSize: 10,
    color: "blue",
    fontWeight: "bold",
  },

  flexHeader: {
    display: "flex",
    flexDirection: "column",
    alignItems: "left",
    gap: "4px",
  },

  title: {
    fontSize: 20,
    color: "blue",
    fontWeight: "bold",
  },

  table: {
    borderWidth: 1,
    borderColor: "black",
    marginTop: 5,
  },

  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "black",
  },

  cell: {
    padding: 4,
    borderRightWidth: 1,
    borderColor: "black",
    flex: 1,
  },

  halfCell: {
    flex: 0.5,
  },

  sectionTitle: {
    marginTop: 6,
    marginBottom: 2,
    fontWeight: "bold",
  },

  center: {
    textAlign: "center",
  },

  bold: {
    fontWeight: "bold",
  },

  fontSize25: {
    fontSize: 25,
  },
});

export default SalarySlipDocument;
