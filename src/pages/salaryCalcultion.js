import React, { useState } from "react";

export default function SalaryCalculator() {
  const [grossSalary, setGrossSalary] = useState(0);
  const [isYearly, setIsYearly] = useState(false);
  const [result, setResult] = useState(null);

  const calculateSalary = () => {
    const monthlyGross = isYearly ? grossSalary / 12 : grossSalary;

    const basic = monthlyGross * 0.4;
    const hra = monthlyGross * 0.2;
    const otherAllowances = monthlyGross * 0.3;
    const medical = monthlyGross * 0.1;

    const pf = basic * 0.12;
    const professionalTax = 200;
    const tds = monthlyGross * 0.05;

    const totalDeductions = pf + professionalTax + tds;
    const netSalary = monthlyGross - totalDeductions;

    setResult({
      grossMonthly: monthlyGross.toFixed(2),
      basic: basic.toFixed(2),
      hra: hra.toFixed(2),
      otherAllowances: otherAllowances.toFixed(2),
      medical: medical.toFixed(2),
      pf: pf.toFixed(2),
      professionalTax,
      tds: tds.toFixed(2),
      totalDeductions: totalDeductions.toFixed(2),
      netSalary: netSalary.toFixed(2),
    });
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-white shadow-md rounded-xl">
      <h2 className="text-xl font-bold mb-4">Salary Calculator</h2>

      <div className="mb-3">
        <label className="block mb-1 font-medium">Gross Salary</label>
        <input
          type="number"
          value={grossSalary}
          onChange={(e) => setGrossSalary(Number(e.target.value))}
          className="w-full border p-2 rounded"
          placeholder="Enter gross salary"
        />
      </div>

      <div className="mb-3 flex items-center gap-2">
        <input
          type="checkbox"
          checked={isYearly}
          onChange={(e) => setIsYearly(e.target.checked)}
        />
        <label>Is Yearly Salary?</label>
      </div>

      <button
        onClick={calculateSalary}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Calculate
      </button>

      {result && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-2">Salary Breakdown</h3>
          <ul className="space-y-1 text-sm">
            <li>Gross Monthly Salary: ₹{result.grossMonthly}</li>
            <li>Basic: ₹{result.basic}</li>
            <li>HRA: ₹{result.hra}</li>
            <li>Other Allowances: ₹{result.otherAllowances}</li>
            <li>Medical: ₹{result.medical}</li>
            <li>PF: ₹{result.pf}</li>
            <li>Professional Tax: ₹{result.professionalTax}</li>
            <li>TDS: ₹{result.tds}</li>
            <li>Total Deductions: ₹{result.totalDeductions}</li>
            <li className="font-bold text-green-700">Net Salary (Monthly): ₹{result.netSalary}</li>
          </ul>
        </div>
      )}
    </div>
  );
}
