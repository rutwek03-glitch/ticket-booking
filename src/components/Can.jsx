import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/permissions';

export default function Can({ permission, children, fallback = null }) {
  const { role } = useAuth();
  return hasPermission(role, permission) ? children : fallback;
}