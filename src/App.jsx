
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './Pages/Home'
import PropertyDetails from './Pages/PropertyDetails'
import SignUp from './Pages/SignUp'
import Login from './Pages/Login'
import Dashboard from './Pages/Dashboard'
import Stays from './Pages/Stays'
import Experiences from './Pages/Experiences'
import ExperienceDetails from './Pages/ExperienceDetails'
import Destinations from './Pages/Destinations'
import SearchResults from './Pages/SearchResults'
import Host from './Pages/Host'
import AddProperty from './Pages/AddProperty'
import HostDashboard from './Pages/HostDashboard'
import EditProperty from './Pages/EditProperty'
import AdminDashboard from './Pages/AdminDashboard'
import AdminUsers from './Pages/AdminUsers'
import Payment from './Pages/Payment'
import PaymentSuccess from './Pages/PaymentSuccess'
import AdminProperties from './Pages/AdminProperties'
import AdminPayments from './Pages/AdminPayments'

import { SavedPropertiesProvider } from './context/SavedPropertiesContext'

function App() {
  return (
    <BrowserRouter>
      <SavedPropertiesProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stays/:id" element={<PropertyDetails />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/payment" element={<Payment />} />

          <Route path="/stays" element={<Stays />} />
          <Route path="/experiences" element={<Experiences />} />
          <Route path="/experiences/:id" element={<ExperienceDetails />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/search" element={<SearchResults />} />

          <Route path="/host" element={<Host />} />
          <Route path="/host/add-property" element={<AddProperty />} />
          <Route path="/host/dashboard" element={<HostDashboard />} />
          <Route path="/host/edit-property/:id" element={<EditProperty />} />

          <Route path="/payment-success" element={<PaymentSuccess />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/properties" element={<AdminProperties />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/payments" element={<AdminPayments />} />



        </Routes>
      </SavedPropertiesProvider>
    </BrowserRouter>
  )
}

export default App
