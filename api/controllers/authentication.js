const bcrypt = require("bcrypt");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const Account = require("../models/Account");
const authServices = require("../services/auth");
const mailService = require("../services/mail");
const accountService = require("../services/account");

exports.signup = async (req, res, next) => {
  try {

    let messages = []

    // CREATE OR UPDATE USER

    let user = await User.findOne({ email : req.body.email });

    if(user) {

      const account = await Account.findOne({ "users.user": user.id, "users.roles": { $all: ["admin"] } });
      
      if(account) throw { code: 409, message: "an account already exists for this user" };
      
      else {
        // update user's password
        const isPasswordStrong = authServices.isPasswordStrong(req.body.password);
        if (!isPasswordStrong) throw { code: 400, message: "password is not strong enough", errors: { NOT_STRONG_ENOUGH: "password is not strong enough" } };
        const hashedPassword = bcrypt.hashSync(req.body.password, 10);
        user.password = hashedPassword;

        await User.findOneAndUpdate(
          { _id: user.id },
          { $set: { password: hashedPassword } },
          { new: true }
        );
      }
    }
    else {
      user = new User({
        ...req.body,
        roles: ["user"],
      });
      await user.save();
      messages.push("user created")
    }

    // CREATE ACCOUNT

    const userAccount = {
      user: user.id,
      roles: ["user", "admin"],
    };
    const activity = accountService.createActivity("account", {account: "created"});

    const account = new Account({
      users: [userAccount],
      name: req.body.firstname + " " + req.body.lastname,
      activity: [activity]
    });

    const saveAccount = await account.save();
    if (!saveAccount)
      throw { code: 500, message: "error while saving account" };

    

    // SEND EMAIL

    const recipient =
      process.env.NODE_ENV === "dev"
        ? process.env.DEFAULT_RECIPIENT
        : req.body.email;

    mailService.sendMailWithTemplate(
      recipient,
      { dashboardLink: process.env.FRONT_URL_DEV },
      "new-account"
    );

    messages.push("account created")
    res.status(201).json({ message: messages.join(", ")});
  } 
  catch (error) {
      const code = error.code || 500;
      const errors = error.errors || {};
      const message = error.message || "error while signup";
      res.status(code).json({ message: message, errors: errors});
  }
};

exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) throw { code: 401, message: "authentication failed" };

    const isTokenValid = await bcrypt.compare(req.body.password, user.password);
    if (!isTokenValid) throw { code: 401, message: "authentication failed" };

    const accounts = await Account.find({ "users.user": user.id });
    if (accounts.length < 1) throw { code: 401, message: "authentication failed, no account" };

    const token = jwt.sign(
      {
        user: user,
      },
      process.env.TOKEN_SECRET,
      { expiresIn: process.env.TOKEN_VALIDITY }
    );

    const refreshToken = jwt.sign(
      { userData: user },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_VALIDITY }
    );

    res.status(200).json({
      user: user,
      accounts: accounts,
      token: token,
      refreshToken: refreshToken,
    });
  } catch (error) {
    const code = error.code || 500;
    const message = error.message || "error while login";
    res.status(code).json({ message: message });
  }
};

exports.dashboardLogin = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) throw { code: 401, message: "authentication failed" };

    const isTokenValid = await bcrypt.compare(req.body.password, user.password);
    if (!isTokenValid) throw { code: 403, message: "authentication failed" };

    const isKapMaster = user.roles.includes("kapmaster");
    if (!isKapMaster) throw { code: 403, message: "authentication failed" };

    const token = jwt.sign(
      {
        user: user,
      },
      process.env.TOKEN_SECRET,
      { expiresIn: process.env.TOKEN_VALIDITY }
    );

    const refreshToken = jwt.sign(
      { userData: user },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_VALIDITY }
    );

    res.status(200).json({
      user: user,
      token: token,
      refreshToken: refreshToken,
    });
  } catch (error) {
    const code = error.code || 500;
    const message = error.message || "error while login";
    res.status(code).json({ message: message });
  }
}

