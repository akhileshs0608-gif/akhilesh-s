import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import Home from '../Components/Pages/Home/Home';
import Home2 from '../Components/Pages/Home2/Home';
import Aboutus from '../Components/Pages/Aboutus/Aboutus';
import Blog from '../Components/Pages/Blog/Blog';
import BlogPanel from '../Components/Pages/Blog/BlogPanel';
import Partner from '../Components/Pages/Services/Partner/Partner';
import Individuals from '../Components/Pages/Services/Individual/Individuals';
import Corporate from '../Components/Pages/Services/Corporate/Corporate';
import GenomicPanel from '../Components/Pages/Genomic/GenomicPanel';
import ContactUs from '../Components/Pages/Contactus/ContactUs';

// User Dashboard Pages
import Dashboard from '../Dashboard/UserDashboard/Pages/Dashboard';
import MyReports from '../Dashboard/UserDashboard/Pages/MyReports';
import Consultation from '../Dashboard/UserDashboard/Pages/Consultation';
import ConsultationDashboard from '../Dashboard/UserDashboard/Pages/ConsultationDashboard';
import AppointmentDetails from '../Dashboard/UserDashboard/Pages/AppointmentDetails.js';
import PaymentHistory from '../Dashboard/UserDashboard/Pages/PaymentHistory';
import MyOrders from '../Dashboard/UserDashboard/Pages/MyOrder';
import PdfViewer from '../Dashboard/UserDashboard/Pages/PdfViewer';

import Supplements from '../Dashboard/UserDashboard/Pages/Supplements';
import Notification from '../Dashboard/UserDashboard/Pages/Notification';
import BookDnaTest from '../Dashboard/UserDashboard/Pages/BookDnaTest';
import ConsentForm from '../Dashboard/UserDashboard/Pages/ConsentForm';
import QuestionnaireForm from '../Dashboard/UserDashboard/Pages/QuestionnaireForm';
import NutritionChart from '../Dashboard/UserDashboard/Pages/NutritionChart';
import BookDnaKit from '../Dashboard/UserDashboard/HealthPackage/BookDnaKit';
import HealthPackCategories from '../Dashboard/UserDashboard/HealthPackage/HealthPackCategories';
import HealthPackageDetail from '../Dashboard/UserDashboard/HealthPackage/HealthPackageDetail';
import OrderCheckout from '../Dashboard/UserDashboard/HealthPackage/OrderCheckout';
import CartPage from '../Dashboard/UserDashboard/HealthPackage/CartPage';
import Payment from '../Dashboard/UserDashboard/HealthPackage/Payment';

// Admin Pages
import AdminLogin from '../Admin/Auth/AdminLogin';
import AdminBlog from '../Admin/Pages/AdminBlog';
import AdminConsultations from '../Admin/Pages/Consultation/AdminConsultation.js';
import AdminContact from '../Admin/Pages/AdminContacts';
import UserData from '../Admin/Pages/UserData.js';
import TransactionHistory from '../Admin/Pages/TransactionHistory.js';
import Supplement from '../Admin/Pages/Supplement.js';
import AdminNotification from '../Admin/Pages/AdminNotification.js';
import AdminCoupons from '../Admin/Pages/AdminCoupons.js';
import AdminCart from '../Admin/Pages/AdminCart.js';
import BookingDetails from '../Admin/Pages/Consultation/BookingDetails.js';
import PaymentRequest from '../Admin/Pages/PaymentRequest.js';
import SignInPage from '../Admin/Auth/ConsultationSignin/SignInPage.js';

// Auth Pages
import Login from '../Dashboard/Auth/Login';
import Register from '../Dashboard/Auth/Register';

// Misc
import Loader from '../Loader/Loader';
import Error from '../Error/Error';
import ConsultationTab from '../Admin/Pages/Consultation/ConsultationTab.js';
import Consultate_Tracking from '../Admin/Pages/Consultation/Consultate_Tracking.js';

