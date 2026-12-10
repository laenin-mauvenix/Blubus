// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import LoginSelect from './components/LoginSelect';
import LoginPage from './components/LoginPage';
import OtpLoginPage from './components/OtpLoginPage';
import SignUpPage from './components/SignUpPage';

import AppLayout from './components/AppLayout'; // NEW: shared layout with NavBar

// Pages (all remain in components folder)
import HomePage from './components/HomePage';
import ViewProfilePage from './components/ViewProfilePage';
import EditProfilePage from './components/EditProfilePage';
import UserEditProfilePage from './components/UserEditProfilePage';
import BookTicketPage from './components/BookTicketPage';
import PassengerDetailsPage from './components/PassengerDetailsPage';
import PassengerReviewPage from './components/PassengerReviewPage';
import TicketConfirmPage from './components/TicketConfirmPage';
import BookingHistoryPage from './components/BookingHistoryPage';
import TicketDetailsPage from './components/TicketDetailsPage';
import TicketCancelPage from './components/TicketCancelPage';
import AddTripPage from './components/AddTripPage';
import AddUserPage from "./components/AddUserPage";
import RemoveUserPage from "./components/RemoveUserPage";
import UsersPage from "./components/UsersPage";
import Ecommerce from "./components/Ecommerce";

import RequireAuth from './RequireAuth';

import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';

import ChangePasswordPage from './components/ChangePasswordPage';

import UserDetailsPage from "./components/UserDetailsPage";	

import SmsOtpLoginPage from './components/SmsOtpLoginPage'; 

import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LoginSelect />} />
        <Route path="/login" element={<LoginPage />} />
		<Route path="/otp-login" element={<OtpLoginPage />} />
		<Route path="/sms-otp-login" element={<SmsOtpLoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected routes under a shared layout with a persistent NavBar */}
        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/profile" element={<ViewProfilePage />} />
          <Route path="/edit-profile" element={<EditProfilePage />} />
		  <Route path="/user-edit-profile" element={<UserEditProfilePage />} />
          <Route path="/book-ticket" element={<BookTicketPage />} />
          <Route path="/passenger-details" element={<PassengerDetailsPage />} />
          <Route path="/passenger-review" element={<PassengerReviewPage />} />
{/*          <Route path="/ticket-confirm" element={<TicketConfirmPage />} /> */}    {/* need full page of ticket, not with nav tabs */}
          <Route path="/booking-history" element={<BookingHistoryPage />} />
{/*          <Route path="/ticket-details/:bookingId" element={<TicketDetailsPage />} />  
		  <Route path="/booking/:bookingId/cancel" element={<TicketCancelPage />} />  */}  {/* need full page of ticket, not with nav tabs */}
          <Route path="/add-trip" element={<AddTripPage />} />
		  <Route path="/e-commerce" element={<Ecommerce />} />
		  <Route path="/change-password" element={<ChangePasswordPage />} />
		  <Route path="/add-user" element={<AddUserPage />} />
		  <Route path="/remove-user" element={<RemoveUserPage />} />
		  <Route path="/users" element={<UsersPage />} />
		  <Route path="/user-details/:id" element={<UserDetailsPage />} />
        </Route>
		
		{/* Keeping Ticket page out of NavBar because menu/navbar details are not required on ticket print */}
		<Route path="/ticket-details/:bookingId" element={<RequireAuth><TicketDetailsPage /></RequireAuth>} />
		<Route path="/ticket-confirm" element={<RequireAuth><TicketConfirmPage /></RequireAuth>} />
		<Route path="/booking/:bookingId/cancel" element={<TicketCancelPage />} />
      </Routes>
    </Router>
  );
}


export default App;
