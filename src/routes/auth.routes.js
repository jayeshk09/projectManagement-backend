import { Router } from "express";

import {
    logoutUser,
    refreshAccessToken,
    registerUser,
    verifyEmail,
    login,
    forgotPasswordRequest,
    resetForgotPassword,
    getCurrentUser,
    changeCurrentPassword,
    resendEmailVerification
} from "../controller/auth.controllers.js";

import { validate } from "../middlewares/validators.middlewares.js";

import {
    userRegisterValidator,
    userLoginValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator,
    userChangeCurrentPassword
} from "../validators/index.js";

import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = Router();


// unsecured routes

router.route("/register")
.post(
    userRegisterValidator(),
    validate,
    registerUser
);

router.route("/login")
.post(
    userLoginValidator(),
    validate,
    login
);

router.route("/verify-email/:verificationToken")
.get(verifyEmail);

router.route("/refresh-token")
.post(refreshAccessToken);

router.route("/forgot-password")
.post(
    userForgotPasswordValidator(),
    validate,
    forgotPasswordRequest
);

router.route("/reset-password/:resetToken")
.post(
    userResetForgotPasswordValidator(),
    validate,
    resetForgotPassword
);


// protected routes

router.route("/logout")
.post(
    verifyJWT,
    logoutUser
);

router.route("/current-user")
.get(
    verifyJWT,
    getCurrentUser
);

router.route("/change-password")
.post(
    verifyJWT,
    userChangeCurrentPassword(),
    validate,
    changeCurrentPassword
);

router.route("/resend-email-verification")
.post(
    verifyJWT,
    resendEmailVerification
);

export default router;