// Consultation Dashboard
import ConsultLogin from '../ConsultationDashboard/Auth/ConsultantLogin.js';
import ConsultDashboard from '../ConsultationDashboard/Pages/ConsultDashboard.js';
import DailyAvailability from '../ConsultationDashboard/Pages/DailyAvailability.js';
import ConsultationReport from '../ConsultationDashboard/Pages/ConsultationReport.js';
import MyProfile from '../ConsultationDashboard/Pages/MyProfile.js';
import Consultchat from '../ConsultationDashboard/Pages/Consultchat.js';
import MyPatient from '../ConsultationDashboard/Pages/MyPatient.js';
import ConsultantFinder from '../Dashboard/UserDashboard/Pages/Consultation/ConsultantFinder.js';
import ConsultantProfile from '../Dashboard/UserDashboard/Pages/Consultation/ConsultantProfile.js';
import Consultchat2 from '../Dashboard/UserDashboard/Pages/Consultation/Consultchat2.js';
import AppointmentBooking from '../Dashboard/UserDashboard/Pages/Consultation/AppoinmentBooking.js';
import ConsultationBooking from '../Dashboard/UserDashboard/Pages/Consultation/ConsultationBooking.js';
import OnlineMeetingtype from '../Dashboard/UserDashboard/Pages/Consultation/OnlineMeetingtype.js';
import SelectMeetingtype from '../Dashboard/UserDashboard/Pages/Consultation/SelectMeetingtype.js';
import HealthWellnessPlans from '../Dashboard/UserDashboard/Pages/HealthWellnessPlans.js';
import ForgotPassword from '../Admin/Auth/ConsultationSignin/ForgotPassword/ForgotPassword.js';
import DNAProductPage from '../Dashboard/UserDashboard/Pages/DNAProductPage.js';
import PatientDashboard from '../ConsultationDashboard/Pages/PatientDashboard.js';
import GenomicTracking from '../Dashboard/UserDashboard/Pages/GenomicTracking.js';
import ChangePassword from '../ConsultationDashboard/Pages/UpdatePassword.js';




// JWT token checker
function isTokenValid(token) {
    if (!token) return false;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 > Date.now();
    } catch {
        return false;
    }
}

// Protected routes
const ProtectedUserRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return isTokenValid(token) ? children : <Navigate to="/Login" replace />;
};

const ProtectedAdminRoute = ({ children }) => {
    const token = localStorage.getItem("adminToken");
    return isTokenValid(token) ? children : <Navigate to="/admin/login" replace />;
};

