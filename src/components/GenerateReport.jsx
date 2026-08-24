import { useState } from "react";

export default function GenerateReportModal({
  isOpen,
  onClose,
  onGenerate,
}) {

  const [title, setTitle] = useState("");

  const [type, setType] = useState("Daily");

  if (!isOpen) return null;

  const handleSubmit = (e) => {

    e.preventDefault();

    onGenerate({
      title,
      type,
    });

    setTitle("");

    setType("Daily");

  };

  return (

    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8">

        <div className="flex items-center justify-between mb-6">

          <h1 className="text-3xl font-black text-cyan-800">
            Generate Report
          </h1>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-2xl"
          >
            ×
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* TITLE */}
          <div>

            <label className="block mb-2 font-semibold text-gray-700">

              Report Title

            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter report title"
              className="w-full border border-gray-300 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />

          </div>

          {/* REPORT TYPE */}
          <div>

            <label className="block mb-2 font-semibold text-gray-700">

              Report Type

            </label>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border border-gray-300 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >

              <option>
                Daily
              </option>

              <option>
                Weekly
              </option>

              <option>
                Monthly
              </option>

            </select>

          </div>

          {/* BUTTONS */}
          <div className="flex justify-end gap-4 pt-4">

            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-gray-200 hover:bg-gray-300 transition"
            >

              Cancel

            </button>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold transition"
            >

              Generate

            </button>

          </div>

        </form>

      </div>

    </div>

  );

}