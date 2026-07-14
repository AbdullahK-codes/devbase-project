const transformUser = (userObj) => {
  if (!userObj) return null;

  if (userObj.isActive === false) {
    return {
      _id: userObj._id,
      name: "Deleted User",
      isActive: false,
    };
  }

  return userObj;
};

const transformUsers = (usersArray) => {
  if (!Array.isArray(usersArray)) return usersArray;
  return usersArray.map(transformUser);
};

module.exports = {
  transformUser,
  transformUsers,
};
