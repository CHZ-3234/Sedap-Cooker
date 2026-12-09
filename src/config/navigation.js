import { FiCheckCircle, FiClipboard, FiUser } from 'react-icons/fi'

export const navigation = [
  { to: '/', label: 'Buyurtmalar', icon: FiClipboard, end: true },
  { to: '/ready', label: 'Tayyor buyurtmalar', icon: FiCheckCircle },
  { to: '/profile', label: 'Profil', icon: FiUser },
]
