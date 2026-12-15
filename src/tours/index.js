import { doctorTours } from './doctorTours'
import { assistantDoctorTours } from './assistantDoctorTours'
import { sidebarTours } from './sidebarTours'

const PAGE_TOURS = {
  doctor: doctorTours,
  assistantDoctor: assistantDoctorTours,
}

export const TOUR_VERSION = 1

const ROLE_KEYS = {
  Doctor: 'doctor',
  AssistantDoctor: 'assistantDoctor',
  ResNurse: 'resNurse',
  Nurse: 'nurse',
  Patient: 'patient',
  Admin: 'admin',
  Cashier: 'cashier',
}

export const tourRoleKey = (backendRole) => ROLE_KEYS[backendRole] || null

export const getTour = (role, page) => {
  if (!role) return []
  if (page === 'sidebar') return sidebarTours[role] || []
  return PAGE_TOURS?.[role]?.[page] || []
}