
const express = require("express");
const crypto = require("crypto");
const pool = require("../db");

const router = express.Router();

const OTP_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;

// Stage 1 is permitted only on a local development backend.
const isLocalDevelopment = (req) =>
  process.env.NODE_ENV === "development" &&
  ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.ip);

router.use((req, res, next) => {
  if (!isLocalDevelopment(req)) {
    return res.status(403).json({
      message: "Mobile OTP testing is disabled on this server.",
    });
  }
  next();
});

const normalizeMobile = (value) => {
  const digits = String(value || "").replace(/\D/g, "");

  if (/^[6-9]\d{9}$/.test(digits)) return digits;

  if (/^91[6-9]\d{9}$/.test(digits)) {
    return digits.slice(2);
  }

  return null;
};

const hashOtp = (otp) => {
  const secret = process.env.MOBILE_OTP_TEST_SECRET;

  if (!secret) {
    throw new Error("MOBILE_OTP_TEST_SECRET is not configured");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(String(otp))
    .digest("hex");
};

// REQUEST MOBILE OTP
router.post("/request", async (req, res) => {
  const mobile = normalizeMobile(req.body?.mobile);

  if (!mobile) {
    return res.status(400).json({
      message: "Enter a valid 10-digit Indian mobile number.",
    });
  }

  try {
    const { rows: users } = await pool.query(
      `SELECT id, mobile
       FROM user_details
       WHERE RIGHT(REGEXP_REPLACE(mobile::text, '[^0-9]', '', 'g'), 10) = $1
       LIMIT 1`,
      [mobile]
    );

    if (!users.length) {
      return res.status(404).json({
        message: "Mobile number is not registered.",
      });
    }

    const userId = users[0].id;

    const { rows: existing } = await pool.query(
      `SELECT last_sent_at
       FROM mobile_otp_codes
       WHERE user_id = $1
       ORDER BY id DESC
       LIMIT 1`,
      [userId]
    );

    if (existing.length) {
      const elapsed = Math.floor(
        (Date.now() -
          new Date(existing[0].last_sent_at).getTime()) / 1000
      );

      if (elapsed < RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({
          message: `Please wait ${
            RESEND_COOLDOWN_SECONDS - elapsed
          } seconds before requesting another OTP.`,
        });
      }
    }

    const otp = String(
      crypto.randomInt(0, 1000000)
    ).padStart(6, "0");

    const otpHash = hashOtp(otp);

    await pool.query(
      `DELETE FROM mobile_otp_codes WHERE user_id = $1`,
      [userId]
    );

    await pool.query(
      `INSERT INTO mobile_otp_codes
       (user_id, mobile, otp_hash, expires_at,
        attempts_left, last_sent_at, requester_ip)
       VALUES
       ($1, $2, $3, NOW() + INTERVAL '10 minutes',
        $4, NOW(), $5)`,
      [userId, mobile, otpHash, MAX_ATTEMPTS, req.ip]
    );

    // DEVELOPMENT TESTING ONLY.
    console.log("\n========== BLUBUS MOBILE OTP TEST ==========");
    console.log("Mobile:", mobile);
    console.log("OTP:", otp);
    console.log("Valid for:", OTP_TTL_MINUTES, "minutes");
    console.log("============================================\n");

    return res.json({
      message: "Test OTP generated. Check the backend terminal.",
    });
  } catch (error) {
    console.error("Mobile OTP request error:", error.message);
    return res.status(500).json({
      message: "Unable to generate OTP.",
    });
  }
});

// VERIFY MOBILE OTP
router.post("/verify", async (req, res) => {
  const mobile = normalizeMobile(req.body?.mobile);
  const otp = String(req.body?.otp || "");

  if (!mobile || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      message: "Valid mobile number and six-digit OTP are required.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { rows: users } = await client.query(
      `SELECT *
       FROM user_details
       WHERE RIGHT(REGEXP_REPLACE(mobile::text, '[^0-9]', '', 'g'), 10) = $1
       LIMIT 1`,
      [mobile]
    );

    if (!users.length) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "Invalid mobile number or OTP.",
      });
    }

    const user = users[0];

    const { rows: codes } = await client.query(
      `SELECT *
       FROM mobile_otp_codes
       WHERE user_id = $1
       ORDER BY id DESC
       LIMIT 1
       FOR UPDATE`,
      [user.id]
    );

    if (!codes.length) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "No OTP found. Request a new OTP.",
      });
    }

    const code = codes[0];

    if (code.used_at) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "OTP already used. Request a new OTP.",
      });
    }

    if (new Date(code.expires_at).getTime() <= Date.now()) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "OTP expired. Request a new OTP.",
      });
    }

    if (code.attempts_left <= 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "Too many attempts. Request a new OTP.",
      });
    }

    const suppliedHash = hashOtp(otp);
    const expected = Buffer.from(code.otp_hash, "hex");
    const actual = Buffer.from(suppliedHash, "hex");

    const valid =
      expected.length === actual.length &&
      crypto.timingSafeEqual(expected, actual);

    if (!valid) {
      await client.query(
        `UPDATE mobile_otp_codes
         SET attempts_left = attempts_left - 1
         WHERE id = $1`,
        [code.id]
      );

      await client.query("COMMIT");

      return res.status(400).json({
        message: "Invalid OTP. Please try again.",
      });
    }

    await client.query(
      `UPDATE mobile_otp_codes
       SET used_at = NOW()
       WHERE id = $1`,
      [code.id]
    );

    await client.query("COMMIT");

    return res.json({
      message: "Login successful",
      loginType: "User",
      user: {
        first_name: user.first_name,
        last_name: user.last_name,
        user_id: user.user_id,
        dob: user.dob,
        gender: user.gender,
        address: user.address,
        mobile: user.mobile,
        email: user.email,
        user_role: user.user_role,
        photo_url: user.photo_url,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Mobile OTP verification error:", error.message);

    return res.status(500).json({
      message: "OTP verification failed.",
    });
  } finally {
    client.release();
  }
});

module.exports = router;
