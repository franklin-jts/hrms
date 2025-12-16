import React, { useState } from "react";

const AuditReport = ({data}) => {
    // const [data] = useState({
    //     submittedQuestions: [
    //         {
    //             auditModelId: "4",
    //             userId: "20",
    //             branchId: "6",
    //             auditModelName: "Model One",
    //             created_on: "2025-03-14",
    //             auditQuestions: [
    //                 { type: "Text", label: "Office Employee Uniforms", rating: "", isFileUpload: true, value: "" },
    //                 { type: "Text", label: "Table cleanliness", rating: "0.0", isFileUpload: true, value: "" }
    //             ],
    //             questionAnswers: [
    //                 {
    //                     created_on: "2025-03-14",
    //                     answer: [
    //                         { labelAnswer: "qwtytdf", ratingAnswer: "3.5", fileName: "file1.jpg" },
    //                         { labelAnswer: "TVK", ratingAnswer: "3.5", fileName: "file2.jpg" }
    //                     ]
    //                 }
    //             ]
    //         }
    //     ]
    // });

    const downloadPDF = () => {
        window.print();
    };

    return (
        <div>
            <h2>Audit Report</h2>
            <button onClick={downloadPDF} style={styles.button}>
                Download as PDF
            </button>
            <div id="report">
                {data.submittedQuestions.map((audit, index) => (
                    <div key={index}>
                        <h3>Audit Model: {audit.auditModelName}</h3>
                        <p>Date: {audit.created_on}</p>
                        <table style={styles.table} className="audit-tbl">
                            <thead>
                                <tr>
                                    <th>Question</th>
                                    <th>Rating</th>
                                    <th>Answer</th>
                                    <th>File Name</th>
                                </tr>
                            </thead>
                            <tbody>
                                {audit.auditQuestions.map((question, qIndex) => {
                                    const answerData = audit.questionAnswers.flatMap(q => q.answer)
                                        .find(ans => ans.labelAnswer === question.label);

                                    return (
                                        <tr key={qIndex}>
                                            <td>{question.label}</td>
                                            <td>{question.rating || "N/A"}</td>
                                            <td>{answerData ? answerData.labelAnswer : "No Answer"}</td>
                                            <td>{answerData ? answerData.fileName || "No File" : "No File"}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    button: {
        padding: "10px 20px",
        margin: "10px 0",
        backgroundColor: "blue",
        color: "white",
        border: "none",
        cursor: "pointer"
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "20px",
        border: "1px solid black"
    },
    th: {
        backgroundColor: "#f2f2f2",
        padding: "8px",
        border: "1px solid black"
    },
    td: {
        padding: "8px",
        border: "1px solid black"
    }
};

export default AuditReport;
