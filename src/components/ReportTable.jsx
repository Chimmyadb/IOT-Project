import {
  FaDownload,
  FaTrash,
  FaFilePdf
} from "react-icons/fa";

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

            <th className="text-left">
              Date
            </th>

            <th className="text-left">
              Status
            </th>

            <th className="text-center">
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

                  {report.title}

                </td>

                <td>
                  {report.date}
                </td>

                <td>

                  <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold">

                    {report.status}

                  </span>

                </td>

                <td>

                  <div className="flex justify-center gap-3">

                    <button
                      onClick={() => downloadReport(report)}
                      className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-xl transition"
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