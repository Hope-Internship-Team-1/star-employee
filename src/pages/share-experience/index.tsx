import { Navigate } from 'react-router-dom';
import { useLocalePath } from '../../i18n';

export default function ShareExperiencePage() {
  const path = useLocalePath();
  return <Navigate to={path('/messages')} replace />;
}
