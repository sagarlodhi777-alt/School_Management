import { Landmark } from 'lucide-react';
import PanelForgotPasswordForm from '../../Components/Auth/PanelForgotPasswordForm';
import { PANELS } from '../../config/panels';

export default function AccountantForgotPassword() {
    return <PanelForgotPasswordForm panel={PANELS.accountant} icon={Landmark} />;
}

