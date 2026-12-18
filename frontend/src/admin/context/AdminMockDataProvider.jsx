import { createRequests } from '../data/aiMockData.js'
import { useState } from 'react'
import { createComplaints } from '../data/complaintsMockData.js'
import { initialMockUsers } from '../data/userManagementMockData.js'
import AdminMockDataContext from './AdminMockDataContext.js'
import { initialMockPropertyListings } from '../data/propertyListingsMockData.js'
import { initialMockPropertyOwners } from '../data/propertyOwnersMockData.js'
import { initialMockVerificationRequests } from '../data/verificationMockData.js'

function getOwnerVerificationStatus(requestStatus) {
  if (requestStatus === 'approved') return 'verified'
  if (requestStatus === 'rejected') return 'rejected'
  return 'pending'
}

function getActionDetails(action, message) {
  if (action === 'approve') {
    return { status: 'approved', title: 'Request approved', rejectionReason: '', additionalDocumentsMessage: '', message: 'Placeholder documents reviewed in this preview.' }
  }
  if (action === 'reject') {
    return { status: 'rejected', title: 'Request rejected', rejectionReason: message.trim(), additionalDocumentsMessage: '', message: message.trim() }
  }
  if (action === 'request-documents') {
    return { status: 'pending', title: 'Additional documents requested', rejectionReason: '', additionalDocumentsMessage: message.trim(), message: message.trim() }
  }

  throw new Error(`Unsupported verification action: ${action}`)
}

export function AdminMockDataProvider({ children }) {
  const [aiRequests, setAiRequests] = useState(createRequests)
  const [complaints, setComplaints] = useState(createComplaints)
  const [users, setUsers] = useState(initialMockUsers)
  const [owners, setOwners] = useState(initialMockPropertyOwners)
  const [listings, setListings] = useState(initialMockPropertyListings)
  const [verificationRequests, setVerificationRequests] = useState(initialMockVerificationRequests)

  function reviewVerificationRequest(requestId, action, reviewedAt, message = '') {
    const request = verificationRequests.find((item) => item.id === requestId)
    if (!request) throw new Error(`Missing verification request: ${requestId}`)
    if (request.status !== 'pending') throw new Error(`Verification request is not pending: ${requestId}`)
    if (action !== 'approve' && !message.trim()) {
      throw new Error('A message is required for this verification action.')
    }

    const actionDetails = getActionDetails(action, message)
    const historyEntry = {
      id: `review-${reviewedAt}-${action}`,
      action: actionDetails.title,
      at: reviewedAt,
      actor: 'GharKhoj Admin (mock)',
      message: actionDetails.message,
    }

    setVerificationRequests((currentRequests) => currentRequests.map((item) => (
      item.id === requestId
        ? {
            ...item,
            status: actionDetails.status,
            reviewedAt,
            rejectionReason: actionDetails.rejectionReason,
            additionalDocumentsMessage: actionDetails.additionalDocumentsMessage,
            history: [...item.history, historyEntry],
          }
        : item
    )))

    if (request.category === 'identity') {
      setOwners((currentOwners) => currentOwners.map((owner) => (
        owner.id === request.applicant.id
          ? {
              ...owner,
              verificationStatus: getOwnerVerificationStatus(actionDetails.status),
              verification: { ...owner.verification, reviewedAt },
              rejectionReason: actionDetails.rejectionReason,
            }
          : owner
      )))
    }
  }

  function reviewOwnerIdentity(ownerId, action, reviewedAt, message = '') {
    const identityRequest = verificationRequests.find((request) => (
      request.category === 'identity' && request.applicant.id === ownerId
    ))
    if (!identityRequest) throw new Error(`Missing identity verification request for owner: ${ownerId}`)

    reviewVerificationRequest(identityRequest.id, action, reviewedAt, message)
  }

  return (
    <AdminMockDataContext.Provider value={{
      aiRequests, setAiRequests,
      complaints, setComplaints, users, setUsers,
      owners,
      listings,
      setListings,
      verificationRequests,
      reviewVerificationRequest,
      reviewOwnerIdentity,
    }}>
      {children}
    </AdminMockDataContext.Provider>
  )
}
