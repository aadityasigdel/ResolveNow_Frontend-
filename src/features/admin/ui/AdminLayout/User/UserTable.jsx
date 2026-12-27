import UserRow from "./UserRow";

const COLUMNS = ["ID", "Name", "Email", "Role", "Moderation", "Contact", "Actions"];

export default function UserTable({ users, onSwitch, onToggleBlock, currentUserId, disabled }) {
    const validUsers = Array.isArray(users) ? users.filter((user) => user != null && typeof user === "object") : [];

    if (validUsers.length === 0) {
        return (
            <div className="empty-state">
                <p className="text-lg">No users found.</p>
            </div>
        );
    }

    return (
        <table className="data-table data-table--interactive">
            <thead>
                <tr>
                    {COLUMNS.map((column) => (
                        <th key={column} scope="col">
                            {column}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {validUsers.map((user, index) => (
                    <UserRow
                        key={user?.user_id ? `user-${user.user_id}` : `user-idx-${index}`}
                        user={user}
                        onSwitch={onSwitch}
                        onToggleBlock={onToggleBlock}
                        currentUserId={currentUserId}
                        disabled={disabled}
                    />
                ))}
            </tbody>
        </table>
    );
}
