import { FaBuilding, FaChartBar, FaCog, FaFileAlt, FaTachometerAlt, FaUsers } from "react-icons/fa";
import { MdAnalytics } from "react-icons/md";
import { TbFlag3 } from "react-icons/tb";

const SIDEBAR_MENU = [
    { id: 1, path: "/admin/dashboard", icon: FaTachometerAlt, name: "Dashboard" },
    { id: 2, path: "/admin/complaint", icon: FaFileAlt, name: "Complaints" },
    { id: 3, path: "/admin/user", icon: FaUsers, name: "Users" },
    { id: 4, path: "/admin/analytics", icon: MdAnalytics, name: "Analytics" },
    { id: 5, path: "/admin/logs", icon: FaChartBar, name: "Logs" },
    { id: 6, path: "/admin/flags", icon: TbFlag3, name: "Moderation" },
    { id: 7, path: "/admin/organizations/verification", icon: FaBuilding, name: "Organizations" },
    { id: 8, path: "/admin/setting", icon: FaCog, name: "Settings" },
];

export default SIDEBAR_MENU;
