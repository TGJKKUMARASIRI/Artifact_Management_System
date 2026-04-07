const Artifact_Category = require("../models/catagory");

const check_category_permission = (requiredPermissionPrefix) => {
  return async (req, res, next) => {
    try {
      // Assuming req.body or req.query contains the catagory_id
      const { catagory_id } = req.body;

      if (!catagory_id) {
        return res.status(400).json({ error: "catagory_id is required." });
      }

      // Fetch the category name based on catagory_id
      const category = await Artifact_Category.findByPk(catagory_id);

      if (!category) {
        return res.status(404).json({ error: "Artifact category not found." });
      }

      // Build the required permission dynamically
      const requiredPermission = `${requiredPermissionPrefix}_${category.catagory_name.toLowerCase()}`;

      // Extract user permissions (from req.user added by auth middleware)
      const userPermissions = req.user.permissions?.split(",") || [];

      // Check if the user has the required permission
      if (userPermissions.includes(requiredPermission)) {
        return next();
      }

      // Debug logs 
      console.log("User:", req.user); 
      console.log("User Permissions:", req.user.permissions); 
      console.log("Category:", category); 
      console.log("Required Permission:", requiredPermission); 
      console.log("User Permissions Array:", userPermissions);

      return res.status(403).json({ error: "Permission denied for this category." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error while checking permissions." });
    }
  };
};

module.exports = { check_category_permission };
