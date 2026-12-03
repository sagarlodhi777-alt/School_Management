import { Users } from 'lucide-react';
import PanelResetPasswordForm from '../../Components/Auth/PanelResetPasswordForm';
import { PANELS } from '../../config/panels';

export default function ParentResetPassword({ token, email }) {
    return <PanelResetPasswordForm panel={PANELS.parent} icon={Users} token={token} initialEmail={email} />;
}
