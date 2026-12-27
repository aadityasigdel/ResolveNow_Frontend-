import NotificationCard from "./NotificationCard";

const NotificationsList = ({
    notifications = [],
    emptyMessage = "No notifications available",
    maxItems = 5,
    showDismiss = true,
}) => {
    const visibleNotifications = notifications.slice(0, maxItems);

    if (!notifications.length) {
        return (
            <div className="text-center py-8 font-ui text-muted">
                <p>{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="space-y-3">
                {visibleNotifications.map((notification, index) => (
                    <NotificationCard
                        key={
                            notification.id
                                ? `notif-${notification.id}`
                                : `notif-idx-${index}`
                        }
                        title={notification.title}
                        description={notification.description}
                        userName={notification.userName}
                        time={notification.time}
                        type={notification.type || "info"}
                        gradientFrom={notification.gradientFrom}
                        gradientTo={notification.gradientTo}
                        onDismiss={showDismiss && notification.onDismiss}
                    />
                ))}
            </div>
        </div>
    );
};

export default NotificationsList;