exports.sendResetPassword = async (req, res, next) => {
  const email = req.body.email;
  if (!email) return res.status(400).json({ message: "email is missing" });

  try {
    const user = await User.findOne({ email: email });
    if (!user) throw { code: 400, message: "user not found" };

    // create new short token
    const shortToken = jwt.sign(
      { user: user },
      process.env.TOKEN_RESET_PASSWORD_SECRET,
      { expiresIn: process.env.TOKEN_RESET_PASSWORD_VALIDITY }
    );

    // create url
    const url = `${process.env.FRONT_RESET_PASSWORD_URL}/?token=${shortToken}`;

    // send mail
    const recipient =
      process.env.NODE_ENV === "dev"
        ? process.env.DEFAULT_RECIPIENT
        : user.email;
    mailService.sendMailWithTemplate(recipient, { url: url }, "new-password");

    const result = { message: "email sent" };
    if (process.env.NODE_ENV === "dev") result.token = shortToken;

    res.status(200).json(result);
  } catch (error) {
    const code = error.code || 500;
    const message = error.message || "error while sending reset password email";
    res.status(code).json({ message: message });
  }
};

exports.resetPassword = async (req, res, next) => {
  const { token, password } = req.body;
  if (!token) return res.status(400).json({ message: "token is missing" });
  if (!password)
    return res.status(400).json({ message: "password is missing" });

  const isPasswordStrong = authServices.isPasswordStrong(password);
  if (!isPasswordStrong)
    return res.status(400).json({
      message:
        "password is not strong enough (minimum 8 characters with at least one lowercase, one uppercase, one ciffer and one special character )",
    });

  try {
    // decode token
    const decodedToken = jwt.verify(
      token,
      process.env.TOKEN_RESET_PASSWORD_SECRET
    );
    if (!decodedToken) throw { code: 400, message: "token is invalid" };
    const user = decodedToken.user;

    if (!user) throw { code: 400, message: "token is invalid" };

    // update user
    const hashedPassword = bcrypt.hashSync(password, 10); // Hash the new password
    const updateUser = await User.findOneAndUpdate(
      { _id: user.id },
      { $set: { password: hashedPassword } },
      { new: true }
    );
    if (!updateUser) throw { code: 500, message: "error while updating user" };

    const accounts = await Account.find({ "users.user": user.id });
    if (!accounts) throw { code: 403, message: "authentication failed" };

    const newtoken = jwt.sign(
      {
        user: user,
      },
      process.env.TOKEN_SECRET,
      { expiresIn: process.env.TOKEN_VALIDITY }
    );

    const refreshToken = jwt.sign(
      { userData: user },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_VALIDITY }
    );

    res.status(200).json({
      // user: user,
      // accounts: accounts,
      token: newtoken,
      refreshToken: refreshToken,
    });
  } catch (error) {
    if (error.expiredAt)
      return res.status(401).json({ message: "token is expired" });
    const code = error.code || 500;
    const message = error.message || "error while reset password";
    res.status(code).json({ message: message });
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const user = await authServices.getUserFromToken(token);

    delete user.iat;
    delete user.exp;

    res.status(200).json({
      token: jwt.sign({ user: user }, process.env.TOKEN_SECRET, {
        expiresIn: process.env.TOKEN_VALIDITY,
      }),
      refreshToken: jwt.sign(
        { userData: user },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_VALIDITY }
      ),
      user: user,
    });
  } catch {
    res.status(401).json({
      error: new Error("Invalid request!"),
    });
  }
};

exports.checkToken = async (req, res, next) => {
  try {
    const token = req.headers?.authorization?.split(" ")[1] || "";
    const user = await authServices.getUserFromToken(token);
    const isKapmaster = user.roles.includes("kapmaster");

    // if user is not kapmaster, check if the user is linked to an existing account
    if (!isKapmaster) {
      const account = await Account.find({ "users.user": user.id });
      if (account.length < 1) throw { code: 403, message: "no account found" };
    }
    

    res.status(200).json({ message: "token is valid", user: user });
  } catch (error) {
    if (error.expiredAt) return res.status(401).json({});

    const code = error.code || 500;
    const message = error.message || "error while check token";
    res.status(code).json({ message: message });
  }
};
