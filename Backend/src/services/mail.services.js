const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD
    }

});

const sendOTPEmail = async (email, name, otp) => {

    try {

        await transporter.sendMail({

            from: `"AgriKeep" <${process.env.EMAIL}>`,

            to: email,

            subject: "Email Verification OTP",

            html: `
                <div style="
                margin:0;
                padding:40px 15px;
                background-color:#f3f8f3;
                font-family:Arial, Helvetica, sans-serif;
                ">

                <div style="
                max-width:600px;
                margin:0 auto;
                background:#ffffff;
                border-radius:16px;
                overflow:hidden;
                box-shadow:0 4px 15px rgba(0,0,0,0.08);
                ">

                <!-- Header -->
                <div style="
                    background:#198754;
                    padding:28px 30px;
                    text-align:center;
                ">
                    <h1 style="
                        margin:0;
                        color:#ffffff;
                        font-size:30px;
                        letter-spacing:1px;
                    ">
                        🌱 AgriKeep
                    </h1>

                    <p style="
                        margin:8px 0 0;
                        color:#e8f5e9;
                        font-size:14px;
                    ">
                        Smart tools for smarter farming
                    </p>
                </div>

                <!-- Content -->
                <div style="padding:35px 35px 30px;">

                    <h2 style="
                        margin:0 0 15px;
                        color:#1b4332;
                        font-size:24px;
                    ">
                        Hello ${name}! 👋
                    </h2>

                    <p style="
                        margin:0 0 20px;
                        color:#555555;
                        font-size:15px;
                        line-height:1.7;
                    ">
                        Welcome to <strong style="color:#198754;">AgriKeep</strong>.
                        We're happy to have you with us.
                    </p>

                    <p style="
                        margin:0 0 12px;
                        color:#555555;
                        font-size:15px;
                    ">
                        Please use the verification code below to verify your account:
                    </p>

                    <!-- OTP Box -->
                    <div style="
                        margin:25px 0;
                        padding:22px;
                        background:#f0f8f2;
                        border:1px solid #cde8d2;
                        border-radius:12px;
                        text-align:center;
                    ">

                        <p style="
                            margin:0 0 10px;
                            color:#666666;
                            font-size:13px;
                            text-transform:uppercase;
                            letter-spacing:1px;
                        ">
                            Your Verification Code
                        </p>

                        <h1 style="
                            margin:0;
                            color:#198754;
                            font-size:36px;
                            letter-spacing:8px;
                        ">
                            ${otp}
                        </h1>

                    </div>

                    <!-- Expiry -->
                    <div style="
                        padding:14px 16px;
                        background:#fff8e1;
                        border-radius:8px;
                        margin-bottom:22px;
                    ">
                        <p style="
                            margin:0;
                            color:#795548;
                            font-size:14px;
                        ">
                            ⏱️ This verification code will expire in
                            <strong>10 minutes</strong>.
                        </p>
                    </div>

                    <p style="
                        margin:0 0 10px;
                        color:#555555;
                        font-size:14px;
                        line-height:1.6;
                    ">
                        For your security, please don't share this code with anyone.
                        If you didn't create an AgriKeep account, you can safely ignore
                        this email.
                    </p>

                    <br>

                    <p style="
                        margin:0;
                        color:#555555;
                        font-size:14px;
                    ">
                        Best regards,
                    </p>

                    <p style="
                        margin:5px 0 0;
                        color:#198754;
                        font-weight:bold;
                        font-size:16px;
                    ">
                        AgriKeep Team 🌱
                    </p>

                </div>

                <!-- Footer -->
                <div style="
                    padding:20px 30px;
                    background:#f8faf8;
                    border-top:1px solid #eeeeee;
                    text-align:center;
                ">

                    <p style="
                        margin:0;
                        color:#888888;
                        font-size:12px;
                        line-height:1.6;
                    ">
                        © ${new Date().getFullYear()} AgriKeep. All rights reserved.
                    </p>

                    <p style="
                        margin:6px 0 0;
                        color:#198754;
                        font-size:12px;
                    ">
                        Growing together. Farming smarter.
                    </p>

                </div>

                </div>

                </div>
                `

        });

        console.log("✅ OTP Email Sent Successfully.");

    } catch (error) {

        console.error("❌ Email Sending Failed");
        console.error(error.message);

        throw error;

    }

};

