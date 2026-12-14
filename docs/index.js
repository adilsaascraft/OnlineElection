
import adminAuthPaths from "./adminAuth.swagger.js";
import adminPaths from "./admin.swagger.js";

const paths = {
  ...adminAuthPaths,
  ...adminPaths,
};

export default paths;
