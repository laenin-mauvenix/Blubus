
const express = require("express");
const router = express.Router();
const pool = require("../db");
const twilio = require("twilio");
const { rateLimit } = require("express-rate-limit");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

// Limit repeated OTP requests
const requestLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 1,
  message: {
    message: "Please wait 60 seconds before requesting another OTP."
  }
});

// Limit repeated verification attempts
const verifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: {
    message: "Too many attempts. Please try again later."
  }
});

// Normalize Indian mobile number
function normalizeMobile(mobile) {
  const value = String(mobile || "")
    .trim()
    .replace(/[\s-]/g, "");

  if (/^[6-9]\d{9}$/.test(value)) {
    return "+91" + value;
  }

  if (/^91[6-9]\d{9}$/.test(value)) {
    return "+" + value;
  }

  if (/^\+91[6-9]\d{9}$/.test(value)) {
    return value;
  }

  return null;
}

// Find registered user by mobile number
async function findUsers(mobile, role) {
  const localMobile = mobile.slice(3);

  const { rows } = await pool.query(
    `SELECT *
       FROM user_details
      WHERE regexp_replace(
        COALESCE(mobile::text, ''),
        '[^0-9]', '', 'g'
      ) IN ($1, $2) AND LOWER(user_role)=LOWER($3)
      LIMIT 2`,
    [localMobile, "91" + localMobile,  role]
  );

  return rows;
}

// -----------------------------------
// Request SMS OTP
// -----------------------------------

router.post("/request", requestLimiter, async (req, res) => {
  const mobile = normalizeMobile(req.body.mobile);
  const role = String(req.body.role || "").trim().toLowerCase();

  if (!mobile) {
    return res.status(400).json({
      message: "Valid Indian mobile number is required."
    });
  }
  if (!["user", "agent"].includes(role.toLowerCase())) {
    return res.status(400).json({
      message: "Valid user role is required."
    });
  }

  try {
    const users = await findUsers(mobile, role);
	if(users.length===0){
		if(role.toLowerCase()==="user"){
			return res.status(400).json({ message: 'User not found' });
		}
		else{
			return res.status(400).json({ message: 'Agent not found' });
		}
	}
    if (users.length !== 1) {
      return res.json({
        message: "If the mobile number is eligible, an OTP will be sent."
      });
    }

    const verification = await client.verify.v2
      .services(serviceSid)
      .verifications.create({
        to: mobile,
        channel: "sms"
      });

    return res.json({
      message: "If the mobile number is eligible, an OTP will be sent.",
      status: verification.status
    });

  } catch (error) {
    console.error("SMS OTP request error:", {
	  name: error.name,
	  message: error.message,
	  code: error.code,
	  status: error.status
	});

    return res.status(503).json({
      message: "Unable to send SMS OTP. Please try again later."
    });
  }
});

// -----------------------------------
// Verify SMS OTP
// -----------------------------------

router.post("/verify", verifyLimiter, async (req, res) => {
  const mobile = normalizeMobile(req.body.mobile);
  const otp = String(req.body.otp || "").trim();
  const role = String(req.body.role || "").trim().toLowerCase();

  if (!["user", "agent"].includes(role)) {
    return res.status(400).json({
      message: "Valid user role is required."
    });
  }

  if (!mobile || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      message: "Valid mobile number and six-digit OTP are required."
    });
  }

  try {
    const users = await findUsers(mobile, role);

    if (users.length !== 1) {
      return res.status(400).json({
        message: "Unable to verify OTP for this account."
      });
    }

    const result = await client.verify.v2
      .services(serviceSid)
      .verificationChecks.create({
        to: mobile,
        code: otp
      });

    if (result.status !== "approved") {
      return res.status(400).json({
        message: "Invalid or expired OTP."
      });
    }

    const user = users[0];

    return res.json({
      message: "Login successful",
      loginType: role === "user" ? "User" : "Agent",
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
        photo_url: user.photo_url
      }
    });

  } catch (error) {
    console.error("SMS OTP verification error:", {
	  name: error.name,
	  message: error.message,
	  code: error.code,
	  status: error.status
	});

    if (error.status === 404) {
      return res.status(400).json({
        message: "OTP expired or not found. Request a new OTP."
      });
    }

    return res.status(503).json({
      message: "Unable to verify SMS OTP. Please try again later."
    });
  }
});

module.exports = router;
