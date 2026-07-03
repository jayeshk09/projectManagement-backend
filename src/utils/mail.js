import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Task Manager",
            link: "https://taskmanagelink.com" 
        }
    });

    const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent);
    const emailHtml = mailGenerator.generate(options.mailgenContent);

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS,
        }
    });

    const mail = {
        from: "mail.taskmanager@example.com",
        to: options.email, 
        subject: options.subject,
        text: emailTextual,
        html: emailHtml
    };

    try {
        await transporter.sendMail(mail);
    } catch (err) {

        console.error("Email service failed:", err.message);
        throw new Error("Email delivery failed."); 
    }
};

const emailVerificationMailgenContent = (username, verificationUrl) => {
    return {
        body: {
            name: username,
            intro: "Welcome to our App! We're excited to have you on board.",
            action: {
                instructions: "To verify your email, click on the following button:",
                button: { 
                    color: "#22BC66",
                    text: "Verify your email",
                    link: verificationUrl,
                },
            }
        }
    };
};

const forgotPasswordMailgenContent = (username, PassResetUrl) => {
    return {
        body: {
            name: username,
            intro: "We got a request to reset your password",
            action: {
                instructions: "To reset your password, click on the following button:",
                button: {
                    color: "#22BC66",
                    text: "Reset Password",
                    link: PassResetUrl,
                },
            },
            outro: "Need help? Reach out to us."
        }
    };
};


export { forgotPasswordMailgenContent, emailVerificationMailgenContent, sendEmail };