function Routers() {
    return (
        <Routes>
            {/* Authentication */}
            <Route path="/Login" element={<Login />} />
            <Route path="/Register" element={<Register />} />

            {/* Public Pages */}
            <Route path="/" element={<Home2 />} />
            <Route path="/2" element={<Home />} />
            <Route path="/aboutus" element={<Aboutus />} />
            <Route path="/partner" element={<Partner />} />
            <Route path="/individual" element={<Individuals />} />
            <Route path="/corporate" element={<Corporate />} />
            <Route path="/genomic-panels" element={<GenomicPanel />} />
            <Route path="/blog" element={<BlogPanel />} />
            <Route path="/blog/:slug" element={<Blog />} />
            <Route path="/contactus" element={<ContactUs />} />

            {/* User Dashboard (Protected) */}
            <Route path="/user/dashboard" element={<ProtectedUserRoute><Dashboard /></ProtectedUserRoute>} />
            <Route path="/user/MyReports" element={<ProtectedUserRoute><MyReports /></ProtectedUserRoute>} />
            <Route path="/user/Consultation" element={<ProtectedUserRoute><Consultation /></ProtectedUserRoute>} />
            <Route path="/user/ConsultationDashboard" element={<ProtectedUserRoute><ConsultationDashboard /></ProtectedUserRoute>} />
            <Route path="/user/AppointmentDetails/:id" element={<ProtectedUserRoute><AppointmentDetails /></ProtectedUserRoute>} />


            <Route path="/user/Supplements" element={<ProtectedUserRoute><Supplements /></ProtectedUserRoute>} />
            <Route path="/user/MyOrders" element={<ProtectedUserRoute><MyOrders /></ProtectedUserRoute>} />
            <Route path="/user/notifications" element={<ProtectedUserRoute><Notification /></ProtectedUserRoute>} />
            <Route path="/user/PaymentHistory" element={<ProtectedUserRoute><PaymentHistory /></ProtectedUserRoute>} />
            <Route path="/user/BookDnaTest" element={<ProtectedUserRoute><BookDnaTest /></ProtectedUserRoute>} />
            <Route path="/user/ConsentForm" element={<ProtectedUserRoute><ConsentForm /></ProtectedUserRoute>} />
            <Route path="/user/ConsentForm/:step?" element={<ProtectedUserRoute><ConsentForm /></ProtectedUserRoute>} />
            <Route path="/user/QuestionnaireForm" element={<ProtectedUserRoute><QuestionnaireForm /></ProtectedUserRoute>} />
            <Route path="/user/NutritionChart" element={<ProtectedUserRoute><NutritionChart /></ProtectedUserRoute>} />
            <Route path="/BookDnaKit" element={<ProtectedUserRoute><BookDnaKit /></ProtectedUserRoute>} />
            <Route path="/health-packages" element={<ProtectedUserRoute><HealthPackCategories /></ProtectedUserRoute>} />
            <Route path="/health-package/:id/:name" element={<ProtectedUserRoute><HealthPackageDetail /></ProtectedUserRoute>} />
            <Route path="/OrderCheckout" element={<ProtectedUserRoute><OrderCheckout /></ProtectedUserRoute>} />
            <Route path="/user/cart-page" element={<ProtectedUserRoute><CartPage /></ProtectedUserRoute>} />
            <Route path="/Payment" element={<ProtectedUserRoute><Payment /></ProtectedUserRoute>} />
            <Route path="/user/pdf-viewer" element={<ProtectedUserRoute><PdfViewer /></ProtectedUserRoute>} />
            <Route path="/wellness-plan" element={<HealthWellnessPlans />} />
            <Route path="/dna-product" element={<DNAProductPage />} />
            <Route path="/genomic-tracking" element={<GenomicTracking />} />





            {/* userflow */}
            <Route path="/user/consultant-finder" element={<ConsultantFinder/>} />
            <Route path="/user/consultant-profile/:id" element={<ConsultantProfile/>} />
            <Route path="/user/appointment-booking/:id" element={<AppointmentBooking/>} />
            <Route path="/online-meeting" element={<OnlineMeetingtype/>} />
            <Route path="/select-meetingtype" element={<SelectMeetingtype/>} />
            <Route path="/consultation-booking" element={<ConsultationBooking/>} />
            <Route path="/consultation-chat" element={<Consultchat2/>} />


            {/* Consultation Dashboard */}
            <Route path="/consultantLogin" element={<ConsultLogin/>} />
            <Route path="/consultation-dashboard" element={<ConsultDashboard/>} />
            <Route path="/availability" element={<DailyAvailability/>} />
            <Route path="/consultation-report" element={<ConsultationReport/>} />
            <Route path="/my-profile" element={<MyProfile/>} />
            <Route path="/consult-chat" element={<Consultchat/>} />
            <Route path="/patient-dashboard" element={<PatientDashboard/>} />
            <Route path="/consultant-update-password" element={<ChangePassword/>} />
            



            {/* Admin (Protected) */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/UserData" element={<ProtectedAdminRoute><UserData /></ProtectedAdminRoute>} />
            <Route path="/admin-signin" element={<SignInPage />} />
            <Route path="/admin-forgotpassword" element={<ForgotPassword />} />

            

            <Route path="/admin/consultant" element={<ProtectedAdminRoute><ConsultationTab /></ProtectedAdminRoute>} />
            <Route path="/admin/contact" element={<ProtectedAdminRoute><AdminContact /></ProtectedAdminRoute>} />
            <Route path="/admin/blogs" element={<ProtectedAdminRoute><AdminBlog /></ProtectedAdminRoute>} />
            <Route path="/admin/TransactionHistory" element={<ProtectedAdminRoute><TransactionHistory /></ProtectedAdminRoute>} />
            <Route path="/admin/supplement" element={<ProtectedAdminRoute><Supplement /></ProtectedAdminRoute>} />
            <Route path="/admin/notification" element={<ProtectedAdminRoute><AdminNotification /></ProtectedAdminRoute>} />
            <Route path="/admin/AdminCoupons" element={<ProtectedAdminRoute><AdminCoupons /></ProtectedAdminRoute>} />
            <Route path="/admin/admincart/:quoteId" element={<ProtectedAdminRoute><AdminCart /></ProtectedAdminRoute>} />
  

            <Route path="/admin/bookingdetails" element={<BookingDetails />} />
            <Route path="/admin/paymentrequest" element={<PaymentRequest />} />
            <Route path="/admin/consultationtrack" element={<Consultate_Tracking />} />
            {/* Loader & Error */}
            <Route path=".loader" element={<Loader />} />
            <Route path="*" element={<Error />} />
        </Routes>
    );
}

export default Routers;
