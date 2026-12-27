import { useEffect, useState } from "react";
import { FaBullhorn, FaCalendarAlt, FaChartBar, FaSpinner } from "react-icons/fa";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData.js";
import Navbar from "../../../widgets/navigation/Navbar";

export default function Announcement() {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();
    const [reports, setReports] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (token) {
            fetchData(import.meta.env.VITE_API_BASE_URL + "/api/user/reports", token);
        }
    }, [fetchData, token]);

    useEffect(() => {
        if (result?.success) {
            setReports(result.snapshots || []);
            setError(null);
        } else if (responseError) {
            setError(responseError);
        }
    }, [result, responseError]);

    const getReportTitle = (typeId) => {
        switch (typeId) {
            case 1: return "Most Voted Complaints";
            case 2: return "Fastest Resolved Complaints";
            case 3: return "Most Declined Complaints";
            case 4: return "Top Resolving Organizations";
            default: return "Official Report";
        }
    };

    const getSnapshotPayload = (snapshotData) => {
        if (!snapshotData) return null;

        if (typeof snapshotData === "string") {
            try {
                const parsed = JSON.parse(snapshotData);
                return parsed && typeof parsed === "object" ? parsed : null;
            } catch {
                return null;
            }
        }

        return typeof snapshotData === "object" && !Array.isArray(snapshotData)
            ? snapshotData
            : null;
    };

    const getReportRows = (report) => {
        if (Array.isArray(report?.snapshot_data)) return report.snapshot_data;

        const payload = getSnapshotPayload(report?.snapshot_data);
        return Array.isArray(payload?.rows) ? payload.rows : [];
    };

    const renderReportData = (report) => {
        const data = getReportRows(report);
        if (data.length === 0) return <p className="text-secondary p-4">No data available for this period.</p>;

        return (
            <div className="overflow-x-auto mt-4 rounded-xl border border-border">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            {(report.report_type_id === 1 || report.report_type_id === 2 || report.report_type_id === 3) && (
                                <th>Complaint</th>
                            )}
                            {report.report_type_id === 1 && (
                                <th className="text-right">Votes</th>
                            )}
                            {report.report_type_id === 2 && (
                                <th className="text-right">Time Taken</th>
                            )}
                            {report.report_type_id === 3 && (
                                <>
                                    <th>Reporter</th>
                                    <th>Decline Info</th>
                                </>
                            )}
                            {report.report_type_id === 4 && (
                                <>
                                    <th>Resolver</th>
                                    <th className="text-right">Solved Count</th>
                                </>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item, idx) => (
                            <tr key={idx}>
                                <td className="font-semibold text-primary">{idx + 1}</td>
                                {report.report_type_id === 1 && (
                                    <>
                                        <td className="truncate max-w-[200px]">{item.title}</td>
                                        <td className="text-right text-accent font-bold">{item.total_votes}</td>
                                    </>
                                )}
                                {report.report_type_id === 2 && (
                                    <>
                                        <td className="truncate max-w-[200px]">{item.title}</td>
                                        <td className="text-right text-status-success-text font-bold">{Math.round(item.resolve_hours)} hrs</td>
                                    </>
                                )}
                                {report.report_type_id === 3 && (
                                    <>
                                        <td className="truncate max-w-[200px]">{item.complaint_title || item.title || item.organization_name}</td>
                                        <td>
                                            <span className="text-primary block">{item.reporter_name || item.organization_name || "N/A"}</span>
                                        </td>
                                        <td>
                                            <div className="callout callout--danger">
                                                <p className="font-bold">{item.decline_message || `${item.declined_complaints || 0} declined complaint(s)`}</p>
                                                {item.organization_name && <p className="mt-1 opacity-75 italic">- {item.organization_name}</p>}
                                            </div>
                                        </td>
                                    </>
                                )}
                                {report.report_type_id === 4 && (
                                    <>
                                        <td>{item.organization_name || item.user_name || "N/A"}</td>
                                        <td className="text-right text-link font-bold">{item.solved_count ?? item.resolved_count ?? 0}</td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="app-shell">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <main className="page-container">
                <div className="mb-10 text-center">
                    <h1 className="page-title flex items-center justify-center gap-3">
                        <FaBullhorn className="text-accent" />
                        Official Announcements
                    </h1>
                    <p className="text-secondary mt-3 text-lg">
                        Latest reports and insights generated by the administration
                    </p>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-secondary">
                        <div className="spinner mb-4" />
                        <p>Loading announcements...</p>
                    </div>
                ) : error ? (
                    <div className="alert-danger p-6 text-center">
                        <p>{error}</p>
                    </div>
                ) : reports.length === 0 ? (
                    <div className="panel p-12 text-center text-secondary">
                        <FaChartBar className="text-5xl mx-auto mb-4 text-muted opacity-60" />
                        <p className="text-xl text-primary font-semibold">No announcements available yet.</p>
                        <p className="text-sm mt-2">Reports generated by admins will appear here.</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {reports.map((report) => (
                            (() => {
                                const payload = getSnapshotPayload(report.snapshot_data);
                                const reportName = payload?.reportName || getReportTitle(report.report_type_id);
                                return (
                            <div
                                key={report.snapshot_id}
                                className="panel transition-transform hover:-translate-y-1 duration-300"
                            >
                                <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-recessed">
                                    <div className="flex items-center gap-3">
                                        <div className="icon-badge">
                                            <FaChartBar className="text-xl" />
                                        </div>
                                        <div>
                                            <h2 className="font-display text-2xl font-bold text-primary mt-1">
                                                {reportName}
                                            </h2>
                                            {report.period_start && report.period_end ? (
                                                <p className="text-sm text-secondary flex items-center gap-1 mt-1">
                                                    Period: {new Date(report.period_start).toLocaleDateString()} - {new Date(report.period_end).toLocaleDateString()}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-secondary bg-control px-4 py-2 rounded-full border border-border">
                                        <FaCalendarAlt className="text-link" />
                                        Generated: {new Date(report.generated_at).toLocaleString()}
                                    </div>
                                </div>
                                <div className="p-6">
                                    {renderReportData(report)}
                                </div>
                            </div>
                                );
                            })()
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
