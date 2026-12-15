
import adminAuthPaths from "./adminAuth.swagger.js";
import adminPaths from "./admin.swagger.js";

import userAuthPaths from "./userAuth.swagger.js";
import userPaths from "./user.swagger.js";

import adminUserPaths from "./adminUser.swagger.js";

const paths = {
  ...adminAuthPaths,
  ...adminPaths,
  ...userAuthPaths,
  ...userPaths,
  ...adminUserPaths,
};

export default paths;
