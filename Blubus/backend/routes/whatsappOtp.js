
const express = require("express");
const crypto = require("crypto");

const router = express.Router();

// Generate and send WhatsApp OTP (local learning test)
router.post("/request", async (req, res) => {
    const { mobile } = req.body;

    const recipient = String(mobile || "").trim();

    if (process.env.NODE_ENV === "production") {
        return res.status(403).json({
            message: "Test API is disabled in production."
        });
    }

    if (
        !recipient ||
        recipient !== process.env.WHATSAPP_TEST_RECIPIENT
    ) {
        return res.status(400).json({
            message: "Only the configured test number is allowed."
        });
    }

    try {
        // Generate secure six-digit OTP
        const otp = String(
            crypto.randomInt(0, 1000000)
        ).padStart(6, "0");

        const url =
            `https://graph.facebook.com/` +
            `${process.env.WHATSAPP_API_VERSION}/` +
            `${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

        const response = await fetch(url, {
            method: "POST",
            headers: {
                Authorization:
                    `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                to: recipient,
                type: "text",
                text: {
                    body: `Your BluBus verification code is ${otp}. Do not share this code with anyone.`
                }
            }),
            signal: AbortSignal.timeout(15000)
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("WhatsApp API Error:", data.error?.code);

            return res.status(502).json({
                message: "Failed to send WhatsApp OTP."
            });
        }

        return res.status(200).json({
            message: "WhatsApp OTP request accepted.",
            messageId: data.messages?.[0]?.id
        });

    } catch (error) {
        console.error("WhatsApp OTP Error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
});

module.exports = router;
