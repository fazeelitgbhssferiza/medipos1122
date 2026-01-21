"use client";

import React, { useEffect, useState } from "react";
import { apiRequest } from "./../../authservice/api";
import { Trash2 } from "lucide-react";

const TestUpdateModal = ({ onClose, testId }) => {
  const [patients, setPatients] = useState([]);
  const [testTemplates, setTestTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    patient: "",
    age: "",
    gender: "",
    doctor: "",
    date: "",
    mobile: "",
    status: "Pending",
    paymentStatus: "Pending",
    tests: [], // array of { testName, parameters: [] }
    fee: 0,
    discount: 0,
    totalfee: 0,
  });

  const [successModal, setSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState({ show: false, message: "" });

  // ================= FETCH PATIENTS & TEST TEMPLATES =================
  useEffect(() => {
    apiRequest("/patients").then((res) => res?.success && setPatients(res.data));
    apiRequest("/testParameters").then((res) => res?.success && setTestTemplates(res.data));
  }, []);

  // ================= FETCH TEST BY ID =================
  useEffect(() => {
    if (!testId) return;
    setLoading(true);

    apiRequest(`/tests/${testId}`)
      .then((res) => {
        if (res?.success && res.data) {
          const data = res.data;
          const totalFee = data.tests.reduce(
            (sum, t) => sum + t.parameters.reduce((pSum, p) => pSum + Number(p.cost || 0), 0),
            0
          );

          setForm({
            patient: data.patient,
            age: data.age,
            gender: data.gender,
            doctor: data.doctor,
            date: data.date ? data.date.slice(0, 10) : "",
            mobile: data.mobile,
            status: data.status,
            paymentStatus: data.paymentStatus,
            tests: data.tests.map((t) => ({
              testName: t.testName,
              parameters: t.parameters.map((p) => ({
                ...p,
              })),
            })),
            fee: totalFee,
            discount: data.discount,
            totalfee: Math.max(totalFee - data.discount, 0),
          });
        } else {
          setErrorModal({ show: true, message: "Failed to fetch test data." });
        }
      })
      .catch((err) => setErrorModal({ show: true, message: err.message || "Error fetching test." }))
      .finally(() => setLoading(false));
  }, [testId]);

  // ================= ADD NEW TEST =================
  const handleAddTest = async (templateId) => {
    if (form.tests.some((t) => t.testName === templateId)) return;

    try {
      const res = await apiRequest(`/tests/${templateId}`);
      if (res?.success && res.data) {
        const newTest = {
          testName: res.data.name,
          parameters: res.data.parameters.map((p) => ({
            parameterId: p._id,
            parameter: p.name,
            min: p.min || "",
            max: p.max || "",
            unit: p.unit || "",
            cost: p.cost || 0,
            duration: p.duration || "",
            result: "",
          })),
        };

        const updatedTests = [...form.tests, newTest];
        const totalFee = updatedTests.reduce(
          (sum, t) => sum + t.parameters.reduce((pSum, p) => pSum + Number(p.cost || 0), 0),
          0
        );

        setForm((prev) => ({ ...prev, tests: updatedTests, fee: totalFee, totalfee: Math.max(totalFee - prev.discount, 0) }));
      }
    } catch (err) {
      setErrorModal({ show: true, message: err.message || "Error fetching test template." });
    }
  };

  // ================= HANDLE PARAMETER CHANGE =================
  const handleParamChange = (testIdx, paramIdx, key, value) => {
    const updatedTests = [...form.tests];
    updatedTests[testIdx].parameters[paramIdx][key] = value;

    const totalFee = updatedTests.reduce(
      (sum, t) => sum + t.parameters.reduce((pSum, p) => pSum + Number(p.cost || 0), 0),
      0
    );

    setForm((prev) => ({ ...prev, tests: updatedTests, fee: totalFee, totalfee: Math.max(totalFee - prev.discount, 0) }));
  };

  const handleDiscountChange = (value) => {
    const discount = Number(value) || 0;
    setForm((prev) => ({ ...prev, discount, totalfee: Math.max(prev.fee - discount, 0) }));
  };

  const removeParameter = (testIdx, paramIdx) => {
    const updatedTests = [...form.tests];
    updatedTests[testIdx].parameters.splice(paramIdx, 1);
    if (updatedTests[testIdx].parameters.length === 0) updatedTests.splice(testIdx, 1);

    const totalFee = updatedTests.reduce(
      (sum, t) => sum + t.parameters.reduce((pSum, p) => pSum + Number(p.cost || 0), 0),
      0
    );

    setForm((prev) => ({ ...prev, tests: updatedTests, fee: totalFee, totalfee: Math.max(totalFee - prev.discount, 0) }));
  };

  // ================= HANDLE SUBMIT =================
  const handleSubmit = async () => {
    if (!testId) return;

    if (form.mobile.length !== 11) {
      setErrorModal({ show: true, message: "Mobile number must be 11 digits." });
      return;
    }

    try {
      const res = await apiRequest(`/tests/updateTest/${testId}`, { method: "PUT", data: form });
      res?.success ? setSuccessModal(true) : setErrorModal({ show: true, message: res.message || "Failed to update test." });
    } catch (err) {
      setErrorModal({ show: true, message: err.message || "Failed to update test." });
    }
  };

  if (loading) return <div className="text-center p-6">Loading...</div>;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* HEADER */}
          <div className="bg-teal-600 text-white p-6 flex justify-between">
            <h2 className="text-xl font-bold">Update Lab Test Report</h2>
            <button onClick={onClose}>✕</button>
          </div>

          <form className="p-6 space-y-6" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            {/* PATIENT INFO */}
            <section className="grid md:grid-cols-3 gap-4">
              {["patient", "age", "gender", "doctor", "date", "mobile"].map((key) => (
                <div key={key}>
                  <label className="label">{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                  {key === "gender" ? (
                    <select className="input" value={form.gender} onChange={(e) => setForm(prev => ({ ...prev, gender: e.target.value }))}>
                      <option value="">Select</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  ) : key === "patient" ? (
                    <select className="input" value={form.patient} onChange={(e) => setForm(prev => ({ ...prev, patient: e.target.value }))}>
                      <option value="">Select Patient</option>
                      {patients.map((p) => <option key={p._id} value={p.name}>{p.name}</option>)}
                    </select>
                  ) : (
                    <input type={key === "date" ? "date" : "text"} className="input" value={form[key]} onChange={(e) => setForm(prev => ({ ...prev, [key]: e.target.value }))} />
                  )}
                </div>
              ))}
            </section>

            {/* TEST NAME SELECT */}
            <section className="mt-4 md:w-1/3">
              <label className="label">Add Test</label>
              <select className="input" onChange={(e) => handleAddTest(e.target.value)}>
                <option value="">Select Test Template</option>
                {testTemplates.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </section>

            {/* TEST PARAMETERS */}
            <section className="mt-4">
              {form.tests.map((test, testIdx) => (
                <div key={test.testName} className="border rounded-lg p-4 mb-4">
                  <h3 className="font-bold text-teal-600 mb-2">{test.testName}</h3>
                  <table className="w-full border text-sm text-center">
                    <thead className="bg-gray-100">
                      <tr>
                        {["Parameter", "Min", "Max", "Unit", "Cost", "Duration", "Result", "Action"].map(h => (<th key={h} className="border p-2">{h}</th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {test.parameters.map((p, paramIdx) => (
                        <tr key={paramIdx}>
                          <td className="border p-1"><input className="table-input" value={p.parameter} onChange={(e) => handleParamChange(testIdx, paramIdx, "parameter", e.target.value)} /></td>
                          <td className="border p-1"><input className="table-input" value={p.min} onChange={(e) => handleParamChange(testIdx, paramIdx, "min", e.target.value)} /></td>
                          <td className="border p-1"><input className="table-input" value={p.max} onChange={(e) => handleParamChange(testIdx, paramIdx, "max", e.target.value)} /></td>
                          <td className="border p-1"><input className="table-input" value={p.unit} onChange={(e) => handleParamChange(testIdx, paramIdx, "unit", e.target.value)} /></td>
                          <td className="border p-1"><input type="number" className="table-input" value={p.cost} onChange={(e) => handleParamChange(testIdx, paramIdx, "cost", e.target.value)} /></td>
                          <td className="border p-1"><input className="table-input" value={p.duration} onChange={(e) => handleParamChange(testIdx, paramIdx, "duration", e.target.value)} /></td>
                          <td className="border p-1"><input className="table-input" value={p.result} onChange={(e) => handleParamChange(testIdx, paramIdx, "result", e.target.value)} /></td>
                          <td className="border p-1 text-center"><Trash2 size={18} className="text-red-500 cursor-pointer mx-auto" onClick={() => removeParameter(testIdx, paramIdx)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </section>

            {/* COST & STATUS */}
            <section className="grid md:grid-cols-3 gap-4 mt-2">
              <div><label className="label">Fee</label><input className="input" type="number" value={form.fee} disabled /></div>
              <div><label className="label">Discount</label><input className="input" type="number" value={form.discount} onChange={(e) => handleDiscountChange(e.target.value)} /></div>
              <div><label className="label">Total Fee</label><input className="input bg-gray-100" value={form.totalfee} disabled /></div>
            </section>

            <section className="grid md:grid-cols-2 gap-4 mt-2">
              <div>
                <label className="label">Test Status</label>
                <select
                  className="input"
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="label">Payment Status</label>
                <select
                  className="input"
                  value={form.paymentStatus}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, paymentStatus: e.target.value }))
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </section>


            {/* FOOTER */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={onClose} className="border px-4 py-2 rounded">Cancel</button>
              <button type="submit" className="bg-teal-600 text-white px-5 py-2 rounded">Update Report</button>
            </div>
          </form>
        </div>
      </div>

      {/* SUCCESS MODAL */}
      {successModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[10000]">
          <div className="bg-white rounded-xl p-6 w-[350px] text-center">
            <h3 className="text-green-600 text-xl font-bold mb-2">Success</h3>
            <p className="mb-4">Test updated successfully.</p>
            <button onClick={() => setSuccessModal(false)} className="px-4 py-2 bg-teal-600 text-white rounded">OK</button>
          </div>
        </div>
      )}

      {/* ERROR MODAL */}
      {errorModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[10000]">
          <div className="bg-white rounded-xl p-6 w-[350px] text-center">
            <h3 className="text-red-600 text-xl font-bold mb-2">Error</h3>
            <p className="mb-4">{errorModal.message}</p>
            <button onClick={() => setErrorModal({ show: false, message: "" })} className="px-4 py-2 bg-red-600 text-white rounded">Close</button>
          </div>
        </div>
      )}

      <style>{`
        .input { height: 40px; border: 2px solid #14b8a6; border-radius: 6px; padding: 0 10px; font-size: 14px; width: 100%; }
        .label { font-size: 14px; font-weight: bold; margin-bottom: 4px; display: block; }
        .table-input { width: 100%; padding: 4px; border: 1px solid #ccc; border-radius: 4px; }
      `}</style>
    </>
  );
};

export default TestUpdateModal;
