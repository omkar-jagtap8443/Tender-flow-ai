import React from 'react'
import {Routes, Route, Navigate} from 'react-router-dom'
import BidderTenderDiscovery from '../Pages/BidderTenderDiscovery.jsx'
import BidderTenderAnalysis from '../Pages/BidderTenderAnalaysis.jsx'
import {ProposalDraftingComplete} from '../Pages/ProposalDrafting.jsx'
import LoginPage from '../Pages/LoginPage.jsx'
import ProtectedRoute from '../components/ProtectedRoute.jsx'

const AppRoutes = () => {
  return (
    
        <Routes>
            <Route path='/' element={<Navigate to="/discovery" replace />}/>
            <Route path='/login' element={<LoginPage/>}/>
            <Route path='/discovery' element={<ProtectedRoute><BidderTenderDiscovery/></ProtectedRoute>}/>
            <Route path='/analysis/:tenderId' element={<ProtectedRoute><BidderTenderAnalysis/></ProtectedRoute>}/>
            <Route path='/proposal-drafting/:proposalId' element={<ProtectedRoute><ProposalDraftingComplete/></ProtectedRoute>}/>
        </Routes>
    
  )
}

export default AppRoutes