const sendPasswordResetOTPEmail = async (email, name, otp) => {

    try {

        await transporter.sendMail({

            from: `"AgriKeep" <${process.env.EMAIL}>`,

            to: email,

            subject: "Password Reset OTP",

        html: `
            <div style="
            margin:0;
            padding:40px 15px;
            background-color:#f3f8f3;
            font-family:Arial, Helvetica, sans-serif;
            ">

            <div style="
            max-width:600px;
            margin:0 auto;
            background:#ffffff;
            border-radius:16px;
            overflow:hidden;
            box-shadow:0 4px 15px rgba(0,0,0,0.08);
            ">

            <!-- Header -->
            <div style="
                background:#198754;
                padding:28px 30px;
                text-align:center;
            ">
                <h1 style="
                    margin:0;
                    color:#ffffff;
                    font-size:30px;
                    letter-spacing:1px;
                ">
                    🌱 AgriKeep
                </h1>

                <p style="
                    margin:8px 0 0;
                    color:#e8f5e9;
                    font-size:14px;
                ">
                    Smart tools for smarter farming
                </p>
            </div>

            <!-- Content -->
            <div style="padding:35px;">

                <h2 style="
                    margin:0 0 15px;
                    color:#1b4332;
                    font-size:24px;
                ">
                    Password Reset 🔐
                </h2>

                <p style="
                    margin:0 0 20px;
                    color:#555555;
                    font-size:15px;
                    line-height:1.7;
                ">
                    Hello <strong>${name}</strong>,
                </p>

                <p style="
                    margin:0 0 12px;
                    color:#555555;
                    font-size:15px;
                    line-height:1.7;
                ">
                    We received a request to reset the password for your
                    <strong style="color:#198754;">AgriKeep</strong> account.
                </p>

                <p style="
                    margin:0;
                    color:#555555;
                    font-size:15px;
                    line-height:1.7;
                ">
                    Use the verification code below to continue resetting
                    your password.
                </p>

                <!-- OTP Box -->
                <div style="
                    margin:25px 0;
                    padding:22px;
                    background:#f0f8f2;
                    border:1px solid #cde8d2;
                    border-radius:12px;
                    text-align:center;
                ">

                    <p style="
                        margin:0 0 10px;
                        color:#666666;
                        font-size:13px;
                        text-transform:uppercase;
                        letter-spacing:1px;
                    ">
                        Password Reset Code
                    </p>

                    <h1 style="
                        margin:0;
                        color:#198754;
                        font-size:36px;
                        letter-spacing:8px;
                    ">
                        ${otp}
                    </h1>

                </div>

                <!-- Expiry Warning -->
                <div style="
                    padding:14px 16px;
                    background:#fff8e1;
                    border-radius:8px;
                    margin-bottom:22px;
                ">
                    <p style="
                        margin:0;
                        color:#795548;
                        font-size:14px;
                        line-height:1.5;
                    ">
                        ⏱️ This OTP will expire in
                        <strong>10 minutes</strong>.
                    </p>
                </div>

                <!-- Security Notice -->
                <div style="
                    padding:15px;
                    background:#f8f9fa;
                    border-left:4px solid #198754;
                    margin-bottom:20px;
                ">
                    <p style="
                        margin:0;
                        color:#555555;
                        font-size:13px;
                        line-height:1.6;
                    ">
                        🔒 If you did not request a password reset,
                        please ignore this email. Your account remains secure.
                    </p>
                </div>

                <p style="
                    margin:0;
                    color:#555555;
                    font-size:14px;
                    line-height:1.6;
                ">
                    For your security, never share this OTP with anyone,
                    including AgriKeep staff.
                </p>

                <br>

                <p style="
                    margin:0;
                    color:#555555;
                    font-size:14px;
                ">
                    Best regards,
                </p>

                <p style="
                    margin:5px 0 0;
                    color:#198754;
                    font-weight:bold;
                    font-size:16px;
                ">
                    AgriKeep Team 🌱
                </p>

            </div>

            <!-- Footer -->
            <div style="
                padding:20px 30px;
                background:#f8faf8;
                border-top:1px solid #eeeeee;
                text-align:center;
            ">

                <p style="
                    margin:0;
                    color:#888888;
                    font-size:12px;
                    line-height:1.6;
                ">
                    © ${new Date().getFullYear()} AgriKeep. All rights reserved.
                </p>

                <p style="
                    margin:6px 0 0;
                    color:#198754;
                    font-size:12px;
                ">
                    Growing together. Farming smarter.
                </p>

            </div>

            </div>

            </div>
        `

        });

        console.log("✅ Password Reset OTP Email Sent Successfully.");

    } catch (error) {

        console.error("❌ Email Sending Failed");
        console.error(error.message);

        throw error;

    }

};

module.exports = {
    sendOTPEmail,
    sendPasswordResetOTPEmail
};