require('dotenv').config(); // NEW: load env (PW_PEPPER, DB creds if any)

const path = require('path');
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({
  origin: [
    "https://blubus-frontend-3.onrender.com",
    "https://blubus.shop",
    "https://www.blubus.shop",
    "http://localhost:3000",
	"http://localhost:8081",
	"http://localhost:8082"
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

//app.options("/*", cors());  this is creating deployment errors, it's not required here

//app.use(express.json());

app.use(express.json({ limit: '5mb' }));

const signupRoute = require('./routes/signup');
const loginRoute = require('./routes/login');
//const otpLoginRoute = require('./routes/otpLogin');
const editProfileRoute = require('./routes/editProfile');
const ticketsRoute = require('./routes/fetchTrips');
const bookingsRoute = require('./routes/bookings');
const bookingHistoryRoute = require('./routes/bookingHistory');
const loadTicketDetailsRoute = require('./routes/loadTicketDetails');
const addTripRoute = require('./routes/addTrip');
const uploadsDir = path.join(__dirname, 'uploads');
const passwordResetRoute = require('./routes/passwordReset');
const changePasswordOtpRoute = require('./routes/changePasswordOtp');
const loginEmailOtpRoute = require('./routes/loginEmailOtp');

//const emailTicketRoute = require('./routes/emailTicket');
const addUserRoute = require('./routes/addUser');
const removeUserRoute = require('./routes/removeUser');
const listUsersRoute = require('./routes/listUsers');
const deleteUserRoute = require('./routes/deleteUser');
const getUserRoute = require("./routes/getUser");

const smsOtpRoute = require("./routes/smsOtp");




//const authRoutes = require('./routes/auth');


app.use(
  '/uploads',
  express.static(uploadsDir, {
    maxAge: 0,
    etag: true,
    lastModified: true,
    setHeaders: (res) => {
      res.set('Cache-Control', 'no-cache');
    },
  })
);

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Blubus Backend is running',
        port: PORT,
        status: 'OK'
    });
});

app.use('/api/users', signupRoute);      // signup POST
app.use('/api/login', loginRoute);  
//app.use('/api/otp-login', otpLoginRoute);     // login POST
app.use('/api/editProfile', editProfileRoute);
app.use('/api/fetchTrips', ticketsRoute);
app.use('/api/bookings', bookingsRoute);
app.use('/api/bookingHistory', bookingHistoryRoute);
app.use('/api/loadTicketDetails', loadTicketDetailsRoute);
app.use('/api/addTrip', addTripRoute);
app.use('/api/password', passwordResetRoute);
app.use('/api/change-password', changePasswordOtpRoute);
//app.use('/api/auth', authRoutes);
app.use('/api/login/email-otp', loginEmailOtpRoute);

//app.use('/api/emailTicket', emailTicketRoute); 
app.use('/api/addUser', addUserRoute);
app.use('/api/removeUser', removeUserRoute);
app.use('/api/listUsers', listUsersRoute);
app.use('/api/deleteUser', deleteUserRoute);
app.use("/api/getUser", getUserRoute);

app.use("/api/login/sms-otp", smsOtpRoute);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
