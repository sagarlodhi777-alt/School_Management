import { Landmark } from 'lucide-react';
import PanelResetPasswordForm from '../../Components/Auth/PanelResetPasswordForm';
import { PANELS } from '../../config/panels';

export default function AccountantResetPassword({ token, email }) {
    return <PanelResetPasswordForm panel={PANELS.accountant} icon={Landmark} token={token} initialEmail={email} />;
}

