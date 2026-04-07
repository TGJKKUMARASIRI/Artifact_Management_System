const check_permission = (required_permission) => {
  return (req, res, next) => {
    const user_permissions = req.user.permissions?.split(",") || [];

    // Normalize to array
    const required = Array.isArray(required_permission)
      ? required_permission
      : [required_permission];

    // Check if user has at least one of the required permissions
    const hasPermission = required.some((perm) =>
      user_permissions.includes(perm)
    );

    if (hasPermission) {
      return next();
    } else {
      return res
        .status(403)
        .json({ message: "You do not have permission to perform this action." });
    }
  };
};

module.exports = check_permission;