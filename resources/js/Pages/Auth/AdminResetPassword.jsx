import { ShieldCheck } from 'lucide-react';
import PanelResetPasswordForm from '../../Components/Auth/PanelResetPasswordForm';
import { PANELS } from '../../config/panels';

export default function AdminResetPassword({ token, email }) {
    return <PanelResetPasswordForm panel={PANELS.admin} icon={ShieldCheck} token={token} initialEmail={email} />;
}

