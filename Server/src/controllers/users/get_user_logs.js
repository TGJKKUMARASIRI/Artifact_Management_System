const user_log = require('../../models/user_log');
const admin_log = require('../../models/admin_log');
const Users = require('../../models/Users');

const get_user_logs = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Fetching logs for user ID:", id);

        // Verify user exists
        const user = await Users.findOne({ where: { user_id: id } });
        console.log("User object found:", user ? "Yes" : "No");
        
        if (!user) {
            console.log("Returning 404 because user not found for ID:", id);
            return res.status(404).json({ message: "User not found" });
        }

        // Fetch logs
        const userLogs = await user_log.findAll({
            where: { user_id: id },
            order: [['timestamp', 'DESC']]
        });

        const adminLogs = await admin_log.findAll({
            where: { user_id: id },
            order: [['timestamp', 'DESC']]
        });

        const combinedLogs = [
            ...userLogs.map(log => ({
                log_id: `user_${log.user_log_id}`,
                source: "App",
                action: log.action,
                action_detail: log.action_detail,
                timestamp: log.timestamp
            })),
            ...adminLogs.map(log => ({
                log_id: `admin_${log.admin_log_id}`,
                source: "Admin",
                action: log.action,
                action_detail: log.action_detail,
                timestamp: log.timestamp
            }))
        ];

        // Sort combined logs by timestamp desc
        combinedLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        res.json({
            userName: user.name,
            email: user.email,
            total: combinedLogs.length,
            logs: combinedLogs
        });
    } catch (err) {
        console.error("Failed to fetch user logs:", err);
        res.status(500).json({ message: "Error fetching user logs", err });
    }
};

module.exports = get_user_logs;