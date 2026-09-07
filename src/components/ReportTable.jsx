import {
  FaDownload,
  FaTrash,
  FaFilePdf,
} from "react-icons/fa";

function formatDateField(report) {
  const candidates = [
    report.date,
    report.created_at,
    report.created,
    report.timestamp,
    report.createdAt,
    report.date_created,
  ];

  for (let v of candidates) {
    if (!v && v !== 0) continue;
    // numeric timestamp (seconds)
    if (typeof v === "number") {
      const asMs = String(v).length === 10 ? v * 1000 : v;
      const d = new Date(asMs);
      if (!isNaN(d)) return d.toLocaleString();
    }

    // ISO string
    try {
      const d = new Date(v);
      if (!isNaN(d)) return d.toLocaleString();
    } catch (e) {}

    // fallback display
    if (typeof v === "string" && v.trim()) return v;
  }

  return "-";
}

function formatStatusField(report) {
  const candidates = [
    report.status,
    report.status_display,
    report.state,
    report.report_status,
    report.approval,
    report.type,
    report.report_type,
  ];

  for (let s of candidates) {
    if (!s && s !== 0) continue;
    if (typeof s === "string") {
      const txt = s.trim();
      if (txt) return txt.charAt(0).toUpperCase() + txt.slice(1);
    }
    if (typeof s === "object") {
      // try common display fields
      const val = s.name || s.label || s.type || s.value;
      if (val) return String(val);
    }
    if (typeof s === "number") return String(s);
  }

  return "-";
}

function formatTypeField(report) {
  const candidates = [
    report.type,
    report.report_type,
    report.type_display,
    report.category,
  ];

  for (let s of candidates) {
    if (!s && s !== 0) continue;
    if (typeof s === "string") {
      const txt = s.trim();
      if (txt) return txt.charAt(0).toUpperCase() + txt.slice(1);
    }
    if (typeof s === "object") {
      const val = s.name || s.label || s.type || s.value;
      if (val) return String(val);
    }
  }

  // fallback: try to find words in the JSON
  try {
    const j = JSON.stringify(report).toLowerCase();
    if (j.includes("daily")) return "Daily";
    if (j.includes("weekly")) return "Weekly";
    if (j.includes("monthly")) return "Monthly";
  } catch (e) {}

  return "-";
}

function formatTitle(report) {
  if (!report) return "-";

  const candidates = [
    report.title,
    report.name,
    report.report_name,
    report.file_name,
    report.filename,
    report.document?.name,
    report.file?.name,
  ];

  for (let t of candidates) {
    if (t && typeof t === "string" && t.trim()) return t.trim();
    if (t && typeof t === "object") {
      const v = t.name || t.title || t.value;
      if (v) return String(v);
    }
  }

  // deep-search the report object for a filename or URL (prefer .pdf)
  const isFileString = (s) => typeof s === 'string' && /\.(pdf|docx|xlsx|csv)(\?|$)/i.test(s);

  const findString = (obj) => {
    if (!obj) return null;
    if (typeof obj === 'string') {
      if (isFileString(obj)) return obj;
      return null;
    }
    if (typeof obj !== 'object') return null;
    for (const key of Object.keys(obj)) {
      try {
        const val = obj[key];
        if (typeof val === 'string' && isFileString(val)) return val;
        if (typeof val === 'object') {
          const found = findString(val);
          if (found) return found;
        }
      } catch (e) {
        continue;
      }
    }
    return null;
  };

  const fileMatch = findString(report);
  if (fileMatch) {
    const last = fileMatch.split('/').pop().split('?')[0];
    if (last) return last;
  }

  // final fallback: use Report #id and type
  const typeLabel = formatTypeField(report);
  return `Report #${report.id || '??'}${typeLabel && typeLabel !== '-' ? ` — ${typeLabel}` : ''}`;
}

export default function ReportTable({
  reports,
  downloadReport,
  deleteReport,
}) {

  return (

    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">

      <table className="w-full">

        <thead className="bg-cyan-700 text-white">

          <tr>

            <th className="p-5 text-left">
              Report
            </th>

            <th className="p-5 text-left">
              Type
            </th>

            <th className="p-5 text-left">
              Date
            </th>

            <th className="p-5 text-left">
              Status
            </th>

            <th className="p-5 text-center">
              Actions
            </th>

          </tr>

        </thead>

        <tbody>

          {
            reports.map((report) => (

              <tr
                key={report.id}
                className="border-b hover:bg-cyan-50 transition"
              >

                <td className="p-5 flex items-center gap-3">

                  <FaFilePdf className="text-red-500 text-xl" />

                  <div>
                    <div>{formatTitle(report)}</div>
                    <button
                      onClick={() => console.log('report debug:', report)}
                      className="text-xs text-gray-400 mt-1 hover:text-gray-600"
                      type="button"
                    >
                      View raw
                    </button>
                  </div>

                </td>

                <td className="p-5">
                  {formatTypeField(report)}
                </td>

                <td className="p-5">
                  {formatDateField(report)}
                </td>

                <td className="p-5">

                  <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold">

                    {formatStatusField(report)}

                  </span>

                </td>

                <td className="p-5">

                  <div className="flex justify-center gap-3">


                    <button
                      onClick={() => downloadReport(report)}
                      className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-xl transition"
                      title="Download"
                    >
                      <FaDownload />
                    </button>

                    <button
                      onClick={() => deleteReport(report.id)}
                      className="bg-red-500 hover:bg-red-600 text-white p-3 rounded-xl transition"
                    >

                      <FaTrash />

                    </button>

                  </div>

                </td>

              </tr>

            ))
          }

        </tbody>

      </table>

    </div>

  );

}